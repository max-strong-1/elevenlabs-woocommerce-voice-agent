/**
 * Configuration for ElevenLabs Voice Agent
 */

export const config = {
  // ElevenLabs Configuration
  elevenlabs: {
    agentId: process.env.ELEVENLABS_AGENT_ID || 'YOUR_AGENT_ID_HERE',
  },

  // WooCommerce Store API endpoints
  woocommerce: {
    storeUrl: window.location.origin,
    endpoints: {
      products: '/wp-json/wc/store/v1/products',
      cart: '/wp-json/wc/store/v1/cart',
      cartAddItem: '/wp-json/wc/store/v1/cart/add-item',
      cartUpdateItem: '/wp-json/wc/store/v1/cart/items',
    },
  },

  // Widget appearance
  widget: {
    position: 'bottom-right' as const,
    primaryColor: '#1A5276',
    accentColor: '#4CAF50',
  },
};

// Zip code to region mapping
export const ZIP_REGIONS: Record<string, { tag: string; name: string }> = {
  // Wooster Area
  '44691': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
  '44273': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
  '44287': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
  '44611': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
  '44627': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
  '44636': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
  '44638': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
  '44667': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
  '44676': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
  '44677': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
  '44805': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
  '44838': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
  '44840': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
  '44842': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
  '44864': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
  '44866': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },
  '43014': { tag: 'region_wooster_oh', name: 'Wooster, Ohio Area' },

  // Alliance Area
  '44601': { tag: 'region_alliance_oh', name: 'Alliance, Ohio Area' },
  '44657': { tag: 'region_alliance_oh', name: 'Alliance, Ohio Area' },

  // Toledo Area
  '43412': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43434': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43445': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43504': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43528': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43537': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43542': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43547': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43558': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43560': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43566': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43571': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43601': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43603': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43604': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43605': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43606': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43607': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43608': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43609': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43610': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43611': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43612': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43613': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43614': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43615': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43616': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43617': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43620': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '43623': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '42623': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '44267': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
  '48144': { tag: 'region_toledo_oh', name: 'Toledo, Ohio Area' },
};

// Product recommendation rules
export const PRODUCT_RECOMMENDATIONS: Record<
  string,
  { products: string[]; explanation: string }
> = {
  driveway: {
    products: ['#57 Gravel', '304 Limestone', '#411 Gravel'],
    explanation:
      'For driveways, you need materials that compact well and provide good drainage. I recommend:',
  },
  drainage: {
    products: ['#1/#2 Stone', '#57 Gravel', '#4 Stone'],
    explanation:
      'For drainage projects, you need materials with excellent water flow. Consider:',
  },
  decorative: {
    products: ['Riprap', '#8 Gravel', 'Pea Gravel'],
    explanation: 'For decorative landscaping, these materials look great:',
  },
  garden: {
    products: ['Garden Blend Soil', 'Compost', 'Topsoil'],
    explanation: "For gardens and planting, you'll want nutrient-rich soil:",
  },
  lawn: {
    products: ['Topsoil', 'Garden Blend Soil'],
    explanation: 'For lawn installation or repair, these work best:',
  },
  mulch: {
    products: ['Triple Chip Mulch', 'Brown Mulch'],
    explanation: 'For landscaping and ground cover:',
  },
};
