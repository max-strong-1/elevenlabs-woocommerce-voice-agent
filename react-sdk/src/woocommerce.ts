/**
 * WooCommerce Store API Integration
 * Client-side wrapper for WooCommerce REST API
 */

import { config } from './config';

export interface Product {
  id: number;
  name: string;
  price: string;
  regular_price: string;
  short_description: string;
  sku: string;
  stock_status: string;
  attributes: Array<{
    name: string;
    options: string[];
  }>;
  tags: Array<{
    id: number;
    name: string;
    slug: string;
  }>;
}

export interface CartItem {
  key: string;
  id: number;
  quantity: number;
  name: string;
  totals: {
    line_total: string;
    line_subtotal: string;
  };
}

export interface Cart {
  items: CartItem[];
  items_count: number;
  totals: {
    total_price: string;
    total_items: string;
  };
}

/**
 * Search for products in WooCommerce
 */
export async function searchProducts(
  keyword: string,
  regionTag?: string
): Promise<Product[]> {
  const params = new URLSearchParams({
    search: keyword,
    per_page: '5',
  });

  if (regionTag) {
    params.append('tag', regionTag);
  }

  const url = `${config.woocommerce.endpoints.products}?${params}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.error('Product search failed:', response.status);
      return [];
    }

    const products: Product[] = await response.json();
    return products;
  } catch (error) {
    console.error('Error searching products:', error);
    return [];
  }
}

/**
 * Get detailed product information
 */
export async function getProduct(productId: number): Promise<Product | null> {
  const url = `${config.woocommerce.endpoints.products}/${productId}`;

  try {
    const response = await fetch(url);
    if (!response.ok) return null;

    const product: Product = await response.json();
    return product;
  } catch (error) {
    console.error('Error fetching product:', error);
    return null;
  }
}

/**
 * Add item to WooCommerce cart
 */
export async function addToCart(
  productId: number,
  quantity: number = 1
): Promise<{ success: boolean; message: string }> {
  try {
    const response = await fetch(config.woocommerce.endpoints.cartAddItem, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: productId,
        quantity: quantity,
      }),
    });

    if (!response.ok) {
      return {
        success: false,
        message: 'Failed to add item to cart',
      };
    }

    // Update cart count in UI
    await updateCartCount();

    return {
      success: true,
      message: `Added ${quantity} ${quantity > 1 ? 'items' : 'item'} to cart`,
    };
  } catch (error) {
    console.error('Error adding to cart:', error);
    return {
      success: false,
      message: 'Error adding to cart',
    };
  }
}

/**
 * Get current cart
 */
export async function getCart(): Promise<Cart | null> {
  try {
    const response = await fetch(config.woocommerce.endpoints.cart);
    if (!response.ok) return null;

    const cart: Cart = await response.json();
    return cart;
  } catch (error) {
    console.error('Error fetching cart:', error);
    return null;
  }
}

/**
 * Update cart count badge in header
 */
export async function updateCartCount(): Promise<void> {
  const cart = await getCart();
  if (!cart) return;

  // Update cart count elements (adjust selectors for your theme)
  const cartCountElements = document.querySelectorAll(
    '.cart-count, .cart-contents-count, .woocommerce-cart-count'
  );

  cartCountElements.forEach((el) => {
    el.textContent = cart.items_count.toString();
  });

  // Trigger WooCommerce cart update event
  document.body.dispatchEvent(
    new CustomEvent('wc_fragment_refresh', {
      bubbles: true,
    })
  );
}

/**
 * Format product for voice output
 */
export function formatProductForVoice(product: Product): string {
  const minimum = extractMinimum(product);
  const unit = extractUnit(product);

  return `${product.name.split('|')[0].trim()} at $${product.price} ${unit} with a minimum of ${minimum}`;
}

/**
 * Extract minimum order quantity from product
 */
function extractMinimum(product: Product): string {
  const minAttr = product.attributes.find(
    (attr) => attr.name.toLowerCase() === 'minimum'
  );

  if (minAttr && minAttr.options.length > 0) {
    return minAttr.options[0];
  }

  return '1 Ton';
}

/**
 * Extract unit of measure from product
 */
function extractUnit(product: Product): string {
  // Check short description for unit indicators
  const desc = product.short_description.toLowerCase();

  if (desc.includes('sold by volume') || desc.includes('per yard')) {
    return 'per yard';
  } else if (desc.includes('sold by weight') || desc.includes('per ton')) {
    return 'per ton';
  }

  return 'per ton'; // Default
}

/**
 * Clean HTML from descriptions for voice output
 */
export function cleanDescription(html: string): string {
  // Remove HTML tags
  let clean = html.replace(/<[^>]+>/g, '');

  // Remove extra whitespace
  clean = clean.replace(/\s+/g, ' ').trim();

  // Truncate for voice (max ~200 chars)
  if (clean.length > 200) {
    clean = clean.substring(0, 197) + '...';
  }

  return clean;
}
