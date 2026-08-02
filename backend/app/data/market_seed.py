"""Seed market listings and phone catalog for PhoneIQ AI."""

from __future__ import annotations

import hashlib
from datetime import UTC, datetime, timedelta
from typing import Any

PHONES: list[dict[str, Any]] = [
    {
        "id": "s25-ultra-12-256",
        "brand": "Samsung",
        "model": "Galaxy S25 Ultra",
        "ram": "12GB",
        "storage": "256GB",
        "chipset": "Snapdragon 8 Elite",
        "launch_price": 129999,
        "base_market": 81000,
        "demand": 94,
        "liquidity": 92,
        "supply_index": 38,
        "trend": "up",
        "avg_sell_days": 3.2,
        "variants": ["Indian", "Dubai", "US"],
        "preferred_variant": "Indian",
    },
    {
        "id": "s26-ultra-12-256",
        "brand": "Samsung",
        "model": "Galaxy S26 Ultra",
        "ram": "12GB",
        "storage": "256GB",
        "chipset": "Snapdragon 8 Elite Gen 2",
        "launch_price": 139999,
        "base_market": 84000,
        "demand": 98,
        "liquidity": 96,
        "supply_index": 22,
        "trend": "up",
        "avg_sell_days": 2.8,
        "variants": ["Indian", "Korean", "US"],
        "preferred_variant": "Indian",
    },
    {
        "id": "iphone-16-pro-256",
        "brand": "Apple",
        "model": "iPhone 16 Pro",
        "ram": "8GB",
        "storage": "256GB",
        "chipset": "A18 Pro",
        "launch_price": 119900,
        "base_market": 92000,
        "demand": 96,
        "liquidity": 95,
        "supply_index": 30,
        "trend": "flat",
        "avg_sell_days": 2.5,
        "variants": ["Indian", "US", "Dubai", "Japan"],
        "preferred_variant": "Indian",
    },
    {
        "id": "iphone-16-pro-max-256",
        "brand": "Apple",
        "model": "iPhone 16 Pro Max",
        "ram": "8GB",
        "storage": "256GB",
        "chipset": "A18 Pro",
        "launch_price": 144900,
        "base_market": 108000,
        "demand": 97,
        "liquidity": 93,
        "supply_index": 28,
        "trend": "down",
        "avg_sell_days": 3.0,
        "variants": ["Indian", "US", "Dubai", "UK"],
        "preferred_variant": "Indian",
    },
    {
        "id": "iphone-15-128",
        "brand": "Apple",
        "model": "iPhone 15",
        "ram": "6GB",
        "storage": "128GB",
        "chipset": "A16",
        "launch_price": 79900,
        "base_market": 52000,
        "demand": 88,
        "liquidity": 90,
        "supply_index": 55,
        "trend": "down",
        "avg_sell_days": 4.1,
        "variants": ["Indian", "US", "Japan"],
        "preferred_variant": "Indian",
    },
    {
        "id": "pixel-10-128",
        "brand": "Google",
        "model": "Pixel 10",
        "ram": "8GB",
        "storage": "128GB",
        "chipset": "Tensor G5",
        "launch_price": 79999,
        "base_market": 48000,
        "demand": 78,
        "liquidity": 72,
        "supply_index": 42,
        "trend": "down",
        "avg_sell_days": 5.5,
        "variants": ["Indian", "US", "UK"],
        "preferred_variant": "Indian",
    },
    {
        "id": "pixel-9-pro-256",
        "brand": "Google",
        "model": "Pixel 9 Pro",
        "ram": "16GB",
        "storage": "256GB",
        "chipset": "Tensor G4",
        "launch_price": 109999,
        "base_market": 58000,
        "demand": 74,
        "liquidity": 68,
        "supply_index": 48,
        "trend": "flat",
        "avg_sell_days": 6.0,
        "variants": ["Indian", "US"],
        "preferred_variant": "Indian",
    },
    {
        "id": "oneplus-15-12-256",
        "brand": "OnePlus",
        "model": "OnePlus 15",
        "ram": "12GB",
        "storage": "256GB",
        "chipset": "Snapdragon 8 Elite",
        "launch_price": 69999,
        "base_market": 45000,
        "demand": 82,
        "liquidity": 85,
        "supply_index": 40,
        "trend": "up",
        "avg_sell_days": 3.8,
        "variants": ["Indian"],
        "preferred_variant": "Indian",
    },
    {
        "id": "iqoo-15-12-256",
        "brand": "iQOO",
        "model": "iQOO 15",
        "ram": "12GB",
        "storage": "256GB",
        "chipset": "Snapdragon 8 Elite",
        "launch_price": 59999,
        "base_market": 51000,
        "demand": 86,
        "liquidity": 88,
        "supply_index": 35,
        "trend": "up",
        "avg_sell_days": 3.5,
        "variants": ["Indian"],
        "preferred_variant": "Indian",
    },
    {
        "id": "nothing-phone-3-12-256",
        "brand": "Nothing",
        "model": "Phone (3)",
        "ram": "12GB",
        "storage": "256GB",
        "chipset": "Snapdragon 8s Gen 3",
        "launch_price": 44999,
        "base_market": 32000,
        "demand": 80,
        "liquidity": 78,
        "supply_index": 45,
        "trend": "flat",
        "avg_sell_days": 4.8,
        "variants": ["Indian", "UK"],
        "preferred_variant": "Indian",
    },
    {
        "id": "vivo-x200-pro-16-512",
        "brand": "Vivo",
        "model": "X200 Pro",
        "ram": "16GB",
        "storage": "512GB",
        "chipset": "Dimensity 9400",
        "launch_price": 94999,
        "base_market": 72000,
        "demand": 84,
        "liquidity": 80,
        "supply_index": 36,
        "trend": "up",
        "avg_sell_days": 4.0,
        "variants": ["Indian", "Chinese"],
        "preferred_variant": "Indian",
    },
    {
        "id": "xiaomi-15-ultra-16-512",
        "brand": "Xiaomi",
        "model": "15 Ultra",
        "ram": "16GB",
        "storage": "512GB",
        "chipset": "Snapdragon 8 Elite",
        "launch_price": 109999,
        "base_market": 78000,
        "demand": 83,
        "liquidity": 79,
        "supply_index": 33,
        "trend": "flat",
        "avg_sell_days": 4.2,
        "variants": ["Indian", "Chinese", "Global"],
        "preferred_variant": "Indian",
    },
]

