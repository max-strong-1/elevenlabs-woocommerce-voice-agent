"""
Zip Code Validator
Maps customer zip codes to delivery regions.
"""

import json
import os
from typing import Optional, Tuple
import logging

logger = logging.getLogger(__name__)


class ZipValidator:
    """Validates zip codes and returns associated region tags"""

    def __init__(self, config_path: str = None):
        if config_path is None:
            config_path = os.path.join(
                os.path.dirname(__file__),
                '../config/zip_regions.json'
            )

        with open(config_path, 'r') as f:
            data = json.load(f)
            self.zip_regions = data['zip_regions']
            self.region_names = data['region_names']

        logger.info(f"Loaded {len(self.zip_regions)} serviceable zip codes")

    def validate_zip(self, zip_code: str) -> Tuple[bool, Optional[str], Optional[str]]:
        """
        Validate a zip code and return region information.

        Args:
            zip_code: 5-digit zip code string

        Returns:
            Tuple of (is_valid, region_tag, region_name)
            Example: (True, "region_wooster_oh", "Wooster, Ohio Area")
        """
        # Clean input
        clean_zip = str(zip_code).strip()[:5]

        # Validate format
        if not clean_zip.isdigit() or len(clean_zip) != 5:
            logger.warning(f"Invalid zip code format: {zip_code}")
            return (False, None, None)

        # Check if we service this area
        region_tag = self.zip_regions.get(clean_zip)

        if region_tag:
            region_name = self.region_names.get(region_tag, "Ohio")
            logger.info(f"Zip {clean_zip} -> {region_name}")
            return (True, region_tag, region_name)
        else:
            logger.info(f"Zip {clean_zip} not in service area")
            return (False, None, None)

    def get_all_zips_for_region(self, region_tag: str) -> list:
        """Get all zip codes for a specific region"""
        return [
            zip_code for zip_code, tag in self.zip_regions.items()
            if tag == region_tag
        ]

    def get_all_regions(self) -> dict:
        """Get all available regions"""
        return self.region_names


# Singleton instance
_zip_validator = None

def get_zip_validator() -> ZipValidator:
    """Get or create ZipValidator instance"""
    global _zip_validator
    if _zip_validator is None:
        _zip_validator = ZipValidator()
    return _zip_validator
