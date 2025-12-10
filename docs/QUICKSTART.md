# Quick Start Guide

Get your ElevenLabs voice agent running in under 30 minutes.

---

## Prerequisites

- [ ] WooCommerce store with products set up
- [ ] WooCommerce REST API credentials
- [ ] ElevenLabs account with Conversational AI agent
- [ ] Hosting account (Railway, Render, or Vercel)

---

## Step 1: Clone and Configure (5 min)

```bash
# Clone the repository
git clone https://github.com/yourusername/elevenlabs-woocommerce-voice-agent.git
cd elevenlabs-woocommerce-voice-agent

# Copy environment template
cp config/.env.example config/.env

# Edit .env with your credentials
nano config/.env
```

**Required values in `.env`:**
```bash
WC_STORE_URL=https://milestonetrucks.com
WC_CONSUMER_KEY=ck_your_key_here          # From WooCommerce → Settings → Advanced → REST API
WC_CONSUMER_SECRET=cs_your_secret_here
ALLOWED_ORIGINS=https://milestonetrucks.com
```

---

## Step 2: Add Product Tags (10 min)

Your products need region tags for zip code filtering.

1. Go to `Products → Tags` in WooCommerce
2. Create these tags:
   - `region_wooster_oh`
   - `region_alliance_oh`
   - `region_toledo_oh`

3. Tag your products by location (or use the Python script from earlier)

---

## Step 3: Deploy Webhook Server (5 min)

### Option A: Railway (Easiest)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Deploy
railway up

# Note your deployment URL: https://your-app.railway.app
```

### Option B: Render

1. Go to [render.com](https://render.com)
2. Click "New Web Service"
3. Connect this GitHub repo
4. Settings:
   - Build Command: `pip install -r server/requirements.txt`
   - Start Command: `cd server && gunicorn app:app`
5. Add environment variables from `.env`
6. Deploy

### Option C: Local Testing

```bash
cd server
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python app.py

# Server runs on http://localhost:5000
# Use ngrok for testing: ngrok http 5000
```

**Test your deployment:**
```bash
curl https://your-deployed-url.com/health
# Should return: {"status": "healthy"}
```

---

## Step 4: Configure ElevenLabs Agent (10 min)

### 4.1: Create Agent

1. Go to [elevenlabs.io](https://elevenlabs.io) → Conversational AI
2. Create new agent: "Milestone Materials Assistant"
3. Choose a professional, friendly voice

### 4.2: Add System Prompt

Copy the entire prompt from `docs/AGENT_PROMPT.md` into the System Prompt field.

### 4.3: Upload Tools

For each JSON file in `elevenlabs-tools/webhook-tools/`:

1. Click "Add Tool" → "Webhook"
2. Paste JSON content
3. **IMPORTANT:** Update the `url` field to your deployed URL:
   ```json
   "url": "https://your-app.railway.app/webhook"
   ```
4. Save tool

Upload these tools:
- ✅ set_delivery_location
- ✅ consult_material
- ✅ search_products
- ✅ get_product_details

For client tools (`elevenlabs-tools/client-tools/`), the configuration may vary depending on ElevenLabs current API. Reference their docs.

### 4.4: Test in Playground

Test this conversation:

```
You: "I need gravel for my driveway"
Agent: [Should recommend products]

You: "My zip is 44691"
Agent: [Should validate zip and set region]

You: "Show me #57 gravel"
Agent: [Should display products with prices]
```

Check the "Tool Calls" tab to verify tools are working.

---

## Step 5: Add Widget to Website (5 min)

### Option A: Elementor (Easiest)

1. Edit your footer in Elementor
2. Add "HTML" widget
3. Copy content from `frontend/widget-embed.html`
4. **Update these values:**
   ```javascript
   agentId: "YOUR_ACTUAL_AGENT_ID",  // From ElevenLabs dashboard
   voiceId: "YOUR_VOICE_ID",
   ```
5. Upload `frontend/command-listener.js` to:
   `/wp-content/themes/your-theme/js/command-listener.js`
6. Update the script path in embed code

### Option B: Theme Functions

Add to `functions.php`:
```php
add_action('wp_footer', function() {
    if (is_front_page()) {
        wp_enqueue_script('elevenlabs-widget', 'https://elevenlabs.io/convai-widget/index.js', [], null, true);
        wp_enqueue_script('command-listener', get_template_directory_uri() . '/js/command-listener.js', [], '1.0', true);

        // Add inline initialization script
        ?>
        <script>
          window.ElevenLabsWidget.init({
            agentId: "<?php echo get_option('elevenlabs_agent_id'); ?>"
            // ... rest of config
          });
        </script>
        <?php
    }
});
```

---

## Step 6: Test End-to-End (5 min)

1. Visit your website
2. Click the voice widget
3. Say: "I need 10 tons of #57 gravel for my driveway in Wooster, Ohio (44691)"
4. Verify:
   - Agent validates zip code ✅
   - Products appear with correct pricing ✅
   - "Add to cart" adds item to WooCommerce cart ✅
   - Cart count updates ✅

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Products not found" | Check product tags match `zip_regions.json` |
| "Zip code invalid" | Add zip to `config/zip_regions.json` |
| Cart not updating | Check `command-listener.js` is loaded |
| Tool timeout | Increase `response_timeout_secs` in tool JSON |
| CORS error | Add your domain to `ALLOWED_ORIGINS` in `.env` |

**Check logs:**
```bash
# Railway
railway logs

# Render
View logs in dashboard

# Local
Check console output
```

---

## Next Steps

- [ ] Test with real customers
- [ ] Monitor webhook logs for errors
- [ ] Add more zip codes to `zip_regions.json`
- [ ] Customize widget appearance to match brand
- [ ] Set up analytics tracking

---

## Support

- Review `docs/IMPLEMENTATION_PLAN.md` for detailed steps
- Check ElevenLabs documentation for widget customization
- Review WooCommerce REST API docs for advanced features

**Ready to launch!** 🚀
