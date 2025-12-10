/**
 * ElevenLabs Client Tools
 * Functions that the voice agent can call directly in the browser
 */

import { ZIP_REGIONS, PRODUCT_RECOMMENDATIONS } from './config';
import {
  searchProducts,
  getProduct,
  addToCart,
  formatProductForVoice,
  cleanDescription,
} from './woocommerce';

// Session state (persists during conversation)
let sessionState: {
  zipCode?: string;
  regionTag?: string;
  regionName?: string;
} = {};

/**
 * Set delivery location and validate zip code
 */
export async function set_delivery_location({
  zip_code,
}: {
  zip_code: string;
}): Promise<string> {
  console.log('[ClientTool] set_delivery_location:', zip_code);

  const cleanZip = zip_code.trim().substring(0, 5);

  // Validate zip code format
  if (!/^\d{5}$/.test(cleanZip)) {
    return 'Please provide a valid 5-digit zip code.';
  }

  // Check if we service this area
  const region = ZIP_REGIONS[cleanZip];

  if (!region) {
    return `I'm sorry, but zip code ${cleanZip} appears to be outside our delivery area. We currently serve the Wooster, Alliance, and Toledo areas of Ohio.`;
  }

  // Store in session
  sessionState = {
    zipCode: cleanZip,
    regionTag: region.tag,
    regionName: region.name,
  };

  return `Great! I've loaded products available for delivery to ${region.name}. What type of material are you looking for?`;
}

/**
 * Recommend materials based on project description
 */
export async function consult_material({
  project_description,
}: {
  project_description: string;
}): Promise<string> {
  console.log('[ClientTool] consult_material:', project_description);

  const desc = project_description.toLowerCase();

  // Match keywords to project types
  const projectTypes = [
    { key: 'driveway', keywords: ['driveway', 'drive way', 'parking pad'] },
    { key: 'drainage', keywords: ['drainage', 'drain', 'french drain', 'water'] },
    { key: 'decorative', keywords: ['decorative', 'landscape', 'landscaping'] },
    { key: 'garden', keywords: ['garden', 'planting', 'flower bed'] },
    { key: 'lawn', keywords: ['lawn', 'grass', 'turf', 'yard'] },
    { key: 'mulch', keywords: ['mulch', 'ground cover', 'beautify'] },
  ];

  for (const projectType of projectTypes) {
    if (projectType.keywords.some((kw) => desc.includes(kw))) {
      const rec = PRODUCT_RECOMMENDATIONS[projectType.key];
      if (rec) {
        const productsList = rec.products.slice(0, -1).join(', ') + ', or ' + rec.products.slice(-1);
        return `${rec.explanation} ${productsList}. Would you like me to search for any of these?`;
      }
    }
  }

  // No specific match
  return "I can help you find the right material! Are you working on a driveway, drainage system, garden, or something else?";
}

/**
 * Search for products in customer's area
 */
export async function search_products({
  keyword,
}: {
  keyword: string;
}): Promise<string> {
  console.log('[ClientTool] search_products:', keyword);

  // Check if location is set
  if (!sessionState.regionTag) {
    return "Before I can show you products, I need to know your delivery zip code. What zip code should we deliver to?";
  }

  // Search WooCommerce
  const products = await searchProducts(keyword, sessionState.regionTag);

  if (products.length === 0) {
    return `I couldn't find any ${keyword} available for delivery in ${sessionState.zipCode}. Would you like me to recommend something similar?`;
  }

  // Format products for voice
  const productList = products.map((p) => `• ${formatProductForVoice(p)}`).join('\n');

  return `Here's what I found for ${keyword} in your area:\n${productList}`;
}

/**
 * Get detailed information about a specific product
 */
export async function get_product_details({
  product_id,
}: {
  product_id: number;
}): Promise<string> {
  console.log('[ClientTool] get_product_details:', product_id);

  const product = await getProduct(product_id);

  if (!product) {
    return "I couldn't find that product. Could you try another search?";
  }

  let details = `${product.name.split('|')[0].trim()} is priced at $${product.price}. `;

  if (product.short_description) {
    details += cleanDescription(product.short_description) + ' ';
  }

  // Add attributes
  const sizeAttr = product.attributes.find((a) => a.name === 'Size');
  if (sizeAttr && sizeAttr.options.length > 0) {
    details += `Size: ${sizeAttr.options[0]}. `;
  }

  const minAttr = product.attributes.find((a) => a.name === 'Minimum');
  if (minAttr && minAttr.options.length > 0) {
    details += `Minimum order is ${minAttr.options[0]}.`;
  }

  return details;
}

/**
 * Add product to WooCommerce cart
 */
export async function add_to_cart({
  product_id,
  quantity,
}: {
  product_id: number;
  quantity: number;
}): Promise<string> {
  console.log('[ClientTool] add_to_cart:', product_id, quantity);

  const result = await addToCart(product_id, quantity);

  if (result.success) {
    // Show visual confirmation
    showNotification(`✓ Added ${quantity} to cart!`);
    return `I've added ${quantity} ${quantity > 1 ? 'items' : 'item'} to your cart. Would you like to add anything else, or should I take you to checkout?`;
  } else {
    return `Sorry, I had trouble adding that to your cart. Could you try again?`;
  }
}

/**
 * Navigate to checkout page
 */
export async function navigate_to_checkout(): Promise<string> {
  console.log('[ClientTool] navigate_to_checkout');

  window.location.href = '/checkout';

  return "Taking you to checkout now. You'll be able to review your order and select a delivery date.";
}

/**
 * Show notification to user
 */
function showNotification(message: string): void {
  const notification = document.createElement('div');
  notification.className = 'elevenlabs-notification';
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #4CAF50;
    color: white;
    padding: 15px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 10000;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-size: 14px;
    animation: slideIn 0.3s ease;
  `;

  // Add animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
  `;
  document.head.appendChild(style);

  document.body.appendChild(notification);

  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.opacity = '0';
    notification.style.transition = 'opacity 0.3s';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Export all client tools as a single object for ElevenLabs
export const clientTools = {
  set_delivery_location,
  consult_material,
  search_products,
  get_product_details,
  add_to_cart,
  navigate_to_checkout,
};
