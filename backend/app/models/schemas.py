"""API schemas."""

from __future__ import annotations

from typing import Any, Optional

from pydantic import BaseModel, Field


class AnalyzeRequest(BaseModel):
    phone_id: Optional[str] = None
    query: Optional[str] = None
    asking_price: Optional[int] = None
    condition: str = "Excellent"
    battery_health: int = Field(default=95, ge=0, le=100)
    warranty_months: int = Field(default=6, ge=0, le=24)
    variant: Optional[str] = None
    city: Optional[str] = None


class NegotiateRequest(BaseModel):
    phone_id: Optional[str] = None
    query: Optional[str] = None
    asking_price: int
    condition: str = "Excellent"
    battery_health: int = 95
    seller_type: str = "Customer"


class ProfitRequest(BaseModel):
    buy_price: int
    expected_sell: Optional[int] = None
    repair_cost: int = 0
    travel: int = 0
    commission: int = 0
    accessories: int = 0
    phone_id: Optional[str] = None


class ChatRequest(BaseModel):
    message: str


class CameraRequest(BaseModel):
    damage_hints: list[str] = []


class VariantRequest(BaseModel):
    phone_id: str
    variant: str


class SellerIntelRequest(BaseModel):
    seller_type: str = "Customer"
    price_drops: int = 0
    listing_age: int = 3
    bill_available: bool = True
    repair_history: bool = False
    water_damage: bool = False
    carrier_lock: bool = False
    country_variant: str = "Indian"


class AlertCreate(BaseModel):
    phone_id: str
    threshold: int
