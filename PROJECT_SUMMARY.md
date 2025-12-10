# Project Summary: ElevenLabs WooCommerce Voice Agent

**Repository:** `elevenlabs-woocommerce-voice-agent`
**Status:** ✅ Complete - Ready for deployment
**Created:** December 2025

---

## What This Project Does

Enables customers to **order gravel, soil, and mulch by voice** on your WooCommerce website (milestonetrucks.com). The AI voice agent:

1. **Asks for customer's zip code** and validates delivery area
2. **Recommends materials** based on project type (driveway, drainage, garden, etc.)
3. **Shows available products** filtered by delivery region
4. **Adds items to cart** via voice command
5. **Guides through checkout** process

---

## Architecture

```
Customer Voice Input
        ↓
ElevenLabs Widget (Footer)
        ↓
ElevenLabs AI Agent
        ↓
    ┌───┴───┐
    ↓       ↓
Webhook   Client
Server    Commands
(Flask)    (JS)
    ↓       ↓
WooCommerce API
```

**Components:**
- **Flask Webhook Server** - Handles tool calls from ElevenLabs
- **WooCommerce Integration** - Searches products, fetches details
- **Zip Code Validator** - Maps zips → regions → product tags
- **Product Consultant** - AI recommendations based on project type
- **Command Queue** - Manages browser-side commands (add to cart, navigate)
- **Frontend Widget** - Voice interface embedded in site footer

---

## Files Created

### Documentation (4 files)
- `README.md` - Complete project overview with architecture diagram
- `docs/IMPLEMENTATION_PLAN.md` - Step-by-step deployment guide
- `docs/QUICKSTART.md` - 30-minute setup guide
- `docs/AGENT_PROMPT.md` - ElevenLabs agent system prompt

### Server Code (5 files)
- `server/app.py` - Main Flask webhook handler (tool routing)
- `server/woocommerce_client.py` - WooCommerce REST API wrapper
- `server/zip_validator.py` - Zip code → region mapping
- `server/product_consultant.py` - Project-based recommendations
- `server/command_queue.py` - Client command management
- `server/requirements.txt` - Python dependencies

### ElevenLabs Tools (6 JSON files)

**Webhook Tools (Server-Side):**
- `set_delivery_location.json` - Validate zip code
- `consult_material.json` - Recommend products
- `search_products.json` - Query WooCommerce catalog
- `get_product_details.json` - Fetch product specifications

**Client Tools (Browser-Side):**
- `add_to_cart.json` - Add items to WooCommerce cart
- `navigate_to_checkout.json` - Navigate to checkout page

### Frontend Code (2 files)
- `frontend/widget-embed.html` - ElevenLabs widget embed code
- `frontend/command-listener.js` - Polls for client commands

### Configuration (2 files)
- `config/.env.example` - Environment variables template
- `config/zip_regions.json` - Zip code database (50+ zips mapped to 3 regions)

---

## Key Features Implemented

✅ **Zip Code Validation** - Geo-gates products by delivery area
✅ **Smart Recommendations** - AI suggests materials based on project description
✅ **Product Search** - Filters by location using WooCommerce tags
✅ **Voice-to-Cart** - Adds products to WooCommerce cart via voice
✅ **Session Management** - Maintains context across conversation
✅ **Error Handling** - Graceful failures with helpful messages
✅ **Command Polling** - Frontend polls server for browser commands
✅ **Security** - CORS protection, input validation

---

## Technologies Used

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Backend** | Python 3.9+ Flask | Webhook server |
| **E-Commerce** | WooCommerce REST API v3 | Product data & cart |
| **Voice AI** | ElevenLabs Conversational AI | Natural language processing |
| **Frontend** | JavaScript (Vanilla) | Command execution in browser |
| **Deployment** | Railway / Render / Vercel | Public webhook hosting |

---

## Deployment Steps

### 1. Push to GitHub

```bash
cd ~/elevenlabs-woocommerce-voice-agent

# Create repo on GitHub.com first, then:
git push -u origin main
```

### 2. Deploy Webhook Server

**Railway (Recommended):**
```bash
railway login
railway up
# Note your URL: https://your-app.railway.app
```

### 3. Configure ElevenLabs

