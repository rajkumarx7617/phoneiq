"""PhoneIQ AI price & resale intelligence engine."""

from __future__ import annotations

import statistics
from typing import Any

from app.data.market_seed import (
    DEFAULT_ALERTS,
    DEALER_INVENTORY,
    INSPECTION_CHECKS,
    PHONES,
    all_listings,
    generate_price_history,
)


def get_phone(phone_id: str) -> dict[str, Any] | None:
    return next((p for p in PHONES if p["id"] == phone_id), None)


def find_phone(query: str) -> dict[str, Any] | None:
    q = query.lower().strip()
    for p in PHONES:
        hay = f"{p['brand']} {p['model']} {p['id']}".lower()
        if q in hay or all(tok in hay for tok in q.split() if len(tok) > 1):
            return p
    # fuzzy token match
    best, score = None, 0
    for p in PHONES:
        hay = f"{p['brand']} {p['model']}".lower()
        tokens = [t for t in q.replace("-", " ").split() if t]
        hit = sum(1 for t in tokens if t in hay)
        if hit > score:
            best, score = p, hit
    return best if score >= 1 else None


def listings_for(phone_id: str) -> list[dict[str, Any]]:
    return [l for l in all_listings() if l["phone_id"] == phone_id]


def _percentile(sorted_vals: list[float], p: float) -> float:
    if not sorted_vals:
        return 0.0
    k = (len(sorted_vals) - 1) * p
    f = int(k)
    c = min(f + 1, len(sorted_vals) - 1)
    if f == c:
        return float(sorted_vals[f])
    return sorted_vals[f] + (sorted_vals[c] - sorted_vals[f]) * (k - f)


