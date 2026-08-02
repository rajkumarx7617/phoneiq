"""PhoneIQ AI — FastAPI application."""

from __future__ import annotations

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from app.data.market_seed import PHONES, all_listings
from app.models.schemas import (
    AnalyzeRequest,
    CameraRequest,
    ChatRequest,
    NegotiateRequest,
    ProfitRequest,
    SellerIntelRequest,
    VariantRequest,
)
from app.services import price_engine as engine

app = FastAPI(
    title="PhoneIQ AI",
    description="AI-powered used smartphone price estimator & resale intelligence",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _resolve_phone(phone_id: str | None, query: str | None):
    phone = None
    if phone_id:
        phone = engine.get_phone(phone_id)
    if not phone and query:
        phone = engine.find_phone(query)
    if not phone:
        raise HTTPException(status_code=404, detail="Phone model not found")
    return phone


@app.get("/api/health")
def health():
    return {"status": "ok", "product": "PhoneIQ AI"}


@app.get("/api/phones")
def list_phones():
    return [
        {
            "id": p["id"],
            "brand": p["brand"],
            "model": p["model"],
            "ram": p["ram"],
            "storage": p["storage"],
            "chipset": p["chipset"],
            "base_market": p["base_market"],
            "demand": p["demand"],
            "liquidity": p["liquidity"],
            "trend": p["trend"],
            "avg_sell_days": p["avg_sell_days"],
            "variants": p["variants"],
            "preferred_variant": p["preferred_variant"],
        }
        for p in PHONES
    ]


@app.post("/api/analyze")
def analyze(body: AnalyzeRequest):
    phone = _resolve_phone(body.phone_id, body.query)
    return engine.compute_price_engine(
        phone,
        asking_price=body.asking_price,
        condition=body.condition,
        battery_health=body.battery_health,
        warranty_months=body.warranty_months,
        variant=body.variant,
        city=body.city,
    )


@app.get("/api/analyze/{phone_id}")
def analyze_get(
    phone_id: str,
    asking_price: int | None = None,
    condition: str = "Excellent",
    battery_health: int = 95,
    warranty_months: int = 6,
    variant: str | None = None,
):
    phone = engine.get_phone(phone_id)
    if not phone:
        raise HTTPException(404, "Phone not found")
    return engine.compute_price_engine(
        phone,
        asking_price=asking_price,
        condition=condition,
        battery_health=battery_health,
        warranty_months=warranty_months,
        variant=variant,
    )


@app.get("/api/listings")
def listings(phone_id: str | None = None, limit: int = Query(default=50, le=200)):
    data = all_listings()
    if phone_id:
        data = [l for l in data if l["phone_id"] == phone_id]
    return data[:limit]


@app.get("/api/trends")
def trends(phone_id: str | None = None):
    if phone_id:
        phone = engine.get_phone(phone_id)
        if not phone:
            raise HTTPException(404, "Phone not found")
        return engine.compute_trends(phone)
    return [engine.compute_trends(p) for p in PHONES]


@app.get("/api/history/{phone_id}")
def history(phone_id: str, range: str = "30d"):
    phone = engine.get_phone(phone_id)
    if not phone:
        raise HTTPException(404, "Phone not found")
    return engine.price_history(phone, range)


@app.get("/api/forecast/{phone_id}")
def forecast(phone_id: str):
    phone = engine.get_phone(phone_id)
    if not phone:
        raise HTTPException(404, "Phone not found")
    return engine.forecast(phone)


@app.post("/api/negotiate")
def negotiate(body: NegotiateRequest):
    phone = _resolve_phone(body.phone_id, body.query)
    return engine.negotiate(
        phone,
        asking_price=body.asking_price,
        condition=body.condition,
        battery_health=body.battery_health,
        seller_type=body.seller_type,
    )


@app.post("/api/profit")
def profit(body: ProfitRequest):
    return engine.profit_calc(
        buy_price=body.buy_price,
        expected_sell=body.expected_sell,
        repair_cost=body.repair_cost,
        travel=body.travel,
        commission=body.commission,
        accessories=body.accessories,
        phone_id=body.phone_id,
    )


@app.get("/api/dashboard/market")
def market_dash():
    return engine.market_dashboard()


@app.get("/api/dashboard/dealer")
def dealer_dash():
    return engine.dealer_dashboard()


@app.post("/api/chat")
def chat(body: ChatRequest):
    return engine.chat_answer(body.message)


@app.get("/api/alerts")
def alerts():
    return engine.alert_status()


@app.post("/api/camera")
def camera(body: CameraRequest):
    return engine.camera_assess(body.damage_hints)


@app.post("/api/variant")
def variant(body: VariantRequest):
    phone = engine.get_phone(body.phone_id)
    if not phone:
        raise HTTPException(404, "Phone not found")
    return engine.variant_intel(phone, body.variant)


@app.post("/api/seller-intel")
def seller_intel(body: SellerIntelRequest):
    listing = {
        "bill_available": body.bill_available,
        "repair_history": body.repair_history,
        "water_damage": body.water_damage,
        "carrier_lock": body.carrier_lock,
        "country_variant": body.country_variant,
    }
    return engine.seller_intel(
        listing=listing,
        seller_type=body.seller_type,
        price_drops=body.price_drops,
        listing_age=body.listing_age,
    )


@app.get("/api/inspection")
def inspection():
    return engine.inspection_template()