1. Create Conversational AI agent
2. Add system prompt from `docs/AGENT_PROMPT.md`
3. Upload 6 tool configurations (update webhook URLs)
4. Test in playground

### 4. Add Widget to WordPress

1. Upload `command-listener.js` to theme
2. Add `widget-embed.html` to footer (Elementor HTML widget)
3. Update `agentId` with your ElevenLabs agent ID

### 5. Test End-to-End

```
Customer: "I need gravel for my driveway in Wooster, 44691"
Agent: [Validates zip, shows products, adds to cart]
```

---

## Product Data Requirements

Your WooCommerce products must have:

1. **Region Tags** - Products tagged with location (e.g., `region_wooster_oh`)
2. **Attributes** - "Minimum", "Size", "Location" attributes configured
3. **Pricing** - Regular price set in WooCommerce
4. **Stock Status** - "In Stock" for available products

**Run the tagging script** (from Gemini's code) to add region tags to all products.

---

## Sample Conversation Flow

```
Agent: "Hi! What are you working on today?"

Customer: "I need to fix my driveway"

Agent: [Calls consult_material]
       "For driveways, I recommend #57 Gravel or 304 Limestone.
        What's your delivery zip code?"

Customer: "44691"

Agent: [Calls set_delivery_location]
       "Great! I've loaded products for Wooster, Ohio area."
       [Calls search_products("57 gravel")]
       "• #57 Gravel at $33/ton (min 3 tons)
        • 304 Limestone at $35/ton (min 5 tons)"

Customer: "I'll take 10 tons of the #57"

Agent: "That's 10 tons of #57 Gravel at $33/ton = $330.
        Should I add that to your cart?"

Customer: "Yes"

Agent: [Calls add_to_cart]
       "Adding to cart... Done! Ready for checkout?"

Customer: "Yes"

Agent: [Calls navigate_to_checkout]
       "Taking you to checkout now!"
```

---

## Next Steps

- [ ] Create GitHub repository (manually or via gh CLI)
- [ ] Push code to GitHub
- [ ] Deploy webhook server to Railway/Render
- [ ] Get WooCommerce API credentials
- [ ] Add region tags to products
- [ ] Configure ElevenLabs agent
- [ ] Test on staging site
- [ ] Deploy widget to live site
- [ ] Monitor and iterate

---

## Maintenance

**Regular tasks:**
- Monitor webhook logs for errors
- Add new zip codes as service area expands
- Update product recommendations in `product_consultant.py`
- Review conversation logs in ElevenLabs dashboard

**Scaling:**
- Replace in-memory sessions with Redis
- Add database for order tracking
- Implement webhooks for order status updates
- Add analytics tracking

---

## Cost Estimate

- **ElevenLabs:** ~$0.15 per minute of voice conversation
- **Hosting:** Free tier on Railway/Render (upgrade ~$5-20/month)
- **WooCommerce:** Included (you already have this)

**Monthly estimate:** $20-50 for moderate usage (100-200 conversations)

---

## Support

**Documentation:**
- `docs/IMPLEMENTATION_PLAN.md` - Detailed step-by-step guide
- `docs/QUICKSTART.md` - Fast setup (30 min)
- `docs/AGENT_PROMPT.md` - Complete agent personality & logic

**External Resources:**
- [ElevenLabs Conversational AI Docs](https://elevenlabs.io/docs/conversational-ai)
- [WooCommerce REST API Reference](https://woocommerce.github.io/woocommerce-rest-api-docs/)
- [Flask Documentation](https://flask.palletsprojects.com/)

---

## Repository Ready to Push

The repository is fully configured and ready to push to GitHub.

**To complete setup:**

1. **Go to [github.com/new](https://github.com/new)**
2. **Create repository:**
   - Name: `elevenlabs-woocommerce-voice-agent`
   - Visibility: Public or Private
   - Don't initialize with README (we already have one)
3. **Push code:**
   ```bash
   cd ~/elevenlabs-woocommerce-voice-agent
   git push -u origin main
   ```

**Your repository will be live at:**
`https://github.com/YOUR_USERNAME/elevenlabs-woocommerce-voice-agent`

---

🎉 **Project Complete!** Ready for deployment. See `docs/QUICKSTART.md` to get started.