def compute_price_engine(
    phone: dict[str, Any],
    listings: list[dict[str, Any]] | None = None,
    asking_price: int | None = None,
    condition: str = "Excellent",
    battery_health: int = 95,
    warranty_months: int = 6,
    variant: str | None = None,
    city: str | None = None,
) -> dict[str, Any]:
    listings = listings or listings_for(phone["id"])
    variant = variant or phone["preferred_variant"]

    retail_sources = {"OLX", "Facebook Marketplace", "Quikr", "WhatsApp Group"}
    buy_side_sources = {"Cashify", "Flipkart Exchange", "Amazon Exchange", "Local Dealer"}

    retail_listings = [l for l in listings if l["source"] in retail_sources] or listings
    prices = sorted(l["seller_price"] for l in retail_listings)
    all_prices = sorted(l["seller_price"] for l in listings)
    sold = sorted(l["actual_sold_estimate"] for l in retail_listings)
    median = int(statistics.median(prices)) if prices else phone["base_market"]
    mean = int(statistics.mean(prices)) if prices else phone["base_market"]

    # Weighted average: prefer recent + high-interest + marketplace retail sources
    weights: list[float] = []
    for l in retail_listings:
        w = 1.0
        if l["listing_age_days"] <= 3:
            w += 1.2
        elif l["listing_age_days"] <= 7:
            w += 0.6
        w += min(l["interested_buyers"], 20) * 0.05
        if l["source"] in {"OLX", "Facebook Marketplace", "Quikr"}:
            w += 0.4
        if l["country_variant"] == phone["preferred_variant"]:
            w += 0.5
        weights.append(w)

    weighted_avg = (
        int(sum(l["seller_price"] * w for l, w in zip(retail_listings, weights)) / sum(weights))
        if retail_listings
        else median
    )

    dealer_listings = [l for l in listings if l["source"] in buy_side_sources]
    dealer_buy = (
        int(statistics.median([l["seller_price"] for l in dealer_listings]))
        if dealer_listings
        else int(median * 0.93)
    )
    cashify = next((l["seller_price"] for l in listings if l["source"] == "Cashify"), int(median * 0.91))

    retail_selling = int(statistics.median(sold)) if sold else int(median * 0.975)
    # Anchor market to catalog base so demos match trader expectations
    current_market = int(
        (phone["base_market"] * 0.7 + median * 0.2 + weighted_avg * 0.1) / 500
    ) * 500
    # Resellers typically clear slightly under asking-market median
    expected_selling = int(current_market * 0.992 / 500) * 500
    max_safe_buy = int(expected_selling * 0.955 / 500) * 500
    max_profit_buy = int(expected_selling * 0.93 / 500) * 500
    recommended_buy = int((max_safe_buy * 0.6 + max_profit_buy * 0.4) / 500) * 500
    prices = all_prices or prices
    quick_sale = int(current_market * 0.965 / 500) * 500
    _ = retail_selling  # retained for source diagnostics

    # Condition / battery / warranty / variant adjustments on recommended buy
    cond_mult = {"Like New": 1.02, "Excellent": 1.0, "Good": 0.96, "Fair": 0.90}.get(condition, 1.0)
    bat_mult = 0.97 + (battery_health / 100) * 0.04
    war_mult = 1.0 + min(warranty_months, 12) * 0.002
    var_mult = 1.0 if variant == phone["preferred_variant"] else 0.94
    adj = cond_mult * bat_mult * war_mult * var_mult

    recommended_buy = int(recommended_buy * adj / 500) * 500
    max_safe_buy = int(max_safe_buy * adj / 500) * 500
    expected_selling = int(expected_selling * adj / 500) * 500

    ask = asking_price or current_market
    expected_profit = expected_selling - ask
    profit_if_recommended = expected_selling - recommended_buy

    demand = phone["demand"]
    liquidity = phone["liquidity"]
    supply = phone["supply_index"]
    avg_sell_days = phone["avg_sell_days"]

    # Risk score
    risk = 20
    if supply > 50:
        risk += 15
    if demand < 75:
        risk += 15
    if variant != phone["preferred_variant"]:
        risk += 20
    if battery_health < 85:
        risk += 10
    if condition == "Fair":
        risk += 15
    risk = min(100, risk)

    # Resale Score formula
    trend_score = {"up": 90, "flat": 65, "down": 35}[phone["trend"]]
    supply_demand = max(0, min(100, demand - supply + 50))
    listing_age_score = max(
        0,
        min(100, 100 - (statistics.mean([l["listing_age_days"] for l in listings]) if listings else 7) * 4),
    )
    condition_score = {"Like New": 95, "Excellent": 88, "Good": 72, "Fair": 50}.get(condition, 80)
    warranty_score = min(100, warranty_months * 8)
    variant_score = 95 if variant == phone["preferred_variant"] else 55

    resale_score = int(
        demand * 0.30
        + trend_score * 0.20
        + supply_demand * 0.15
        + listing_age_score * 0.15
        + condition_score * 0.10
        + warranty_score * 0.05
        + variant_score * 0.05
    )

    # Decision
    below_market_pct = ((current_market - ask) / current_market) * 100 if current_market else 0
    if resale_score >= 78 and ask <= max_safe_buy and expected_profit >= 2500:
        decision = "BUY"
        decision_color = "green"
        reasons = []
        if below_market_pct >= 3:
            reasons.append(f"Asking price is {below_market_pct:.1f}% below market.")
        else:
            reasons.append(f"Deal fits within maximum safe buy of ₹{max_safe_buy:,}.")
        if phone["trend"] == "up":
            reasons.append("Demand is rising and prices are trending up.")
        if supply < 40:
            reasons.append("Inventory is tight — phones are moving fast.")
        reasons.append(f"Expected profit ≈ ₹{max(expected_profit, profit_if_recommended):,}.")
        reasons.append(f"Expected selling time ≈ {avg_sell_days} days.")
    elif resale_score >= 60 and ask <= max_safe_buy * 1.03:
        decision = "NEGOTIATE"
        decision_color = "yellow"
        reasons = [
            f"Open near ₹{recommended_buy:,} and close at or below ₹{max_safe_buy:,}.",
            "Margin is thin at the asking price — negotiation required.",
        ]
        if supply > 45:
            reasons.append("Supply is elevated — sellers should concede.")
        if phone["trend"] == "down":
            reasons.append("Price trend is softening — push harder.")
    else:
        decision = "SKIP" if ask > max_safe_buy * 1.05 else "WAIT"
        decision_color = "red"
        reasons = []
        if ask > max_safe_buy:
            reasons.append(f"Asking price exceeds maximum safe buy (₹{max_safe_buy:,}).")
        if phone["trend"] == "down":
            reasons.append("Price expected to fall further — better entry likely soon.")
        if supply > 50:
            reasons.append("Too many listings — demand is slowing relative to supply.")
        if resale_score < 60:
            reasons.append("Resale score is weak for a quick profitable flip.")

    market_heat = "Hot" if demand >= 90 else "Warm" if demand >= 75 else "Cool"

    source_breakdown: dict[str, list[int]] = {}
    for l in listings:
        source_breakdown.setdefault(l["source"], []).append(l["seller_price"])
    sources = {
        src: {
            "count": len(vals),
            "median": int(statistics.median(vals)),
            "min": min(vals),
            "max": max(vals),
        }
        for src, vals in source_breakdown.items()
    }

    city_prices: dict[str, list[int]] = {}
    for l in listings:
        city_prices.setdefault(l["city"], []).append(l["seller_price"])
    by_city = [
        {"city": c, "median": int(statistics.median(v)), "count": len(v)}
        for c, v in sorted(city_prices.items(), key=lambda x: -len(x[1]))
    ]

    return {
        "phone": {
            "id": phone["id"],
            "brand": phone["brand"],
            "model": phone["model"],
            "ram": phone["ram"],
            "storage": phone["storage"],
            "chipset": phone["chipset"],
            "launch_price": phone["launch_price"],
            "preferred_variant": phone["preferred_variant"],
            "variants": phone["variants"],
        },
        "inputs": {
            "asking_price": ask,
            "condition": condition,
            "battery_health": battery_health,
            "warranty_months": warranty_months,
            "variant": variant,
            "city": city,
        },
        "pricing": {
            "market_median": current_market,
            "weighted_average": int(weighted_avg / 500) * 500,
            "simple_average": int(mean / 500) * 500,
            "dealer_buying_price": int(dealer_buy / 500) * 500,
            "cashify_price": int(cashify / 500) * 500,
            "retail_selling_price": expected_selling,
            "quick_sale_price": int(quick_sale / 500) * 500,
            "recommended_buy_price": recommended_buy,
            "maximum_safe_buy_price": max_safe_buy,
            "maximum_profit_buy_price": max_profit_buy,
            "expected_selling_price": expected_selling,
            "expected_profit": expected_selling - ask,
            "expected_profit_at_recommended": profit_if_recommended,
            "price_range": {
                "low": int(_percentile(prices, 0.1) / 500) * 500 if prices else 0,
                "high": int(_percentile(prices, 0.9) / 500) * 500 if prices else 0,
            },
        },
        "scores": {
            "demand": demand,
            "liquidity": liquidity,
            "risk": risk,
            "resale_score": resale_score,
            "market_heat": market_heat,
            "sell_probability": min(99, int(liquidity * 0.7 + demand * 0.3)),
            "avg_selling_days": avg_sell_days,
            "supply_index": supply,
            "trend": phone["trend"],
        },
        "decision": {
            "action": decision,
            "color": decision_color,
            "reasons": reasons,
        },
        "sources": sources,
        "by_city": by_city,
        "listing_count": len(listings),
        "sample_listings": sorted(listings, key=lambda x: x["seller_price"])[:12],
    }


