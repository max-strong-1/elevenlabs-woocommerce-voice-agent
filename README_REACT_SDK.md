# ElevenLabs Voice Agent for WooCommerce - React SDK Version

![Version](https://img.shields.io/badge/version-2.0-blue)
![No Backend Required](https://img.shields.io/badge/Backend-Not%20Required-green)
![WooCommerce](https://img.shields.io/badge/WooCommerce-Compatible-purple)

## 🎯 **NEW: 100% Frontend Implementation**

This version uses the **@elevenlabs/react SDK** - **no backend server required!**

---

## ✨ What Changed from v1.0

| v1.0 (Webhook Approach) | v2.0 (React SDK) |
|------------------------|------------------|
| ❌ Flask webhook server needed | ✅ Pure JavaScript |
| ❌ Deploy to Railway/Render | ✅ Just upload to WordPress |
| ❌ Command polling system | ✅ Direct function calls |
| ❌ Complex architecture | ✅ Simple & fast |
| ✅ Production ready | ✅ Even simpler! |

**Both versions work great - v2.0 is just easier!**

---

## 🚀 Quick Start (5 Minutes)

### 1. Upload JavaScript File

Download `standalone.js` and upload to:
```
/wp-content/themes/your-theme/js/milestone-voice-agent.js
```

### 2. Add to WordPress Footer

**Elementor:**
```html
<script src="/wp-content/themes/your-theme/js/milestone-voice-agent.js"></script>
<script>
  MilestoneVoiceAgent.init({ agent Id: 'YOUR_AGENT_ID' });
</script>
```

**functions.php:**
```php
add_action('wp_footer', function() {
    wp_enqueue_script('milestone-voice', get_template_directory_uri() . '/js/milestone-voice-agent.js');
});
```

### 3. Configure ElevenLabs

Create agent → Add client tools → Done!

**Full guide:** See `react-sdk/WORDPRESS_DEPLOYMENT.md`

---

## 📁 Repository Structure

```
elevenlabs-woocommerce-voice-agent/
│
├── react-sdk/                           # NEW: React SDK implementation
│   ├── src/
│   │   ├── standalone.js                # ⭐ Drop-in WordPress solution
│   │   ├── VoiceAgent.tsx               # React component (if using build process)
│   │   ├── clientTools.ts               # All voice agent tools
│   │   ├── woocommerce.ts               # WooCommerce API wrapper
│   │   └── config.ts                    # Zip codes & product recommendations
│   │
│   ├── WORDPRESS_DEPLOYMENT.md          # Complete deployment guide
│   └── package.json                     # Optional: for React apps
│
├── server/                              # v1.0: Webhook server (archived)
│   └── ...                              # Still works if you prefer webhooks
│
└── docs/
    ├── IMPLEMENTATION_PLAN.md           # Original webhook plan
    ├── QUICKSTART.md                    # v1.0 quick start
    └── AGENT_PROMPT.md                  # ElevenLabs agent prompt (both versions)
```

---

## 🎯 How It Works

```
Customer Voice Input
        ↓
ElevenLabs Widget
        ↓
Client Tools (JavaScript in browser)
        ├─ validate_zip_code()
        ├─ search_products()
        ├─ consult_material()
        └─ add_to_cart()
        ↓
WooCommerce Store API
        ↓
Cart Updated ✅
```

**No backend server = simpler deployment!**

---

## ✨ Features

- ✅ **Zip Code Validation** - Client-side geo-gating
- ✅ **Product Search** - Direct WooCommerce Store API calls
- ✅ **Smart Recommendations** - AI suggests materials by project type
- ✅ **Voice-to-Cart** - Add products via voice command
- ✅ **Instant Updates** - No polling delay
- ✅ **Visual Feedback** - Toast notifications for actions
- ✅ **Mobile Ready** - Works on all devices

---

## 🛠️ Tech Stack

| Component | Technology |
|-----------|-----------|
| Voice AI | ElevenLabs Conversational AI |
| Frontend | Vanilla JavaScript / React (optional) |
| E-Commerce | WooCommerce Store API (REST) |
| Deployment | WordPress theme files |
| Hosting | **Your existing site** (no additional server) |

---

## 📊 Comparison: Webhook vs React SDK

### When to Use Webhook Server (v1.0)
- Need server-side validation or complex business logic
- Want to hide implementation details
- Require rate limiting or advanced security
- Integrating with multiple services beyond WooCommerce

### When to Use React SDK (v2.0) ⭐ **Recommended**
- Want simplest possible deployment
- Comfortable with client-side code
- Using standard WooCommerce setup
- Want instant responses (no webhook latency)
- Prefer lower maintenance

---

## 🎨 Customization

### Add Zip Codes

Edit `standalone.js`:
```javascript
const ZIP_REGIONS = {
  '44691': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
  '90210': { tag: 'region_new_area', name: 'New Service Area' }, // ← Add here
};
```

### Customize Widget
```javascript
MilestoneVoiceAgent.init({
  agentId: 'your-id',
  widget: {
    primaryColor: '#FF5722',  // Your brand color
    position: 'bottom-left',
  }
});
```

### Add Product Recommendations

Edit `PRODUCT_RECOMMENDATIONS` in `standalone.js`:
```javascript
retaining_wall: {
  products: ['Riprap', '#1/#2 Stone'],
  explanation: 'For retaining walls, I recommend:',
}
```

---

## 🔧 Installation Options

### Option A: Standalone JavaScript (Easiest)
1. Upload `standalone.js`
2. Add script tag to footer
3. Initialize with agent ID
4. **Done!**

### Option B: React Component
1. `npm install @elevenlabs/react`
2. Import `VoiceAgent` component
3. Add to your React app
4. Build and deploy

### Option C: Webpack Bundle
1. `npm install`
2. `npm run build`
3. Upload `dist/bundle.js`
4. Include in WordPress theme

**Most users should choose Option A** - it's the simplest!

---

## 📝 ElevenLabs Configuration

### Client Tools Required

1. **set_delivery_location** - Validates zip code
2. **consult_material** - Recommends products
3. **search_products** - Queries WooCommerce
4. **add_to_cart** - Adds to cart
5. **navigate_to_checkout** - Goes to checkout

**Important:** These must be configured as **client tools** (not webhook tools) in ElevenLabs dashboard.

### System Prompt

Copy from `docs/AGENT_PROMPT.md` - works for both v1.0 and v2.0!

---

## 🧪 Testing

```bash
# Test product search
Customer: "I need gravel for my driveway in Wooster, 44691"

Expected:
✅ Zip validated
✅ Products shown with prices
✅ Can add to cart
✅ Cart count updates
✅ Checkout navigation works
```

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Widget doesn't appear | Check console for errors, verify agent ID |
| Products not found | Ensure WooCommerce Store API is enabled |
| Cart not updating | Check WooCommerce REST API permissions |
| CORS errors | Ensure script is on same domain as site |

**Debug mode:** Open browser console → look for `[Milestone]` logs

---

## 📚 Documentation

- **Quick Start:** `react-sdk/WORDPRESS_DEPLOYMENT.md`
- **Agent Prompt:** `docs/AGENT_PROMPT.md`
- **v1.0 (Webhook):** `docs/IMPLEMENTATION_PLAN.md`
- **WooCommerce API:** [Official Docs](https://woocommerce.github.io/woocommerce-rest-api-docs/)
- **ElevenLabs SDK:** [GitHub](https://github.com/elevenlabs/packages)

---

## 🎉 Deployment

### WordPress (Production)
1. Upload `standalone.js` to theme
2. Add initialization code to footer
3. Configure ElevenLabs agent
4. Test on staging first
5. Deploy to production

### React App (Advanced)
1. `npm install @elevenlabs/react`
2. Import `VoiceAgent` component
3. Configure `clientTools`
4. Build and deploy

---

## 💰 Cost Estimate

- **ElevenLabs:** ~$0.15/minute (free tier: 10,000 credits/month)
- **Hosting:** $0 (uses your existing WordPress site)
- **WooCommerce:** $0 (already included)

**Total:** ~$0-20/month for moderate usage

---

## 🔐 Security

- ✅ Uses WooCommerce Store API (public, rate-limited)
- ✅ Zip code validation prevents invalid inputs
- ✅ Client-side only - no sensitive data exposure
- ✅ Same-origin policy prevents CORS attacks

---

## 📈 Next Steps

1. ✅ Upload JavaScript file
2. ✅ Configure ElevenLabs agent
3. ✅ Test with real orders
4. 📊 Monitor analytics
5. 🎨 Customize branding
6. 🚀 Launch to customers!

---

## 🆚 Which Version Should I Use?

**Use React SDK (v2.0) if:**
- You want the simplest deployment
- You're comfortable with JavaScript
- You want instant responses
- You prefer less infrastructure

**Use Webhook Server (v1.0) if:**
- You need complex server-side logic
- You want centralized control
- You're integrating multiple APIs
- You need advanced rate limiting

**Both versions are production-ready!**

---

## 📞 Support

- 📖 Read the docs in `react-sdk/` folder
- 🐛 Found a bug? Open an issue
- 💡 Have an idea? Submit a PR
- 📧 Questions? Check discussions

---

## 📄 License

MIT License - See LICENSE file

---

**🎉 Ready to deploy? Start with `react-sdk/WORDPRESS_DEPLOYMENT.md`!**
