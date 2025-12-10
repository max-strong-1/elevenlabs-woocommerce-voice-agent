# Implementation Plan - ElevenLabs WooCommerce Voice Agent

## 📋 Overview

This document provides a **step-by-step implementation guide** for building the voice commerce system. Follow each phase in order.

**Estimated Total Time:** 4-6 hours (if WooCommerce already configured)

---

## 🎯 Phase 1: Foundation Setup (30 min)

### Step 1.1: Prepare WooCommerce Product Data

**Goal:** Ensure all products have proper region tags

**Actions:**

1. **Review existing products** in WooCommerce
   - Navigate to Products → All Products
   - Check that products have location data in "Attribute 5"

2. **Create region tags** in WooCommerce:
   ```
   Products → Tags → Add New

   Tag Examples:
   - region_wooster_oh
   - region_alliance_oh
   - region_toledo_oh
   ```

3. **Run the tag assignment script** (from Gemini's first code):
   - Set `DRY_RUN = True` first to test
   - Review output
   - Set `DRY_RUN = False` to apply
   - This adds region tags to all products

**Verification:**
- Products should have visible tags in admin panel
- Example: "#57 Gravel" product has tag "region_wooster_oh"

---

### Step 1.2: Generate WooCommerce API Credentials

**Goal:** Create REST API access for webhook server

**Actions:**

1. Go to: `WooCommerce → Settings → Advanced → REST API`
2. Click **Add Key**
3. Configure:
   ```
   Description: ElevenLabs Voice Agent
   User: Your admin account
   Permissions: Read/Write
   ```
4. Click **Generate API Key**
5. **SAVE THESE IMMEDIATELY:**
   ```
   Consumer Key: ck_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   Consumer Secret: cs_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```

⚠️ **WARNING:** You can only see the secret once!

**Verification:**
```bash
# Test with curl
curl https://milestonetrucks.com/wp-json/wc/v3/products \
  -u ck_xxx:cs_xxx
```

---

### Step 1.3: Map Zip Codes to Regions

**Goal:** Create comprehensive zip code database

**Actions:**

1. Extract all unique zip codes from your product CSV
2. Map each zip to a region tag
3. Save in `config/zip_regions.json`

**Example Mapping:**
```json
{
  "zip_regions": {
    "44691": "region_wooster_oh",
    "44601": "region_alliance_oh",
    "44606": "region_wooster_oh",
    "43412": "region_toledo_oh"
  },
  "region_names": {
    "region_wooster_oh": "Wooster, Ohio Area",
    "region_alliance_oh": "Alliance, Ohio Area",
    "region_toledo_oh": "Toledo, Ohio Area"
  }
}
```

**Verification:**
- Count total serviceable zip codes
- Ensure no duplicates
- Verify all cities from your CSV are covered

---

## 🖥️ Phase 2: Webhook Server Development (90 min)

### Step 2.1: Set Up Python Environment

**Actions:**

```bash
cd ~/elevenlabs-woocommerce-voice-agent/server

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

**Contents of `requirements.txt`:**
```txt
Flask==3.0.0
flask-cors==4.0.0
woocommerce==3.0.0
python-dotenv==1.0.0
gunicorn==21.2.0
```

---

### Step 2.2: Create Environment Configuration

**Create `.env` file:**
```bash
WC_STORE_URL=https://milestonetrucks.com
WC_CONSUMER_KEY=ck_your_actual_key_here
WC_CONSUMER_SECRET=cs_your_actual_secret_here

FLASK_ENV=development
PORT=5000
ALLOWED_ORIGINS=http://localhost:3000,https://milestonetrucks.com
```

⚠️ **Add `.env` to `.gitignore` - never commit secrets!**

---

### Step 2.3: Build Core Modules

**Module 1: WooCommerce Client** (`woocommerce_client.py`)
- Wrapper around WooCommerce REST API
- Methods: `search_products()`, `get_product()`, `add_to_cart()`
- Handles authentication and error handling

**Module 2: Zip Validator** (`zip_validator.py`)
- Loads `zip_regions.json`
- Validates zip codes
- Returns region tags
- Handles out-of-area zips gracefully

**Module 3: Product Consultant** (`product_consultant.py`)
- Analyzes project descriptions
- Returns material recommendations
- Logic:
  - "driveway" → #57 Gravel, 304 Limestone
  - "drainage" → #1/#2 Stone
  - "decorative" → Riprap, #8 Gravel

**Module 4: Command Queue** (`command_queue.py`)
- In-memory storage for client commands
- Associates commands with ElevenLabs `call_id`
- TTL: 5 minutes per command

---

### Step 2.4: Build Main Webhook Handler

**`app.py` - Core endpoints:**

```python
@app.route('/webhook', methods=['POST'])
def handle_webhook():
    """
    Receives tool calls from ElevenLabs.
    Routes to appropriate handler.
    Returns JSON response.
    """
    pass

@app.route('/commands', methods=['GET'])
def get_commands():
    """
    Frontend polls this endpoint.
    Returns pending client commands.
    call_id passed as query param.
    """
    pass

@app.route('/health', methods=['GET'])
def health_check():
    """Simple health check for monitoring"""
    return {"status": "healthy"}
```

---

### Step 2.5: Implement Tool Handlers

**Tool: `set_delivery_location`**
```python
def handle_set_location(zip_code, call_id):
    # 1. Validate zip
    region = zip_validator.get_region(zip_code)

    if not region:
        return {
            "success": False,
            "message": f"Sorry, {zip_code} is outside our delivery area."
        }

    # 2. Store in session (use call_id as key)
    session_store[call_id] = {
        "zip": zip_code,
        "region": region
    }

    return {
        "success": True,
        "message": f"Products loaded for {region_names[region]}"
    }
```

**Tool: `search_products`**
```python
def handle_search_products(keyword, call_id):
    # 1. Get user's region from session
    session = session_store.get(call_id)
    if not session:
        return {"error": "Please provide your zip code first"}

    # 2. Query WooCommerce
    products = wc_client.search_products(
        search=keyword,
        tag=session['region'],
        per_page=5
    )

    # 3. Format for voice agent
    if not products:
        return {
            "success": True,
            "products": [],
            "message": f"No {keyword} found in {session['zip']}"
        }

    formatted = []
    for p in products:
        formatted.append({
            "id": p['id'],
            "name": p['name'],
            "price": p['price'],
            "minimum": extract_minimum(p)
        })

    return {
        "success": True,
        "products": formatted
    }
```

**Tool: `add_to_cart` (Client Command)**
```python
def handle_add_to_cart(product_id, quantity, call_id):
    # Queue command for frontend
    command_queue.add(call_id, {
        "type": "add_to_cart",
        "product_id": product_id,
        "quantity": quantity
    })

    return {
        "success": True,
        "message": "Adding to cart..."
    }
```

---

### Step 2.6: Test Locally

```bash
# Run server
python app.py

# Test in another terminal
curl -X POST http://localhost:5000/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "tool_name": "set_delivery_location",
    "zip_code": "44691",
    "call_id": "test123"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Products loaded for Wooster, Ohio Area"
}
```

---

## ☁️ Phase 3: Deployment (45 min)

### Option A: Deploy to Railway

1. Create account at [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub"
3. Connect this repo
4. Set environment variables in Railway dashboard
5. Railway auto-deploys on git push

**Your webhook URL:** `https://your-app.railway.app/webhook`

