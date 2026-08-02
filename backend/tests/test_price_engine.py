"""Basic tests for PhoneIQ price engine."""

from app.services.price_engine import (
    chat_answer,
    compute_price_engine,
    get_phone,
    market_dashboard,
    negotiate,
    profit_calc,
)


def test_s25_buy_signal():
    phone = get_phone("s25-ultra-12-256")
    assert phone is not None
    result = compute_price_engine(phone, asking_price=75500)
    assert result["pricing"]["market_median"] > 75000
    assert result["pricing"]["recommended_buy_price"] < result["pricing"]["market_median"]
    assert result["pricing"]["expected_profit"] >= 2500
    assert result["decision"]["action"] == "BUY"
    assert result["scores"]["resale_score"] >= 70


def test_negotiate_and_skip():
    phone = get_phone("s25-ultra-12-256")
    mid = compute_price_engine(phone, asking_price=77000)
    assert mid["decision"]["action"] in {"NEGOTIATE", "WAIT"}
    high = compute_price_engine(phone, asking_price=90000)
    assert high["decision"]["action"] in {"SKIP", "WAIT"}


def test_negotiation_plan():
    phone = get_phone("iphone-16-pro-256")
    plan = negotiate(phone, asking_price=95000)
    assert plan["recommended_opening_offer"] < plan["asking_price"]
    assert plan["maximum_safe_price"] >= plan["expected_closing_price"]
    assert "message" in plan["suggested_message"].lower() or len(plan["suggested_message"]) > 40


def test_profit_and_chat():
    profit = profit_calc(buy_price=75000, expected_sell=80000, travel=300)
    assert profit["net_profit"] == 4700
    assert profit["break_even_price"] == 75300
    chat = chat_answer("Can I buy this S25 Ultra?")
    assert chat["structured"] is not None
    assert "Galaxy S25 Ultra" in chat["reply"] or "S25" in chat["reply"]


def test_dashboard():
    dash = market_dashboard()
    assert len(dash["trending"]) >= 5
    assert len(dash["highest_margin"]) >= 1
