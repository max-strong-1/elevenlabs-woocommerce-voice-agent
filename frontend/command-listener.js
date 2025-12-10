/**
 * ElevenLabs Command Listener
 * Polls webhook server for client-side commands and executes them
 */

(function() {
    'use strict';

    // Configuration
    const WEBHOOK_URL = 'https://your-deployed-url.com/commands'; // UPDATE THIS
    const POLL_INTERVAL = 1000; // Poll every 1 second

    let callId = null;
    let pollInterval = null;
    let isPolling = false;

    console.log('[ElevenLabs] Command listener initialized');

    /**
     * Start polling for commands when ElevenLabs call starts
     */
    function startPolling() {
        if (!callId || isPolling) return;

        console.log(`[ElevenLabs] Starting command polling for call: ${callId}`);
        isPolling = true;

        pollInterval = setInterval(async () => {
            try {
                const response = await fetch(`${WEBHOOK_URL}?call_id=${callId}`);

                if (!response.ok) {
                    console.error('[ElevenLabs] Polling error:', response.status);
                    return;
                }

                const data = await response.json();

                if (data.success && data.commands && data.commands.length > 0) {
                    console.log(`[ElevenLabs] Received ${data.commands.length} commands`);

                    for (const command of data.commands) {
                        await executeCommand(command);
                    }
                }
            } catch (error) {
                console.error('[ElevenLabs] Polling error:', error);
            }
        }, POLL_INTERVAL);
    }

    /**
     * Stop polling when call ends
     */
    function stopPolling() {
        if (pollInterval) {
            console.log('[ElevenLabs] Stopping command polling');
            clearInterval(pollInterval);
            pollInterval = null;
            isPolling = false;
        }
    }

    /**
     * Execute a command received from the webhook server
     */
    async function executeCommand(command) {
        console.log('[ElevenLabs] Executing command:', command.type);

        switch (command.type) {
            case 'add_to_cart':
                await addToCart(command.product_id, command.quantity);
                break;

            case 'navigate':
                navigateTo(command.destination);
                break;

            case 'prefill_form':
                prefillCheckoutForm(command.data);
                break;

            default:
                console.warn('[ElevenLabs] Unknown command type:', command.type);
        }
    }

    /**
     * Add product to WooCommerce cart
     */
    async function addToCart(productId, quantity) {
        console.log(`[ElevenLabs] Adding to cart: Product ${productId}, Qty: ${quantity}`);

        try {
            // Use WooCommerce Store API
            const response = await fetch('/wp-json/wc/store/v1/cart/add-item', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WC-Store-API-Nonce': window.wcStoreApiNonce || '' // If available
                },
                body: JSON.stringify({
                    id: productId,
                    quantity: quantity
                })
            });

            if (response.ok) {
                console.log('[ElevenLabs] Successfully added to cart');

                // Update cart count in header
                await updateCartCount();

                // Show visual confirmation (if you have a notification system)
                showNotification('Added to cart!');
            } else {
                console.error('[ElevenLabs] Failed to add to cart:', response.status);
            }
        } catch (error) {
            console.error('[ElevenLabs] Add to cart error:', error);
        }
    }

    /**
     * Navigate to a different page
     */
    function navigateTo(destination) {
        console.log(`[ElevenLabs] Navigating to: ${destination}`);
        window.location.href = destination;
    }

    /**
     * Prefill checkout form with customer data
     */
    function prefillCheckoutForm(data) {
        console.log('[ElevenLabs] Prefilling checkout form');

        // WooCommerce checkout field selectors
        const fieldMap = {
            first_name: '#billing_first_name',
            last_name: '#billing_last_name',
            email: '#billing_email',
            phone: '#billing_phone',
            address_1: '#billing_address_1',
            city: '#billing_city',
            state: '#billing_state',
            postcode: '#billing_postcode'
        };

        for (const [key, value] of Object.entries(data)) {
            const selector = fieldMap[key];
            if (selector) {
                const field = document.querySelector(selector);
                if (field) {
                    field.value = value;
                    // Trigger change event for validation
                    field.dispatchEvent(new Event('change', { bubbles: true }));
                }
            }
        }
    }

    /**
     * Update cart count badge in header
     */
    async function updateCartCount() {
        try {
            const response = await fetch('/wp-json/wc/store/v1/cart');
            if (response.ok) {
                const cart = await response.json();
                const count = cart.items_count || 0;

                // Update cart count elements (adjust selectors for your theme)
                const cartCountElements = document.querySelectorAll('.cart-count, .cart-contents-count');
                cartCountElements.forEach(el => {
                    el.textContent = count;
                });
            }
        } catch (error) {
            console.error('[ElevenLabs] Cart count update error:', error);
        }
    }

    /**
     * Show notification to user
     */
    function showNotification(message) {
        // Simple notification - customize for your theme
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
            border-radius: 4px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    /**
     * Listen for ElevenLabs widget events
     */
    window.addEventListener('elevenlabs:call:start', (event) => {
        console.log('[ElevenLabs] Call started');
        callId = event.detail?.callId || `call_${Date.now()}`;
        startPolling();
    });

    window.addEventListener('elevenlabs:call:end', (event) => {
        console.log('[ElevenLabs] Call ended');
        stopPolling();
        callId = null;
    });

    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        stopPolling();
    });

})();
