"""
Product Consultant
AI-powered material recommendations based on project descriptions.
"""

import logging

logger = logging.getLogger(__name__)


class ProductConsultant:
    """Analyzes customer projects and recommends appropriate materials"""

    # Product recommendation rules based on use cases
    RECOMMENDATIONS = {
        "driveway": {
            "products": ["#57 Gravel", "304 Limestone", "#411 Gravel"],
            "explanation": "For driveways, you'll want a material that compacts well and provides good drainage. I recommend:"
        },
        "drainage": {
            "products": ["#1/#2 Stone", "#57 Gravel", "#4 Stone"],
            "explanation": "For drainage projects, you need materials with excellent water flow. Consider:"
        },
        "decorative": {
            "products": ["Riprap", "#8 Gravel", "Pea Gravel"],
            "explanation": "For decorative landscaping, these materials look great:"
        },
        "garden": {
            "products": ["Garden Blend Soil", "Compost", "Topsoil"],
            "explanation": "For gardens and planting, you'll want nutrient-rich soil:"
        },
        "lawn": {
            "products": ["Topsoil", "Garden Blend Soil"],
            "explanation": "For lawn installation or repair, these work best:"
        },
        "erosion": {
            "products": ["Riprap", "#2 Stone", "#4 Stone"],
            "explanation": "For erosion control and stabilization, use:"
        },
        "parking": {
            "products": ["304 Limestone", "#411 Gravel", "#57 Gravel"],
            "explanation": "For parking areas, you need a strong compactable base:"
        },
        "path": {
            "products": ["#57 Gravel", "#8 Gravel", "#411 Gravel"],
            "explanation": "For walkways and paths, consider:"
        },
        "base": {
            "products": ["304 Limestone", "#411 Gravel", "#2 Stone"],
            "explanation": "For base layers and foundations:"
        },
        "mulch": {
            "products": ["Triple Chip Mulch", "Brown Mulch"],
            "explanation": "For landscaping and ground cover:"
        },
        "retaining_wall": {
            "products": ["#57 Gravel", "#1/#2 Stone"],
            "explanation": "For behind retaining walls (drainage):"
        },
        "septic": {
            "products": ["#57 Gravel", "#1/#2 Stone"],
            "explanation": "For septic system drainage fields:"
        }
    }

    def consult(self, project_description: str) -> dict:
        """
        Analyze project description and return material recommendations.

        Args:
            project_description: Customer's description of their project

        Returns:
            Dictionary with recommendations and explanation
        """
        desc = project_description.lower()
        logger.info(f"Consulting for project: {desc}")

        # Match keywords to project types
        matches = []

        for project_type, data in self.RECOMMENDATIONS.items():
            # Check if any keywords match
            keywords = self._get_keywords(project_type)
            if any(keyword in desc for keyword in keywords):
                matches.append((project_type, data))

        if matches:
            # Return the best match (first match for now)
            project_type, data = matches[0]
            logger.info(f"Matched project type: {project_type}")

            return {
                "success": True,
                "project_type": project_type,
                "recommended_products": data["products"],
                "explanation": data["explanation"],
                "search_terms": data["products"]
            }
        else:
            # No specific match - ask for clarification
            logger.info("No specific project match found")
            return {
                "success": True,
                "project_type": "general",
                "explanation": "I can help you find the right material! Are you working on a driveway, drainage system, garden, or something else?",
                "recommended_products": [],
                "search_terms": []
            }

    def _get_keywords(self, project_type: str) -> list:
        """Get search keywords for a project type"""
        keyword_map = {
            "driveway": ["driveway", "drive way", "parking pad"],
            "drainage": ["drainage", "drain", "french drain", "water"],
            "decorative": ["decorative", "landscape", "landscaping", "aesthetic"],
            "garden": ["garden", "planting", "flower bed", "vegetable"],
            "lawn": ["lawn", "grass", "turf", "yard"],
            "erosion": ["erosion", "slope", "hillside", "bank"],
            "parking": ["parking lot", "parking area"],
            "path": ["path", "walkway", "sidewalk", "trail"],
            "base": ["base", "foundation", "subbase", "underlayment"],
            "mulch": ["mulch", "ground cover", "beautify"],
            "retaining_wall": ["retaining wall", "wall", "behind"],
            "septic": ["septic", "septic system", "drainage field"]
        }
        return keyword_map.get(project_type, [project_type])


# Singleton instance
_product_consultant = None

def get_product_consultant() -> ProductConsultant:
    """Get or create ProductConsultant instance"""
    global _product_consultant
    if _product_consultant is None:
        _product_consultant = ProductConsultant()
    return _product_consultant