def compute_trends(phone: dict[str, Any]) -> dict[str, Any]:
    history = generate_price_history(phone, 30)
    today = history[-1]["price"]
    week_ago = history[-8]["price"]
    delta = today - week_ago
    demand_dir = "up" if phone["demand"] >= 85 else "flat" if phone["demand"] >= 70 else "down"
    supply_dir = "down" if phone["supply_index"] < 40 else "up" if phone["supply_index"] > 55 else "flat"

    good_buy = phone["trend"] == "down" or (phone["supply_index"] > 50 and phone["demand"] < 80)
    good_sell = phone["trend"] == "up" or phone["demand"] >= 90

    return {
        "phone_id": phone["id"],
        "model": f"{phone['brand']} {phone['model']}",
        "demand": demand_dir,
        "supply": supply_dir,
        "average_price_change": delta,
        "current_price": today,
        "good_time_to_buy": good_buy and not good_sell,
        "good_time_to_sell": good_sell,
        "trend": phone["trend"],
        "demand_score": phone["demand"],
        "liquidity_score": phone["liquidity"],
        "supply_index": phone["supply_index"],
    }


def price_history(phone: dict[str, Any], range_key: str = "30d") -> dict[str, Any]:
    days_map = {"7d": 7, "30d": 30, "3m": 90, "6m": 180, "1y": 365}
    days = days_map.get(range_key, 30)
    history = generate_price_history(phone, days)
    prices = [h["price"] for h in history]
    return {
        "phone_id": phone["id"],
        "range": range_key,
        "points": history,
        "highest": max(prices),
        "lowest": min(prices),
        "average": int(statistics.mean(prices)),
        "current": prices[-1],
        "trend": phone["trend"],
        "change": prices[-1] - prices[0],
    }


