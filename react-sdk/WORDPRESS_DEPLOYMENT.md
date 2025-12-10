# WordPress Deployment Guide - React SDK Version

## 🎉 **Zero Backend Required!**

This version runs **100% in the browser** - no Flask server, no Railway, no webhooks. Just JavaScript!

---

## ⚡ Quick Start (5 Minutes)

### Step 1: Upload the Script

1. Download `standalone.js` from this repo
2. Upload to: `/wp-content/themes/your-theme/js/milestone-voice-agent.js`

   **Via FTP:**
   - Connect to your site
   - Navigate to `/wp-content/themes/your-active-theme/js/`
   - Upload the file

   **Via WordPress Admin:**
   - Go to Appearance → Theme File Editor
   - Create new file in `js` folder
   - Paste the code

### Step 2: Add to Footer (Elementor)

1. Go to Elementor → Theme Builder → Footer
2. Add "HTML" widget
3. Paste this code:

```html
<!-- Milestone Voice Agent -->
<script src="/wp-content/themes/your-theme/js/milestone-voice-agent.js"></script>
<script>
  // Initialize when page loads
  document.addEventListener('DOMContentLoaded', function() {
    MilestoneVoiceAgent.init({
      agentId: 'YOUR_ELEVENLABS_AGENT_ID'  // ← CHANGE THIS
    });
  });
</script>
```

4. **Update `agentId`** with your actual ElevenLabs agent ID
5. Save and publish

### Step 3: Configure ElevenLabs Agent

