"""
WooCommerce REST API Client
Handles all interactions with the WooCommerce store.
"""

from woocommerce import API
import os
from typing import List, Dict, Optional
import logging

logger = logging.getLogger(__name__)


class WooCommerceClient:
    """Wrapper for WooCommerce REST API v3"""

    def __init__(self):
        self.wcapi = API(
            url=os.getenv('WC_STORE_URL'),
            consumer_key=os.getenv('WC_CONSUMER_KEY'),
            consumer_secret=os.getenv('WC_CONSUMER_SECRET'),
            version="wc/v3",
            timeout=30
        )

    def search_products(
        self,
        search: str = "",
        tag: str = "",
        per_page: int = 5,
        category: str = ""
    ) -> List[Dict]:
        """
        Search for products with optional filters.

        Args:
            search: Keyword to search in product names/descriptions
            tag: Tag slug to filter by (e.g., "region_wooster_oh")
            per_page: Max number of results
            category: Category slug to filter by

        Returns:
            List of product dictionaries
        """
        params = {
            "status": "publish",
            "per_page": per_page
        }

        if search:
            params["search"] = search

        if tag:
            params["tag"] = tag

        if category:
            params["category"] = category

        try:
            logger.info(f"Searching products: {params}")
            response = self.wcapi.get("products", params=params)

            if response.status_code == 200:
                products = response.json()
                logger.info(f"Found {len(products)} products")
                return self._format_products(products)
            else:
                logger.error(f"WooCommerce API error: {response.status_code}")
                return []

        except Exception as e:
            logger.error(f"Error searching products: {str(e)}")
            return []

    def get_product(self, product_id: int) -> Optional[Dict]:
        """
        Get detailed information about a specific product.

        Args:
            product_id: WooCommerce product ID

        Returns:
            Product dictionary or None if not found
        """
        try:
            response = self.wcapi.get(f"products/{product_id}")

            if response.status_code == 200:
                product = response.json()
                return self._format_product_details(product)
            else:
                logger.error(f"Product {product_id} not found")
                return None

        except Exception as e:
            logger.error(f"Error fetching product {product_id}: {str(e)}")
            return None

    def _format_products(self, products: List[Dict]) -> List[Dict]:
        """Format product data for voice agent consumption"""
        formatted = []

        for p in products:
            # Extract minimum quantity from attributes
            minimum = self._extract_minimum(p)

            # Get unit of measure
            unit = self._extract_unit(p)

            formatted.append({
                "id": p.get("id"),
                "name": p.get("name", "").split("|")[0].strip(),  # Remove location suffix
                "price": p.get("price", "Call for Price"),
                "regular_price": p.get("regular_price", ""),
                "minimum": minimum,
                "unit": unit,
                "sku": p.get("sku", ""),
                "in_stock": p.get("stock_status") == "instock",
                "description": self._clean_description(p.get("short_description", ""))
            })

        return formatted

    def _format_product_details(self, product: Dict) -> Dict:
        """Format detailed product information"""
        # Extract attributes as a dictionary
        attributes = {}
        for attr in product.get("attributes", []):
            name = attr.get("name", "")
            values = attr.get("options", [])
            if values:
                attributes[name] = ", ".join(values)

        return {
            "id": product.get("id"),
            "name": product.get("name", "").split("|")[0].strip(),
            "price": product.get("price", "Call for Price"),
            "regular_price": product.get("regular_price", ""),
            "description": self._clean_description(product.get("description", "")),
            "short_description": self._clean_description(product.get("short_description", "")),
            "sku": product.get("sku", ""),
            "in_stock": product.get("stock_status") == "instock",
            "stock_quantity": product.get("stock_quantity"),
            "attributes": attributes,
            "categories": [cat.get("name") for cat in product.get("categories", [])],
            "tags": [tag.get("name") for tag in product.get("tags", [])],
            "images": [img.get("src") for img in product.get("images", [])]
        }

    def _extract_minimum(self, product: Dict) -> str:
        """Extract minimum order quantity from product attributes"""
        for attr in product.get("attributes", []):
            if attr.get("name", "").lower() == "minimum":
                options = attr.get("options", [])
                if options:
                    return options[0]

        # Fallback to meta data if attributes don't have it
        meta_data = product.get("meta_data", [])
        for meta in meta_data:
            if meta.get("key") == "_wcmt_min_quantity":
                return f"{meta.get('value')} Tons"

        return "1 Ton"

    def _extract_unit(self, product: Dict) -> str:
        """Extract unit of measure (Ton, Yard, etc.)"""
        # Check if product is sold by weight or volume
        meta_data = product.get("meta_data", [])
        for meta in meta_data:
            if meta.get("key") == "_unit_of_measure":
                return meta.get("value", "Per Ton")

        # Check product description for unit indicators
        desc = product.get("short_description", "").lower()
        if "sold by volume" in desc or "per yard" in desc:
            return "Per Yard"
        elif "sold by weight" in desc or "per ton" in desc:
            return "Per Ton"

        return "Per Ton"  # Default

    def _clean_description(self, html_description: str) -> str:
        """Remove HTML tags from description for voice output"""
        import re

        # Remove HTML tags
        clean = re.sub(r'<[^>]+>', '', html_description)

        # Remove extra whitespace
        clean = re.sub(r'\s+', ' ', clean).strip()

        # Truncate for voice (max ~200 chars)
        if len(clean) > 200:
            clean = clean[:197] + "..."

        return clean


# Singleton instance
_wc_client = None

def get_woocommerce_client() -> WooCommerceClient:
    """Get or create WooCommerce client instance"""
    global _wc_client
    if _wc_client is None:
        _wc_client = WooCommerceClient()
    return _wc_client