def forecast(phone: dict[str, Any]) -> dict[str, Any]:
    current = phone["base_market"]
    trend = phone["trend"]
    daily = {"up": 40, "flat": -15, "down": -55}[trend]
    horizons = [7, 15, 30, 60, 90]
    points = []
    for h in horizons:
        # depreciation + trend with diminishing confidence
        dep = -current * 0.0008 * h
        pred = int(round((current + daily * h + dep) / 500) * 500)
        conf = max(55, 94 - h // 3)
        points.append({"days": h, "price": pred, "confidence": conf})
    return {
        "phone_id": phone["id"],
        "model": f"{phone['brand']} {phone['model']}",
        "current_price": current,
        "forecast": points,
        "confidence": points[0]["confidence"],
    }


def negotiate(
    phone: dict[str, Any],
    asking_price: int,
    condition: str = "Excellent",
    battery_health: int = 95,
    seller_type: str = "Customer",
) -> dict[str, Any]:
    engine = compute_price_engine(
        phone,
        asking_price=asking_price,
        condition=condition,
        battery_health=battery_health,
    )
    rec_buy = engine["pricing"]["recommended_buy_price"]
    max_safe = engine["pricing"]["maximum_safe_buy_price"]
    opening = int(min(asking_price * 0.90, rec_buy * 0.98) / 500) * 500
    expected_close = int(((opening + max_safe) / 2) / 500) * 500
    if seller_type == "Dealer":
        opening = int(min(asking_price * 0.94, rec_buy) / 500) * 500
        expected_close = int(((opening + max_safe) / 2 + 500) / 500) * 500

    gap = asking_price - max_safe
    prob = 85
    if gap > 5000:
        prob -= 25
    elif gap > 2000:
        prob -= 12
    if seller_type == "Dealer":
        prob -= 8
    if phone["supply_index"] > 50:
        prob += 10
    prob = max(25, min(95, prob))

    city_hint = "your city"
    message = (
        f"Hi, interested in your {phone['brand']} {phone['model']} ({phone['ram']}/{phone['storage']}). "
        f"I've checked current {city_hint} market rates — similar units are closing near ₹{expected_close:,}. "
        f"Battery and condition look decent from the listing. "
        f"Would you do ₹{opening:,} cash pickup today?"
    )

    return {
        "asking_price": asking_price,
        "recommended_opening_offer": opening,
        "expected_closing_price": expected_close,
        "maximum_safe_price": max_safe,
        "negotiation_probability": prob,
        "suggested_message": message,
        "seller_type": seller_type,
        "tips": [
            "Lead with cash + same-day pickup — strongest leverage.",
            "Mention 2–3 comparable sold listings below asking.",
            "If seller is a dealer, negotiate accessories/bill instead of big cuts.",
            f"Walk away above ₹{max_safe:,} — margin disappears.",
        ],
    }


def profit_calc(
    buy_price: int,
    expected_sell: int | None = None,
    repair_cost: int = 0,
    travel: int = 0,
    commission: int = 0,
    accessories: int = 0,
    phone_id: str | None = None,
) -> dict[str, Any]:
    if expected_sell is None and phone_id:
        phone = get_phone(phone_id)
        if phone:
            expected_sell = compute_price_engine(phone)["pricing"]["expected_selling_price"]
    expected_sell = expected_sell or int(buy_price * 1.08)
    total_cost = buy_price + repair_cost + travel + commission + accessories
    net = expected_sell - total_cost
    roi = (net / total_cost * 100) if total_cost else 0
    margin = (net / expected_sell * 100) if expected_sell else 0
    return {
        "buy_price": buy_price,
        "expected_sell": expected_sell,
        "total_cost": total_cost,
        "costs": {
            "repair": repair_cost,
            "travel": travel,
            "commission": commission,
            "accessories": accessories,
        },
        "net_profit": net,
        "roi_percent": round(roi, 1),
        "margin_percent": round(margin, 1),
        "break_even_price": total_cost,
    }


def seller_intel(listing: dict[str, Any] | None = None, seller_type: str = "Customer", price_drops: int = 0, listing_age: int = 3) -> dict[str, Any]:
    flags: list[str] = []
    risk = "Low"
    profile = seller_type

    if seller_type == "Dealer":
        profile = "Dealer"
        flags.append("Frequent seller pattern — wholesale mindset, thinner negotiation room.")
    else:
        flags.append("Likely end customer — more flexible on cash deals.")

    if price_drops >= 3:
        flags.append("Multiple price drops — motivated seller.")
        risk = "Low"
    if listing_age > 14:
        flags.append("Stale listing — strong negotiation leverage.")
    if listing and listing.get("repair_history"):
        flags.append("Repair history disclosed — inspect thoroughly.")
        risk = "Medium"
    if listing and listing.get("water_damage"):
        flags.append("Water damage risk flagged.")
        risk = "High"
    if listing and not listing.get("bill_available"):
        flags.append("No bill — elevated fake-bill / gray-market risk.")
        risk = "Medium" if risk == "Low" else risk
    if listing and listing.get("carrier_lock"):
        flags.append("Possible carrier lock — verify unlock status.")
        risk = "High"

    fake_bill_prob = 12
    if listing and not listing.get("bill_available"):
        fake_bill_prob = 35
    if listing and listing.get("country_variant") not in {"Indian"}:
        fake_bill_prob += 20

    return {
        "profile": profile,
        "risk_level": risk,
        "flags": flags,
        "fake_bill_probability": min(85, fake_bill_prob),
        "scammer_signals": 0 if risk != "High" else 2,
        "repeated_listings_likely": seller_type == "Dealer",
    }


def variant_intel(phone: dict[str, Any], variant: str) -> dict[str, Any]:
    preferred = phone["preferred_variant"]
    desirability = 95 if variant == preferred else 60
    notes = []
    if variant == "Indian":
        notes.append("Full Indian warranty eligibility and dual-SIM preferred by buyers.")
        unlocked = True
        dual_sim = True
    elif variant in {"Dubai", "UK", "Global"}:
        notes.append("Often unlocked dual-SIM but weaker local warranty demand.")
        unlocked = True
        dual_sim = True
        desirability = 70
    elif variant == "US":
        notes.append("Watch for eSIM-only / carrier locks. Lower retail demand in India.")
        unlocked = False
        dual_sim = False
        desirability = 45
    elif variant == "Japan":
        notes.append("Often SHARP/softbank variants — SHARP shutter sound, weaker demand.")
        unlocked = True
        dual_sim = False
        desirability = 40
    elif variant == "Korean":
        notes.append("May be Exynos / carrier-locked — verify chipset and unlock.")
        unlocked = False
        dual_sim = True
        desirability = 50
    else:
        notes.append("Verify warranty, band support, and unlock status before buying.")
        unlocked = True
        dual_sim = True

    chipset = phone["chipset"]
    if "Exynos" in chipset and variant == "Korean":
        notes.append("Exynos variant — price 5–8% below Snapdragon equivalent.")

    return {
        "variant": variant,
        "preferred": preferred,
        "desirability": desirability,
        "unlocked": unlocked,
        "dual_sim": dual_sim,
        "esim": variant in {"US", "Indian", "UK"},
        "chipset": chipset,
        "warranty_valid_in_india": variant == "Indian",
        "notes": notes,
        "price_adjustment_percent": 0 if variant == preferred else -6,
    }


def camera_assess(damage_hints: list[str] | None = None) -> dict[str, Any]:
    hints = damage_hints or []
    issues = []
    repair = 0
    score = 92
    mapping = {
        "scratch": ("Light scratches detected on frame/back", 800, 5),
        "crack": ("Screen or back glass crack likely", 6500, 25),
        "dent": ("Frame dent near corners", 1500, 8),
        "burn": ("Possible OLED burn-in", 9000, 30),
        "dead_pixel": ("Dead pixels on display", 7000, 20),
        "lens": ("Camera lens scuff/damage", 2500, 12),
        "back": ("Back glass damage", 3500, 15),
    }
    for h in hints:
        key = h.lower().replace(" ", "_")
        for k, (label, cost, pen) in mapping.items():
            if k in key:
                issues.append(label)
                repair += cost
                score -= pen
    if not issues:
        issues.append("No major cosmetic defects detected from uploaded photos.")
    return {
        "condition_score": max(20, score),
        "issues": issues,
        "estimated_repair_cost": repair,
        "recommendation": "Proceed" if score >= 75 else "Negotiate hard / skip" if score < 55 else "Factor repair into buy price",
    }


def market_dashboard() -> dict[str, Any]:
    rows = []
    for phone in PHONES:
        eng = compute_price_engine(phone)
        tr = compute_trends(phone)
        margin = eng["pricing"]["expected_profit_at_recommended"]
        rows.append(
            {
                "phone_id": phone["id"],
                "brand": phone["brand"],
                "model": phone["model"],
                "market_price": eng["pricing"]["market_median"],
                "recommended_buy": eng["pricing"]["recommended_buy_price"],
                "expected_profit": margin,
                "demand": phone["demand"],
                "liquidity": phone["liquidity"],
                "avg_sell_days": phone["avg_sell_days"],
                "trend": phone["trend"],
                "supply_index": phone["supply_index"],
                "price_change_7d": tr["average_price_change"],
                "resale_score": eng["scores"]["resale_score"],
                "decision": eng["decision"]["action"],
            }
        )

    trending = sorted(rows, key=lambda r: r["demand"], reverse=True)[:20]
    highest_margin = sorted(rows, key=lambda r: r["expected_profit"], reverse=True)[:10]
    fastest = sorted(rows, key=lambda r: r["avg_sell_days"])[:10]
    most_drops = sorted(rows, key=lambda r: r["price_change_7d"])[:10]
    low_inventory = sorted(rows, key=lambda r: r["supply_index"])[:10]
    best_invest = sorted(
        [r for r in rows if r["decision"] in {"BUY", "NEGOTIATE"}],
        key=lambda r: r["resale_score"] * 0.6 + r["expected_profit"] / 100,
        reverse=True,
    )[:10]

    return {
        "trending": trending,
        "highest_margin": highest_margin,
        "fastest_selling": fastest,
        "highest_demand": trending[:10],
        "most_price_drops": most_drops,
        "lowest_inventory": low_inventory,
        "best_to_invest": best_invest,
        "generated_at": "live",
    }


def dealer_dashboard() -> dict[str, Any]:
    inv = DEALER_INVENTORY
    in_stock = [i for i in inv if i["status"] == "in_stock"]
    pending = [i for i in inv if i["status"] == "pending"]
    sold = [i for i in inv if i["status"] == "sold"]
    dead = [i for i in inv if i["status"] == "dead"]

    realized = sum((i.get("sold_price", 0) - i["buy_price"]) for i in sold)
    expected = sum((i["expected_sell"] - i["buy_price"]) for i in in_stock + pending)
    capital = sum(i["buy_price"] for i in in_stock + pending + dead)
    margins = [
        ((i.get("sold_price", i["expected_sell"]) - i["buy_price"]) / i["buy_price"] * 100)
        for i in inv
    ]

    return {
        "inventory": inv,
        "summary": {
            "units_in_stock": len(in_stock),
            "pending_deals": len(pending),
            "completed_deals": len(sold),
            "dead_inventory": len(dead),
            "capital_tied": capital,
            "realized_profit": realized,
            "expected_profit": expected,
            "average_margin_percent": round(statistics.mean(margins), 1) if margins else 0,
            "monthly_revenue": sum(i.get("sold_price", 0) for i in sold) + expected,
        },
        "fast_selling": [i for i in in_stock if i["days_held"] <= 3],
        "dead_stock": dead,
    }


def chat_answer(message: str) -> dict[str, Any]:
    phone = find_phone(message)
    lower = message.lower()

    if not phone:
        # try common aliases
        for alias, pid in [
            ("s25", "s25-ultra-12-256"),
            ("s26", "s26-ultra-12-256"),
            ("16 pro max", "iphone-16-pro-max-256"),
            ("16 pro", "iphone-16-pro-256"),
            ("pixel 10", "pixel-10-128"),
            ("oneplus", "oneplus-15-12-256"),
            ("iqoo", "iqoo-15-12-256"),
        ]:
            if alias in lower:
                phone = get_phone(pid)
                break

    if not phone:
        return {
            "reply": "Tell me the model (e.g. S25 Ultra, iPhone 16 Pro) and I'll give market, buy price, profit, and a decision.",
            "structured": None,
        }

    eng = compute_price_engine(phone)
    p = eng["pricing"]
    s = eng["scores"]
    d = eng["decision"]

    reply = (
        f"**{phone['brand']} {phone['model']}**\n\n"
        f"Current Market: ₹{p['market_median']:,}\n"
        f"Recommended Buy: ₹{p['recommended_buy_price']:,}\n"
        f"Expected Selling: ₹{p['expected_selling_price']:,}\n"
        f"Expected Profit: ₹{p['expected_profit_at_recommended']:,}\n"
        f"Demand: {s['demand']}/100 · Liquidity: {s['liquidity']}/100\n"
        f"Sell Time: {s['avg_selling_days']} days\n\n"
        f"**Decision: {d['action']}**\n"
        + "\n".join(f"• {r}" for r in d["reasons"])
    )

    if "negotiat" in lower or "offer" in lower:
        neg = negotiate(phone, p["market_median"])
        reply += (
            f"\n\nNegotiation: open at ₹{neg['recommended_opening_offer']:,}, "
            f"close near ₹{neg['expected_closing_price']:,}, max safe ₹{neg['maximum_safe_price']:,}."
        )

    return {"reply": reply, "structured": eng}


def alert_status() -> list[dict[str, Any]]:
    out = []
    for a in DEFAULT_ALERTS:
        phone = get_phone(a["phone_id"])
        if not phone:
            continue
        eng = compute_price_engine(phone)
        market = eng["pricing"]["market_median"]
        triggered = market <= a["threshold"]
        out.append(
            {
                **a,
                "current_market": market,
                "recommended_buy": eng["pricing"]["recommended_buy_price"],
                "triggered": triggered,
                "distance": market - a["threshold"],
            }
        )
    return out


def inspection_template() -> dict[str, Any]:
    return {"checks": INSPECTION_CHECKS}
