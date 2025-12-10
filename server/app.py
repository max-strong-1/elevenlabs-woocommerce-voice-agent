"""
ElevenLabs WooCommerce Voice Agent Webhook Server
Handles tool calls from ElevenLabs Conversational AI
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os
import logging

# Import our modules
from woocommerce_client import get_woocommerce_client
from zip_validator import get_zip_validator
from product_consultant import get_product_consultant
from command_queue import get_command_queue

# Load environment variables
load_dotenv(os.path.join(os.path.dirname(__file__), '../config/.env'))

# Initialize Flask app
app = Flask(__name__)

# Configure CORS
allowed_origins = os.getenv('ALLOWED_ORIGINS', '').split(',')
CORS(app, origins=allowed_origins)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize services
wc_client = get_woocommerce_client()
zip_validator = get_zip_validator()
consultant = get_product_consultant()
command_queue = get_command_queue()

# Session storage (in production, use Redis or database)
sessions = {}


# ============================================================================
# WEBHOOK ENDPOINT - Receives ElevenLabs Tool Calls
# ============================================================================

@app.route('/webhook', methods=['POST'])
def handle_webhook():
    """
    Main webhook endpoint for ElevenLabs tool calls.
    Routes to appropriate handler based on tool_name.
    """
    try:
        data = request.json
        tool_name = data.get('tool_name')
        call_id = data.get('call_id', 'unknown')

        logger.info(f"Webhook called: {tool_name} (call_id: {call_id})")

        # Route to appropriate handler
        if tool_name == 'set_delivery_location':
            return handle_set_location(data, call_id)

        elif tool_name == 'consult_material':
            return handle_consult_material(data, call_id)

        elif tool_name == 'search_products':
            return handle_search_products(data, call_id)

        elif tool_name == 'get_product_details':
            return handle_get_product_details(data, call_id)

        elif tool_name == 'add_to_cart':
            return handle_add_to_cart(data, call_id)

        elif tool_name == 'navigate_to_checkout':
            return handle_navigate(data, call_id)

        else:
            logger.warning(f"Unknown tool: {tool_name}")
            return jsonify({
                "success": False,
                "error": f"Unknown tool: {tool_name}"
            }), 400

    except Exception as e:
        logger.error(f"Webhook error: {str(e)}", exc_info=True)
        return jsonify({
            "success": False,
            "error": "Internal server error"
        }), 500


# ============================================================================
# TOOL HANDLERS
# ============================================================================

def handle_set_location(data: dict, call_id: str) -> tuple:
    """Validate zip code and set delivery region"""
    zip_code = data.get('zip_code', '').strip()

    if not zip_code:
        return jsonify({
            "success": False,
            "message": "Please provide a valid zip code."
        }), 200

    # Validate zip code
    is_valid, region_tag, region_name = zip_validator.validate_zip(zip_code)

    if not is_valid:
        return jsonify({
            "success": False,
            "message": f"I'm sorry, but zip code {zip_code} appears to be outside our delivery area. We currently serve Ohio locations including Wooster, Alliance, and Toledo areas."
        }), 200

    # Store in session
    sessions[call_id] = {
        "zip_code": zip_code,
        "region_tag": region_tag,
        "region_name": region_name
    }

    logger.info(f"Session created: {call_id} -> {region_name}")

    return jsonify({
        "success": True,
        "message": f"Great! I've loaded products available for delivery to {region_name}. What type of material are you looking for?",
        "region": region_name,
        "zip_code": zip_code
    }), 200


def handle_consult_material(data: dict, call_id: str) -> tuple:
    """Recommend materials based on project description"""
    project_desc = data.get('project_description', '')

    if not project_desc:
        return jsonify({
            "success": False,
            "message": "Please describe your project."
        }), 200

    # Get recommendations
    result = consultant.consult(project_desc)

    # Format response for voice
    if result['recommended_products']:
        products_list = ", ".join(result['recommended_products'][:-1])
        products_list += f", or {result['recommended_products'][-1]}"

        message = f"{result['explanation']} {products_list}. Would you like me to search for any of these?"
    else:
        message = result['explanation']

    return jsonify({
        "success": True,
        "message": message,
        "recommended_products": result['recommended_products']
    }), 200


def handle_search_products(data: dict, call_id: str) -> tuple:
    """Search for products in customer's delivery area"""
    keyword = data.get('keyword', '')

    # Check if location is set
    session = sessions.get(call_id)
    if not session:
        return jsonify({
            "success": False,
            "message": "Before I can show you products, I need to know your delivery zip code. What zip code should we deliver to?"
        }), 200

    # Search WooCommerce
    products = wc_client.search_products(
        search=keyword,
        tag=session['region_tag'],
        per_page=5
    )

    if not products:
        return jsonify({
            "success": True,
            "message": f"I couldn't find any {keyword} available for delivery in {session['zip_code']}. Would you like me to recommend something similar?",
            "products": []
        }), 200

    # Format for voice output
    products_text = []
    for p in products:
        price_text = f"${p['price']}" if p['price'] != "Call for Price" else "Call for price"
        products_text.append(
            f"{p['name']} at {price_text} {p['unit']} with a minimum of {p['minimum']}"
        )

    message = f"Here's what I found for {keyword} in your area:\n" + "\n".join(
        [f"• {text}" for text in products_text]
    )

    return jsonify({
        "success": True,
        "message": message,
        "products": products
    }), 200