### Option B: Deploy to Render

1. Create account at [render.com](https://render.com)
2. "New Web Service"
3. Connect GitHub repo
4. Build command: `pip install -r server/requirements.txt`
5. Start command: `gunicorn server.app:app`
6. Add environment variables

### Option C: Deploy to Vercel (with Python runtime)

See `docs/DEPLOYMENT_VERCEL.md`

**Verification:**
```bash
curl https://your-deployed-url.com/health
# Should return: {"status": "healthy"}
```

---

## 🎙️ Phase 4: ElevenLabs Configuration (60 min)

### Step 4.1: Create Conversational AI Agent

1. Go to [elevenlabs.io](https://elevenlabs.io) → Conversational AI
2. Click "Create Agent"
3. Configure:
   ```
   Name: Milestone Materials Assistant
   Language: English (US)
   Voice: (Choose professional, friendly voice)
   ```

---

### Step 4.2: Write System Prompt

**Paste this into the "System Prompt" field:**

```
You are a friendly materials specialist for Milestone Trucks, helping customers order gravel, soil, and mulch for delivery in Ohio.

CONVERSATION FLOW:
1. Greet the customer warmly
2. Ask what project they're working on (driveway, drainage, landscaping, etc.)
3. Use consult_material tool to recommend products
4. Ask for their delivery zip code
5. Use set_delivery_location to validate the zip
6. Use search_products to show available materials
7. Answer questions about products
8. When ready, add items to cart
9. Guide to checkout

PERSONALITY:
- Friendly but professional
- Use simple language (avoid jargon)
- Confirm quantities and addresses clearly
- Mention minimum order quantities
- Remind about delivery fees if applicable

IMPORTANT RULES:
- ALWAYS get zip code before searching products
- ALWAYS confirm quantity in tons/yards
- If zip code is not serviceable, apologize and offer to take a message
- Never make up pricing - always use search_products tool
```

---

### Step 4.3: Upload Tool Configurations

**For each JSON file in `elevenlabs-tools/webhook-tools/`:**

1. Click "Add Tool" in ElevenLabs dashboard
2. Select "Webhook"
3. Paste JSON content
4. Update `url` field to your deployed webhook URL
5. Save

**Example: `set_delivery_location.json`**
```json
{
  "type": "webhook",
  "name": "set_delivery_location",
  "description": "Validates the customer's zip code and sets their delivery region. Must be called before searching for products.",
  "api_schema": {
    "url": "https://your-app.railway.app/webhook",
    "method": "POST",
    "request_body_schema": {
      "type": "object",
      "required": true,
      "properties": [
        {
          "id": "tool_name",
          "type": "string",
          "value_type": "constant",
          "constant_value": "set_delivery_location",
          "required": true
        },
        {
          "id": "zip_code",
          "type": "string",
          "value_type": "llm_prompt",
          "description": "5-digit US zip code",
          "required": true
        }
      ]
    }
  },
  "response_timeout_secs": 15
}
```

**Repeat for all tools:**
- ✅ set_delivery_location
- ✅ consult_material
- ✅ search_products
- ✅ get_product_details
- ✅ add_to_cart (client tool)
- ✅ navigate_to_checkout (client tool)

---

### Step 4.4: Test Agent in Playground

1. Click "Test" in ElevenLabs dashboard
2. Try this conversation:

```
You: "I need gravel for my driveway"
Agent: [Should call consult_material and recommend products]

You: "My zip is 44691"
Agent: [Should call set_delivery_location]

You: "Show me the #57 gravel"
Agent: [Should call search_products]
```

**Check the logs** to verify tools are being called correctly.

---

## 🌐 Phase 5: Frontend Integration (45 min)

### Step 5.1: Get ElevenLabs Widget Code

1. In ElevenLabs dashboard, go to your agent
2. Click "Deploy" → "Widget"
3. Copy the embed code

**It looks like:**
```html
<script src="https://elevenlabs.io/convai-widget/index.js"></script>
<script>
  window.ElevenLabsWidget.init({
    agentId: "your-agent-id-here",
    ...
  });
</script>
```

---

### Step 5.2: Add Command Polling Script

**Create `command-listener.js`:**
```javascript
// This script polls your webhook server for client commands
(function() {
  const WEBHOOK_URL = 'https://your-app.railway.app/commands';
  let callId = null;

  // Listen for ElevenLabs call start
  window.addEventListener('elevenlabs:call:start', (e) => {
    callId = e.detail.callId;
    startPolling();
  });

  function startPolling() {
    if (!callId) return;

    const poll = setInterval(async () => {
      const resp = await fetch(`${WEBHOOK_URL}?call_id=${callId}`);
      const data = await resp.json();

      if (data.commands && data.commands.length > 0) {
        for (const cmd of data.commands) {
          executeCommand(cmd);
        }
      }
    }, 1000); // Poll every 1 second

    // Stop polling when call ends
    window.addEventListener('elevenlabs:call:end', () => {
      clearInterval(poll);
    });
  }

  function executeCommand(cmd) {
    switch(cmd.type) {
      case 'add_to_cart':
        addToWooCommerceCart(cmd.product_id, cmd.quantity);
        break;
      case 'navigate_to_checkout':
        window.location.href = '/checkout';
        break;
    }
  }

  async function addToWooCommerceCart(productId, qty) {
    // Use WooCommerce Store API
    const resp = await fetch('/wp-json/wc/store/v1/cart/add-item', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: productId,
        quantity: qty
      })
    });

    if (resp.ok) {
      // Update cart UI
      document.querySelector('.cart-count').textContent =
        await getCartCount();
    }
  }
})();
```

---

### Step 5.3: Embed in WordPress

**Method 1: Elementor Custom HTML Widget**

1. Edit your footer in Elementor
2. Drag "HTML" widget to footer
3. Paste:
   ```html
   <!-- ElevenLabs Widget -->
   <script src="https://elevenlabs.io/convai-widget/index.js"></script>
   <script>
     window.ElevenLabsWidget.init({
       agentId: "YOUR_AGENT_ID",
       // ...config
     });
   </script>

   <!-- Command Listener -->
   <script src="/wp-content/themes/your-theme/js/command-listener.js"></script>
   ```

**Method 2: Theme Footer (footer.php)**

Add before `</body>`:
```php
<?php if (is_front_page()): ?>
  <!-- ElevenLabs Voice Agent -->
  <script src="https://elevenlabs.io/convai-widget/index.js"></script>
  <script>
    window.ElevenLabsWidget.init({
      agentId: "<?php echo get_option('elevenlabs_agent_id'); ?>"
    });
  </script>
  <script src="<?php echo get_template_directory_uri(); ?>/js/command-listener.js"></script>
<?php endif; ?>
```

---

## 🧪 Phase 6: Testing & Validation (30 min)

### Test Checklist

- [ ] **Zip Code Validation**
  - Test valid zip: "44691"
  - Test invalid zip: "00000"
  - Test out-of-area: "90210"

- [ ] **Product Search**
  - Search "gravel"
  - Search "#57"
  - Search "topsoil"
  - Verify results match region

- [ ] **Add to Cart**
  - Say "Add 5 tons to cart"
  - Check WooCommerce cart updates
  - Verify cart count badge

- [ ] **Navigation**
  - Say "Take me to checkout"
  - Browser should navigate to /checkout

- [ ] **Error Handling**
  - Try searching before giving zip
  - Request product not in area
  - Invalid quantity

---

## 📊 Phase 7: Monitoring & Optimization

### Set Up Logging

**In `app.py`:**
```python
import logging

logging.basicConfig(
    filename='elevenlabs-webhook.log',
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)

@app.route('/webhook', methods=['POST'])
def handle_webhook():
    data = request.json
    logging.info(f"Tool called: {data.get('tool_name')}")
    # ...
```

### Monitor Metrics

Track in your hosting dashboard:
- Request count per day
- Average response time
- Error rate
- Most-called tools

### Optimize Based on Usage

After 1 week, review:
- Which products are searched most?
- What zip codes are most common?
- Where do customers drop off?
- Are there failed tool calls?

---

## 🎉 Launch Checklist

Before going live:

- [ ] All environment variables set
- [ ] Webhook server deployed and healthy
- [ ] ElevenLabs agent tested in playground
- [ ] Widget visible on website
- [ ] Cart integration working
- [ ] Zip code database complete
- [ ] Product tags applied
- [ ] Error handling tested
- [ ] Logging enabled
- [ ] Backup plan if server goes down

---

## 🆘 Troubleshooting Guide

| Problem | Solution |
|---------|----------|
| "Agent not responding" | Check webhook URL is correct in tool configs |
| "Products not found" | Verify region tags match zip_regions.json |
| "Cart not updating" | Check command-listener.js is loaded |
| "CORS error" | Add your domain to ALLOWED_ORIGINS |
| "Tool timeout" | Increase response_timeout_secs in tool JSON |

---

## 📚 Additional Resources

- [ElevenLabs Conversational AI Docs](https://elevenlabs.io/docs/conversational-ai)
- [WooCommerce REST API Reference](https://woocommerce.github.io/woocommerce-rest-api-docs/)
- [Flask Documentation](https://flask.palletsprojects.com/)

---

**Next:** Proceed to building the actual code files! 🚀