1. Go to [elevenlabs.io](https://elevenlabs.io) → Conversational AI
2. Create/edit your agent
3. Add these **client tools** (NOT webhook tools!):

#### Tool: set_delivery_location
```json
{
  "type": "client",
  "name": "set_delivery_location",
  "description": "Validates customer zip code",
  "parameters": [
    {
      "name": "zip_code",
      "type": "string",
      "required": true
    }
  ]
}
```

#### Tool: search_products
```json
{
  "type": "client",
  "name": "search_products",
  "description": "Searches for products",
  "parameters": [
    {
      "name": "keyword",
      "type": "string",
      "required": true
    }
  ]
}
```

#### Tool: add_to_cart
```json
{
  "type": "client",
  "name": "add_to_cart",
  "description": "Adds product to cart",
  "parameters": [
    {
      "name": "product_id",
      "type": "number",
      "required": true
    },
    {
      "name": "quantity",
      "type": "number",
      "required": true
    }
  ]
}
```

4. Add system prompt from `docs/AGENT_PROMPT.md`
5. Test in playground

### Step 4: Test It!

1. Visit your website
2. Voice widget should appear in bottom-right
3. Click and say: **"I need gravel for my driveway in Wooster, 44691"**
4. Agent should:
   - ✅ Validate zip code
   - ✅ Show products
   - ✅ Add to cart when confirmed
   - ✅ Navigate to checkout

**Done!** 🎉

---

## 🛠️ Alternative: WordPress Functions.php

Instead of Elementor, you can add to `functions.php`:

```php
<?php
// Add Milestone Voice Agent to footer
add_action('wp_footer', function() {
    if (is_front_page() || is_shop() || is_product()) {
        ?>
        <script src="<?php echo get_template_directory_uri(); ?>/js/milestone-voice-agent.js"></script>
        <script>
          document.addEventListener('DOMContentLoaded', function() {
            MilestoneVoiceAgent.init({
              agentId: '<?php echo get_option('elevenlabs_agent_id', 'YOUR_AGENT_ID'); ?>'
            });
          });
        </script>
        <?php
    }
});
?>
```

---

## 🎨 Customization

### Change Widget Appearance

Edit the `MilestoneVoiceAgent.init()` call:

```javascript
MilestoneVoiceAgent.init({
  agentId: 'your-agent-id',

  // Widget customization
  widget: {
    position: 'bottom-right',  // or 'bottom-left'
    primaryColor: '#1A5276',   // Your brand color
    accentColor: '#4CAF50',
  },

  // Callbacks
  onReady: function() {
    console.log('Voice agent ready!');
  },

  onError: function(error) {
    console.error('Voice error:', error);
  }
});
```

### Add More Zip Codes

Edit `standalone.js` and add to the `ZIP_REGIONS` object:

```javascript
const ZIP_REGIONS = {
  '44691': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
  '44601': { tag: 'region_alliance_oh', name: 'Alliance, Ohio Area' },
  '90210': { tag: 'region_beverly_hills', name: 'Beverly Hills' }, // ← Add new zips
  // ...
};
```

### Add More Product Recommendations

Edit the `PRODUCT_RECOMMENDATIONS` object:

```javascript
const PRODUCT_RECOMMENDATIONS = {
  driveway: {
    products: ['#57 Gravel', '304 Limestone'],
    explanation: 'For driveways, I recommend:',
  },
  retaining_wall: {  // ← Add new project type
    products: ['#1/#2 Stone', 'Riprap'],
    explanation: 'For retaining walls, use:',
  },
};
```

---

## 📊 How It Works

```
Customer: "I need gravel in Wooster, 44691"
         ↓
ElevenLabs Widget (detects speech)
         ↓
Agent calls: set_delivery_location({ zip_code: "44691" })
         ↓
JavaScript validates zip (runs in browser!)
         ↓
Returns: "Products loaded for Wooster, Ohio Area"
         ↓
Agent calls: search_products({ keyword: "gravel" })
         ↓
JavaScript fetches from WooCommerce Store API
         ↓
Returns: "• #57 Gravel at $33/ton..."
         ↓
Customer: "Add 10 tons to cart"
         ↓
Agent calls: add_to_cart({ product_id: 43377, quantity: 10 })
         ↓
JavaScript adds to WooCommerce cart
         ↓
Cart updates! ✅
```

**Everything happens in the browser - no server needed!**

---

## 🔧 Troubleshooting

| Issue | Solution |
|-------|----------|
| Widget doesn't appear | Check browser console for errors, verify agentId is correct |
| "Products not found" | Ensure products have correct region tags |
| Cart not updating | Check WooCommerce REST API is enabled |
| Zip code invalid | Add zip to `ZIP_REGIONS` in `standalone.js` |

**Check browser console:**
- Right-click → Inspect → Console tab
- Look for `[Milestone]` or `[ElevenLabs]` logs

---

## 🚀 Performance Tips

1. **Minify the JavaScript** - Use a tool like UglifyJS to reduce file size
2. **Cache** - Add versioning to script URL: `milestone-voice-agent.js?v=1.0`
3. **Conditional loading** - Only load on pages where needed (homepage, shop, products)
4. **Lazy load** - Load the script after page content is ready

---

## 🔐 Security

- ✅ **No API keys exposed** - Uses WooCommerce Store API (public)
- ✅ **No backend** - All code runs in browser
- ✅ **CORS safe** - Same-origin requests only
- ✅ **Input validation** - Zip codes sanitized before use

---

## 📝 Testing Checklist

- [ ] Voice widget appears on homepage
- [ ] Can start conversation by clicking widget
- [ ] Zip code validation works (test valid and invalid)
- [ ] Product search returns results
- [ ] Add to cart functionality works
- [ ] Cart count updates in header
- [ ] Navigate to checkout works
- [ ] Mobile responsive
- [ ] Works in Chrome, Safari, Firefox

---

## 🎓 Next Steps

1. **Customize branding** - Match colors to your site
2. **Add more zips** - Expand service area
3. **Train agent** - Improve responses in ElevenLabs dashboard
4. **Monitor usage** - Check ElevenLabs analytics
5. **Collect feedback** - Ask customers how it's working

---

## 💡 Pro Tips

- **Test incognito** - Avoid caching issues
- **Record calls** - Enable in ElevenLabs for training
- **A/B test** - Try different agent personalities
- **Analytics** - Track conversions from voice vs traditional

---

**Need Help?** Check the main README.md or open an issue on GitHub!