SOURCES = [
    "OLX",
    "Facebook Marketplace",
    "Cashify",
    "Flipkart Exchange",
    "Amazon Exchange",
    "Quikr",
    "Local Dealer",
    "WhatsApp Group",
]

CITIES = [
    ("Mumbai", "Maharashtra"),
    ("Delhi", "Delhi"),
    ("Bengaluru", "Karnataka"),
    ("Hyderabad", "Telangana"),
    ("Chennai", "Tamil Nadu"),
    ("Pune", "Maharashtra"),
    ("Ahmedabad", "Gujarat"),
    ("Kolkata", "West Bengal"),
    ("Jaipur", "Rajasthan"),
    ("Chandigarh", "Chandigarh"),
]

COLORS = ["Black", "Silver", "Blue", "White", "Green", "Titanium Gray", "Natural Titanium"]
CONDITIONS = ["Excellent", "Good", "Fair", "Like New"]


def _stable_rand(seed: str, lo: float = 0.0, hi: float = 1.0) -> float:
    h = int(hashlib.md5(seed.encode()).hexdigest()[:8], 16)
    return lo + (h / 0xFFFFFFFF) * (hi - lo)


def generate_listings(phone: dict[str, Any], count: int = 18) -> list[dict[str, Any]]:
    listings: list[dict[str, Any]] = []
    base = phone["base_market"]
    now = datetime.now(UTC)

    for i in range(count):
        seed = f"{phone['id']}-{i}"
        source = SOURCES[i % len(SOURCES)]
        city, state = CITIES[i % len(CITIES)]
        condition = CONDITIONS[int(_stable_rand(seed + "c", 0, len(CONDITIONS)))]
        color = COLORS[int(_stable_rand(seed + "col", 0, len(COLORS)))]
        variant = phone["variants"][int(_stable_rand(seed + "v", 0, len(phone["variants"])))]

        # Source-specific pricing bias
        source_bias = {
            "Cashify": -0.08,
            "Flipkart Exchange": -0.10,
            "Amazon Exchange": -0.09,
            "Local Dealer": -0.05,
            "WhatsApp Group": -0.03,
            "OLX": 0.02,
            "Facebook Marketplace": 0.03,
            "Quikr": 0.01,
        }.get(source, 0.0)

        noise = _stable_rand(seed + "p", -0.06, 0.07)
        price = int(round(base * (1 + source_bias + noise) / 500) * 500)

        condition_adj = {"Like New": 1.02, "Excellent": 1.0, "Good": 0.96, "Fair": 0.90}[condition]
        price = int(round(price * condition_adj / 500) * 500)

        battery = int(_stable_rand(seed + "bat", 82, 100))
        listing_age = int(_stable_rand(seed + "age", 0, 21))
        views = int(_stable_rand(seed + "views", 12, 420))
        interested = int(_stable_rand(seed + "int", 0, 28))
        price_drops = int(_stable_rand(seed + "drops", 0, 4))
        seller_type = "Dealer" if _stable_rand(seed + "seller") > 0.55 else "Customer"
        warranty_months = int(_stable_rand(seed + "war", 0, 14))

        sold_estimate = int(round(price * _stable_rand(seed + "sold", 0.93, 0.99) / 500) * 500)

        listings.append(
            {
                "id": f"{phone['id']}-L{i+1:03d}",
                "phone_id": phone["id"],
                "source": source,
                "seller_price": price,
                "actual_sold_estimate": sold_estimate,
                "city": city,
                "state": state,
                "model": phone["model"],
                "brand": phone["brand"],
                "ram": phone["ram"],
                "storage": phone["storage"],
                "color": color,
                "country_variant": variant,
                "purchase_date": (now - timedelta(days=int(_stable_rand(seed + "pd", 30, 500)))).date().isoformat(),
                "warranty_remaining_months": warranty_months,
                "battery_health": battery,
                "bill_available": _stable_rand(seed + "bill") > 0.35,
                "box_available": _stable_rand(seed + "box") > 0.4,
                "accessories": _stable_rand(seed + "acc") > 0.45,
                "imei_verified": _stable_rand(seed + "imei") > 0.25,
                "condition": condition,
                "screen_condition": condition,
                "frame_condition": CONDITIONS[int(_stable_rand(seed + "fr", 0, 3))],
                "back_glass": CONDITIONS[int(_stable_rand(seed + "bg", 0, 3))],
                "repair_history": _stable_rand(seed + "rep") > 0.82,
                "water_damage": _stable_rand(seed + "wat") > 0.92,
                "network_lock": False,
                "carrier_lock": variant in {"US", "Japan", "Korean"} and _stable_rand(seed + "lock") > 0.7,
                "seller_type": seller_type,
                "listing_age_days": listing_age,
                "views": views,
                "interested_buyers": interested,
                "price_drops": price_drops,
                "negotiation_history": price_drops,
                "listed_at": (now - timedelta(days=listing_age)).isoformat() + "Z",
            }
        )

    return listings