def handle_get_product_details(data: dict, call_id: str) -> tuple:
    """Get detailed information about a specific product"""
    product_id = data.get('product_id')

    if not product_id:
        return jsonify({
            "success": False,
            "message": "Product ID is required."
        }), 200

    # Fetch product details
    product = wc_client.get_product(product_id)

    if not product:
        return jsonify({
            "success": False,
            "message": "Product not found."
        }), 200

    # Format details for voice
    details = f"{product['name']} is priced at ${product['price']} {product.get('unit', 'per ton')}. "

    if product['description']:
        details += product['description'] + " "

    # Add attribute details
    if 'Gravel Type' in product['attributes']:
        details += f"It's classified as: {product['attributes']['Gravel Type']}. "

    if 'Size' in product['attributes']:
        details += f"Size: {product['attributes']['Size']}. "

    details += f"Minimum order is {product.get('minimum', '3 tons')}."

    return jsonify({
        "success": True,
        "message": details,
        "product": product
    }), 200


# ============================================================================
# CLIENT TOOL HANDLERS (Queue Commands for Frontend)
# ============================================================================

def handle_add_to_cart(data: dict, call_id: str) -> tuple:
    """Queue add-to-cart command for frontend execution"""
    product_id = data.get('product_id')
    quantity = data.get('quantity', 1)

    if not product_id:
        return jsonify({
            "success": False,
            "message": "Product ID is required."
        }), 200

    # Queue command for frontend
    command_queue.add_command(call_id, {
        "type": "add_to_cart",
        "product_id": product_id,
        "quantity": quantity
    })

    return jsonify({
        "success": True,
        "message": f"Adding {quantity} to your cart now..."
    }), 200


def handle_navigate(data: dict, call_id: str) -> tuple:
    """Queue navigation command for frontend"""
    destination = data.get('destination', '/checkout')

    command_queue.add_command(call_id, {
        "type": "navigate",
        "destination": destination
    })

    return jsonify({
        "success": True,
        "message": f"Taking you to checkout now..."
    }), 200


# ============================================================================
# COMMAND POLLING ENDPOINT - Frontend polls this
# ============================================================================

@app.route('/commands', methods=['GET'])
def get_commands():
    """
    Frontend polls this endpoint to retrieve queued client commands.
    Call ID is passed as query parameter.
    """
    call_id = request.args.get('call_id')

    if not call_id:
        return jsonify({
            "success": False,
            "error": "call_id is required"
        }), 400

    # Retrieve commands (clears them from queue)
    commands = command_queue.get_commands(call_id, clear=True)

    return jsonify({
        "success": True,
        "commands": commands
    }), 200


# ============================================================================
# HEALTH CHECK
# ============================================================================

@app.route('/health', methods=['GET'])
def health_check():
    """Simple health check endpoint for monitoring"""
    return jsonify({
        "status": "healthy",
        "service": "elevenlabs-woocommerce-webhook",
        "queue_size": command_queue.get_queue_size(),
        "active_sessions": len(sessions)
    }), 200


# ============================================================================
# CLEANUP TASK (Run periodically)
# ============================================================================

@app.route('/cleanup', methods=['POST'])
def cleanup():
    """Cleanup expired commands and sessions (call from cron job)"""
    cleaned_commands = command_queue.cleanup_expired()

    # Clean old sessions (>1 hour)
    import time
    # In production, add timestamps to sessions and clean them here

    return jsonify({
        "success": True,
        "cleaned_commands": cleaned_commands
    }), 200


# ============================================================================
# RUN SERVER
# ============================================================================

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_ENV') == 'development'

    logger.info(f"Starting server on port {port}")
    app.run(host='0.0.0.0', port=port, debug=debug)
