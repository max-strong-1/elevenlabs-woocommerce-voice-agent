# ElevenLabs Voice Agent for WooCommerce - Gravel/Soil/Mulch Store

![Architecture](https://img.shields.io/badge/Architecture-Webhook%20%2B%20Client%20Tools-blue)
![WooCommerce](https://img.shields.io/badge/WooCommerce-REST%20API%20v3-purple)
![ElevenLabs](https://img.shields.io/badge/ElevenLabs-Conversational%20AI-green)

## 🎯 Mission

Enable customers to **order gravel, soil, and mulch by voice** on your WooCommerce website. The AI agent will:
- Ask for customer's zip code
- Filter products by delivery area
- Recommend materials based on project type
- Add items to cart
- Guide through checkout

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    CUSTOMER JOURNEY                         │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  WooCommerce/WordPress Site (milestonetrucks.com)          │
│  ┌───────────────────────────────────────────────┐          │
│  │  ElevenLabs Voice Widget (Footer)             │          │
│  │  - Floating microphone button                 │          │
│  │  - Voice/text interface                       │          │
│  └───────────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│           ElevenLabs Conversational AI Agent                │
│  - Understands: "I need gravel for my driveway"            │
│  - Asks: "What's your zip code?"                           │
│  - Calls tools to fetch products                           │
└─────────────────────────────────────────────────────────────┘
                              │
                ┌─────────────┴─────────────┐
                │                           │
                ▼                           ▼
    ┌───────────────────┐       ┌────────────────────┐
    │  WEBHOOK TOOLS    │       │   CLIENT TOOLS     │
    │  (Server-Side)    │       │   (Browser-Side)   │
    └───────────────────┘       └────────────────────┘
                │                           │
                ▼                           ▼
┌─────────────────────────────┐   ┌──────────────────┐
│  Python Flask Webhook       │   │  JavaScript      │
│  Server (This Repo)         │   │  Commands        │
│                             │   │                  │
│  Endpoints:                 │   │  - Navigate      │
│  • /webhook (POST)          │   │  - Add to cart   │
│  • /commands (GET)          │   │  - Fill forms    │
│                             │   │                  │
│  Integrates:                │   └──────────────────┘
│  • WooCommerce REST API     │
│  • Zip code validation      │
│  • Product filtering        │
│  • Order tracking           │
└─────────────────────────────┘
```

---

## 📋 Features

### Phase 1: Core Voice Commerce ✅
- [x] **Zip Code Validation** - Geo-gate products by delivery area
- [x] **Product Search** - Filter gravel/soil/mulch by location and type
- [x] **Smart Recommendations** - AI suggests materials based on project description
- [x] **Product Details** - Fetch pricing, minimums, specifications
- [x] **Add to Cart** - Voice-command product additions

### Phase 2: Enhanced Shopping 🚧
- [ ] **Order Tracking** - Check status of existing orders
- [ ] **Quote Generation** - Multi-load bulk orders
- [ ] **Delivery Scheduling** - Coordinate delivery dates

### Phase 3: Advanced Features 🔮
- [ ] **Account Integration** - Recognize returning customers
- [ ] **Payment Processing** - Voice-guided checkout
- [ ] **SMS Confirmations** - Order status via text

---

## 🛠️ Tech Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Webhook Server** | Python 3.9+ Flask | Handle ElevenLabs tool calls |
| **WooCommerce API** | REST API v3 | Product catalog & cart management |
| **Frontend** | JavaScript (Vanilla) | Widget embed & command polling |
| **Hosting** | Railway / Vercel / Render | Public webhook endpoint |
| **Voice AI** | ElevenLabs Conversational AI | Natural language processing |

---

## 📁 Project Structure

```
elevenlabs-woocommerce-voice-agent/
│
├── docs/
│   ├── IMPLEMENTATION_PLAN.md      # Step-by-step guide
│   ├── ARCHITECTURE.md              # Deep dive into system design
│   └── ELEVENLABS_SETUP.md          # ElevenLabs dashboard configuration
│
├── server/
│   ├── app.py                       # Flask webhook server
│   ├── woocommerce_client.py        # WooCommerce API wrapper
│   ├── zip_validator.py             # Zip code → region mapping
│   ├── product_consultant.py        # AI product recommendations
│   ├── command_queue.py             # Client command management
│   └── requirements.txt             # Python dependencies
│
├── elevenlabs-tools/
│   ├── webhook-tools/
│   │   ├── set_delivery_location.json
│   │   ├── search_products.json
│   │   ├── get_product_details.json
│   │   ├── consult_material.json
│   │   └── track_order.json
│   │
│   └── client-tools/
│       ├── add_to_cart.json
│       ├── navigate_to_checkout.json
│       └── prefill_checkout_form.json
│
├── frontend/
│   ├── widget-embed.html            # Footer widget code
│   ├── command-listener.js          # Polls for client commands
│   └── cart-manager.js              # WooCommerce cart integration
│
├── config/
│   ├── .env.example                 # Environment variables template
│   └── zip_regions.json             # Zip code → region mapping
│
├── tests/
│   ├── test_webhook.py
│   └── test_woocommerce.py
│
├── .gitignore
├── README.md                        # This file
└── LICENSE
```

---

## 🚀 How It Works (Step-by-Step)

### 1️⃣ **Customer Arrives on Website**
- Visits `milestonetrucks.com`
- Sees floating voice button in footer (via Elementor custom HTML)

### 2️⃣ **Customer Clicks Voice Button**
```
Customer: "I need gravel for my driveway in Wooster, Ohio"
```

### 3️⃣ **ElevenLabs Agent Processes Request**
- Agent hears "gravel" and "driveway" and "Wooster"
- Calls tool: `consult_material("driveway project")`

**Webhook Request:**
```json
{
  "tool_name": "consult_material",
  "project_description": "driveway"
}
```

**Server Response:**
```json
{
  "success": true,
  "result": "Recommended: '#57 Gravel' or '304 Limestone' for driveway base"
}
```

### 4️⃣ **Agent Asks for Zip Code**
```
Agent: "Great! To show you available products, what's your delivery zip code?"
Customer: "44691"
```

**Tool Call:** `set_delivery_location("44691")`

**Server Logic:**
```python
ZIP_REGION_MAP = {
    "44691": "region_wooster_oh",
    "44601": "region_alliance_oh",
    # ... 100+ zips
}

# Validates zip, sets session context
# Returns: "Products loaded for Wooster, OH area"
```

### 5️⃣ **Product Search**
```
Agent: "I found these driveway materials in your area:"
```

**Tool Call:** `search_products("57 gravel", "44691")`

**WooCommerce API Query:**
```python
params = {
    "search": "57 gravel",
    "tag": "region_wooster_oh",
    "status": "publish",
    "per_page": 5
}
wcapi.get("products", params=params)
```

**Response to Agent:**
```
• #57 Gravel | Driveway Stone - $33/ton (Min: 3 tons)
• 304 Limestone - $35/ton (Min: 5 tons)
```

### 6️⃣ **Add to Cart (Client Tool)**
```
Customer: "Add 5 tons of the #57 gravel to my cart"
```

**Server queues command:**
```python
command_queue.add({
    "call_id": "abc123",
    "type": "add_to_cart",
    "product_id": 43377,
    "quantity": 5
})
```

**Frontend polls `/commands?call_id=abc123`:**
```javascript
// Receives command
fetch('/wp-json/wc/store/cart/add-item', {
    method: 'POST',
    body: JSON.stringify({
        id: 43377,
        quantity: 5
    })
})
```

**Cart UI updates automatically**

### 7️⃣ **Checkout Guidance**
```
Agent: "Your cart is ready! Should I take you to checkout?"
Customer: "Yes"
```

**Client Tool:** `navigate_to_checkout()`
- Browser navigates to `/checkout`
- Agent can optionally prefill name/email if collected

---

## 🔧 Implementation Steps

See [IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) for detailed guide.

**Quick Start:**
1. Clone this repo
2. Set up WooCommerce API credentials
3. Deploy webhook server to Railway/Vercel
4. Configure ElevenLabs tools (upload JSONs)
5. Embed widget in WordPress footer
6. Test end-to-end flow

---

## 🌍 Environment Variables

```bash
# WooCommerce
WC_STORE_URL=https://milestonetrucks.com
WC_CONSUMER_KEY=ck_xxxxxxxxxxxxx
WC_CONSUMER_SECRET=cs_xxxxxxxxxxxxx

# ElevenLabs
ELEVENLABS_API_KEY=sk_xxxxxxxxxxxxx  # Optional for validation

# Server
FLASK_ENV=production
PORT=5000
ALLOWED_ORIGINS=https://milestonetrucks.com
```

---

## 📊 Product Data Structure

Your WooCommerce products use this schema:

| Field | Example | Purpose |
|-------|---------|---------|
| **Name** | "#57 Gravel \| STONE DELIVERY \| Wooster, Ohio" | Product title |
| **SKU** | `NLW-5-1` | Unique identifier |
| **Price** | `$33` | Per ton/yard pricing |
| **Categories** | `Gravel, Gravel & Stone Wooster, Ohio` | Product type |
| **Attribute 5** | `Location` | Zip codes served |
| **Tags** | `region_wooster_oh` | Filterable region marker |
| **Min Quantity** | `3 Tons` | Minimum order |

---

## 🔐 Security Considerations

- ✅ **API Key Protection** - Never expose WooCommerce keys in frontend
- ✅ **CORS Restrictions** - Only allow your domain
- ✅ **Rate Limiting** - Prevent webhook abuse
- ✅ **Input Validation** - Sanitize all zip codes and search queries
- ✅ **HTTPS Only** - All traffic encrypted

---

## 🧪 Testing

```bash
# Test webhook endpoint
curl -X POST https://your-server.com/webhook \
  -H "Content-Type: application/json" \
  -d '{"tool_name": "search_products", "keyword": "gravel", "zip_code": "44691"}'

# Test WooCommerce connection
python server/test_woocommerce.py
```

---

## 📞 Support & Troubleshooting

**Common Issues:**

| Issue | Solution |
|-------|----------|
| "Products not found" | Check zip code is in `ZIP_REGION_MAP` |
| "Cart not updating" | Verify frontend is polling `/commands` |
| "Tool timeout" | Increase ElevenLabs tool timeout to 20s |
| "CORS error" | Add your domain to `ALLOWED_ORIGINS` |

---

## 📄 License

MIT License - See [LICENSE](LICENSE) file

---

## 🙏 Credits

Built with:
- [ElevenLabs Conversational AI](https://elevenlabs.io/)
- [WooCommerce REST API](https://woocommerce.github.io/woocommerce-rest-api-docs/)
- [Flask](https://flask.palletsprojects.com/)

---

## 📝 Next Steps

1. ✅ Read [IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md)
2. ✅ Configure WooCommerce API credentials
3. ✅ Deploy webhook server
4. ✅ Set up ElevenLabs agent
5. ✅ Test with real customer flow

**Ready to start?** See the implementation plan! 🚀
