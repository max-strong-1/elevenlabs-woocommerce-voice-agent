/**
 * Standalone JavaScript Implementation
 * No build process required - drop this file into WordPress and it works!
 *
 * Usage:
 * <script src="/path/to/standalone.js"></script>
 * <script>
 *   MilestoneVoiceAgent.init({
 *     agentId: 'your-agent-id'
 *   });
 * </script>
 */

(function (window) {
  'use strict';

  // Configuration
  const ZIP_REGIONS = {
    '44691': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
    '44273': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
    '44601': { tag: 'region_alliance_oh', name: 'Alliance, Ohio Area' },
    '43412': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
    '43601': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
    // Add all your zip codes here (shortened for brevity)
  };

  const PRODUCT_RECOMMENDATIONS = {
    driveway: {
      products: ['#57 Gravel', '304 Limestone', '#411 Gravel'],
      explanation: 'For driveways, you need materials that compact well and provide good drainage. I recommend:',
    },
    drainage: {
      products: ['#1/#2 Stone', '#57 Gravel', '#4 Stone'],
      explanation: 'For drainage projects, you need materials with excellent water flow. Consider:',
    },
    // Add all recommendation types
  };

  // Session state
  let sessionState = {};

  // Client Tools Implementation
  const clientTools = {
    /**
     * Set delivery location
     */
    set_delivery_location: async function ({ zip_code }) {
      const cleanZip = zip_code.trim().substring(0, 5);

      if (!/^\d{5}$/.test(cleanZip)) {
        return 'Please provide a valid 5-digit zip code.';
      }

      const region = ZIP_REGIONS[cleanZip];

      if (!region) {
        return `I'm sorry, but zip code ${cleanZip} is outside our delivery area.`;
      }

      sessionState = {
        zipCode: cleanZip,
        regionTag: region.tag,
        regionName: region.name,
      };

      return `Great! I've loaded products for ${region.name}. What type of material are you looking for?`;
    },

    /**
     * Recommend materials
     */
    consult_material: async function ({ project_description }) {
      const desc = project_description.toLowerCase();

      for (const [key, rec] of Object.entries(PRODUCT_RECOMMENDATIONS)) {
        const keywords = {
          driveway: ['driveway', 'parking'],
          drainage: ['drainage', 'drain'],
        }[key] || [key];

        if (keywords.some((kw) => desc.includes(kw))) {
          const list = rec.products.slice(0, -1).join(', ') + ', or ' + rec.products.slice(-1);
          return `${rec.explanation} ${list}`;
        }
      }

      return "I can help you find the right material! Are you working on a driveway, drainage, or garden?";
    },

    /**
     * Search products
     */
    search_products: async function ({ keyword }) {
      if (!sessionState.regionTag) {
        return "I need your zip code first. What's your delivery zip code?";
      }

      const params = new URLSearchParams({
        search: keyword,
        tag: sessionState.regionTag,
        per_page: '5',
      });

      const response = await fetch(`/wp-json/wc/store/v1/products?${params}`);
      if (!response.ok) return 'Error searching products.';

      const products = await response.json();

      if (products.length === 0) {
        return `No ${keyword} found in ${sessionState.zipCode}.`;
      }

      const list = products
        .map((p) => {
          const name = p.name.split('|')[0].trim();
          return `• ${name} at $${p.price} (min order varies)`;
        })
        .join('\n');

      return `Here's what I found:\n${list}`;
    },

    /**
     * Add to cart
     */
    add_to_cart: async function ({ product_id, quantity }) {
      const response = await fetch('/wp-json/wc/store/v1/cart/add-item', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: product_id, quantity }),
      });

      if (!response.ok) return 'Error adding to cart.';

      // Show notification
      showNotification(`✓ Added ${quantity} to cart!`);

      // Update cart count
      updateCartCount();

      return `Added ${quantity} to your cart! Ready for checkout?`;
    },

    /**
     * Navigate to checkout
     */
    navigate_to_checkout: async function () {
      window.location.href = '/checkout';
      return 'Taking you to checkout...';
    },
  };

  /**
   * Show notification
   */
  function showNotification(message) {
    const div = document.createElement('div');
    div.textContent = message;
    div.style.cssText = `
      position: fixed; top: 20px; right: 20px;
      background: #4CAF50; color: white;
      padding: 15px 20px; border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 10000; font-size: 14px;
    `;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 3000);
  }

  /**
   * Update cart count
   */
  async function updateCartCount() {
    const response = await fetch('/wp-json/wc/store/v1/cart');
    if (!response.ok) return;

    const cart = await response.json();
    const elements = document.querySelectorAll('.cart-count, .cart-contents-count');
    elements.forEach((el) => (el.textContent = cart.items_count));
  }

  /**
   * Public API
   */
  window.MilestoneVoiceAgent = {
    /**
     * Initialize the voice agent
     */
    init: function (options) {
      console.log('[Milestone] Initializing voice agent...');

      // Load ElevenLabs SDK
      const script = document.createElement('script');
      script.src = 'https://elevenlabs.io/convai-widget/index.js';
      script.onload = function () {
        console.log('[Milestone] ElevenLabs SDK loaded');

        // Initialize widget
        window.ElevenLabsWidget.init({
          agentId: options.agentId,
          clientTools: clientTools,
          onStatusChange: function (status) {
            console.log('[Milestone] Status:', status);
          },
          onError: function (error) {
            console.error('[Milestone] Error:', error);
          },
        });
      };
      document.head.appendChild(script);
    },

    // Expose client tools for testing
    clientTools: clientTools,
  };
})(window);