def generate_price_history(phone: dict[str, Any], days: int = 365) -> list[dict[str, Any]]:
    history: list[dict[str, Any]] = []
    base = phone["base_market"]
    trend = phone["trend"]
    now = datetime.now(UTC).date()

    for d in range(days, -1, -1):
        seed = f"{phone['id']}-hist-{d}"
        # Gradual depreciation with noise + recent trend
        age_factor = 1 + (d / days) * 0.12
        wave = (_stable_rand(seed, -1, 1)) * 0.015
        recent = 0.0
        if d <= 30:
            if trend == "up":
                recent = 0.02 * (1 - d / 30)
            elif trend == "down":
                recent = -0.025 * (1 - d / 30)
        price = int(round(base * age_factor * (1 + wave + recent) / 500) * 500)
        history.append(
            {
                "date": (now - timedelta(days=d)).isoformat(),
                "price": price,
                "listings": int(_stable_rand(seed + "n", 8, 45)),
            }
        )
    return history


def all_listings() -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for phone in PHONES:
        out.extend(generate_listings(phone))
    return out


DEALER_INVENTORY = [
    {
        "id": "inv-1",
        "phone_id": "s25-ultra-12-256",
        "model": "Galaxy S25 Ultra",
        "buy_price": 75500,
        "expected_sell": 80500,
        "status": "in_stock",
        "days_held": 2,
        "city": "Mumbai",
        "condition": "Excellent",
    },
    {
        "id": "inv-2",
        "phone_id": "iphone-16-pro-256",
        "model": "iPhone 16 Pro",
        "buy_price": 86000,
        "expected_sell": 91000,
        "status": "pending",
        "days_held": 1,
        "city": "Delhi",
        "condition": "Like New",
    },
    {
        "id": "inv-3",
        "phone_id": "oneplus-15-12-256",
        "model": "OnePlus 15",
        "buy_price": 42000,
        "expected_sell": 44800,
        "status": "sold",
        "days_held": 4,
        "sold_price": 44500,
        "city": "Pune",
        "condition": "Good",
    },
    {
        "id": "inv-4",
        "phone_id": "pixel-10-128",
        "model": "Pixel 10",
        "buy_price": 46500,
        "expected_sell": 47500,
        "status": "dead",
        "days_held": 18,
        "city": "Bengaluru",
        "condition": "Good",
    },
    {
        "id": "inv-5",
        "phone_id": "iqoo-15-12-256",
        "model": "iQOO 15",
        "buy_price": 47500,
        "expected_sell": 50500,
        "status": "in_stock",
        "days_held": 3,
        "city": "Hyderabad",
        "condition": "Excellent",
    },
]

DEFAULT_ALERTS = [
    {"id": "a1", "phone_id": "s25-ultra-12-256", "model": "Galaxy S25 Ultra", "threshold": 75000, "active": True},
    {"id": "a2", "phone_id": "iphone-16-pro-256", "model": "iPhone 16 Pro", "threshold": 70000, "active": True},
    {"id": "a3", "phone_id": "pixel-10-128", "model": "Pixel 10", "threshold": 45000, "active": True},
    {"id": "a4", "phone_id": "oneplus-15-12-256", "model": "OnePlus 15", "threshold": 42000, "active": True},
    {"id": "a5", "phone_id": "iqoo-15-12-256", "model": "iQOO 15", "threshold": 48000, "active": True},
]

INSPECTION_CHECKS = [
    "Battery",
    "Display",
    "Touch",
    "Camera",
    "Speakers",
    "Mic",
    "Charging",
    "Network",
    "WiFi",
    "Bluetooth",
    "Fingerprint",
    "Face Unlock",
    "Sensors",
    "S Pen",
    "Buttons",
    "Frame",
    "Back",
    "Water Damage",
]
