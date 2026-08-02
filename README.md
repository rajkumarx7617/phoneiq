# PhoneIQ AI

**AI-powered used smartphone price estimator & resale intelligence for mobile traders.**

The goal is not “What is this phone worth?” — it is:

> **If I buy this phone today, can I make ₹5,000 profit within 7 days?**

## Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js, React, TypeScript, Tailwind CSS, Recharts, Framer Motion |
| Backend | FastAPI (Python), Pydantic |
| AI engine | Deterministic resale scoring + negotiation/forecast heuristics (OpenAI-ready) |

## Features

- **Price engine** — market median, weighted average, dealer buy, Cashify floor, quick-sale, max safe / max profit buy, expected sell & profit
- **Resale Score** — demand 30%, trend 20%, supply ratio 15%, listing age 15%, condition 10%, warranty 5%, variant 5% → Buy / Negotiate / Skip
- **Trend & history** — 7D / 1M / 3M / 6M / 1Y charts, 7–90 day forecast
- **Negotiation AI** — opening offer, expected close, max safe, success odds, suggested message
- **Profit calculator** — repair, travel, commission, accessories → net profit, ROI, break-even
- **Market dashboard** — trending, highest margin, fastest selling, price drops, low inventory
- **Dealer dashboard** — inventory, pending/completed deals, dead stock, inspection checklist, camera AI demo
- **Seller & variant intel** — dealer/customer risk, Indian/US/Dubai/etc. variants
- **AI chat** — natural-language deal questions
- **Smart alerts** — threshold watches on key models

## Quick start

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API docs: http://127.0.0.1:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://127.0.0.1:3000

The Next.js app proxies `/api/*` to the FastAPI server (`API_ORIGIN`, default `http://127.0.0.1:8000`).

### One-shot

```bash
./scripts/dev.sh
```

## Data sources (architecture)

Primary: OLX, Facebook Marketplace, Cashify, Flipkart/Amazon Exchange, Quikr, local dealers, WhatsApp uploads.  
Secondary: YouTube, Reddit, X, Telegram, Google Shopping.

This MVP ships with a **seeded multi-marketplace market simulator** so the full decision pipeline works offline. Swap the seed layer for live scrapers/APIs where permitted.

## Resale Score

```
Resale Score =
  30% demand + 20% price trend + 15% supply vs demand
  + 15% listing age + 10% condition + 5% warranty + 5% variant
```

- 🟢 Buy  
- 🟡 Negotiate / Wait  
- 🔴 Skip  

## Project layout

```
backend/app/
  main.py              # FastAPI routes
  data/market_seed.py  # Phone catalog + listing generator
  services/price_engine.py
frontend/src/app/      # Landing, analyze, market, negotiate, profit, dealer, chat, alerts
```

## License

Proprietary — built as a product prototype for PhoneIQ AI.
