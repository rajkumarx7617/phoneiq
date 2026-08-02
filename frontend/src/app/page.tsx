"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BrainCircuit,
  ChartLine,
  Handshake,
  ShieldAlert,
  Timer,
  TrendingUp,
} from "lucide-react";

const fade = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
};

export default function HomePage() {
  return (
    <div>
      {/* Hero — one composition, brand first, full-bleed atmosphere */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 grid-fade opacity-60" />
        <div className="pointer-events-none absolute -right-24 top-10 h-[420px] w-[420px] rounded-full bg-[rgba(30,200,165,0.12)] blur-3xl" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-[320px] w-[320px] rounded-full bg-[rgba(56,120,180,0.15)] blur-3xl" />

        <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col justify-center px-4 py-16 sm:px-6 lg:py-20">
          <motion.div
            className="max-w-3xl"
            initial="initial"
            animate="animate"
            transition={{ staggerChildren: 0.12 }}
          >
            <motion.div variants={fade} transition={{ duration: 0.6 }} className="mb-6">
              <span className="font-display text-5xl font-extrabold tracking-tight sm:text-6xl md:text-7xl">
                PhoneIQ <span className="text-[var(--brand)]">AI</span>
              </span>
            </motion.div>

            <motion.h1
              variants={fade}
              transition={{ duration: 0.65 }}
              className="font-display text-2xl font-semibold leading-snug tracking-tight text-[var(--ink)] sm:text-3xl md:text-4xl"
            >
              Not “what is this phone worth?” —
              <span className="block text-[var(--muted)]">
                “Can I make ₹5,000 profit in 7 days?”
              </span>
            </motion.h1>

            <motion.p
              variants={fade}
              transition={{ duration: 0.65 }}
              className="mt-5 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg"
            >
              Profit prediction for mobile resellers. Market median, max safe buy,
              demand, liquidity, and a clear Buy / Negotiate / Skip call.
            </motion.p>

            <motion.div
              variants={fade}
              transition={{ duration: 0.65 }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link
                href="/analyze"
                className="animate-pulse-ring inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-5 py-3 text-sm font-bold text-[#042018] transition hover:brightness-110"
              >
                Analyze a phone <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/market"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[rgba(13,26,36,0.55)] px-5 py-3 text-sm font-semibold text-[var(--ink)] transition hover:border-[rgba(30,200,165,0.35)]"
              >
                Open market dashboard
              </Link>
            </motion.div>
          </motion.div>

          <motion.div
            className="mt-14 grid max-w-4xl gap-6 sm:grid-cols-3"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.7 }}
          >
            {[
              { k: "Recommended buy", v: "₹75,500", s: "S25 Ultra example" },
              { k: "Expected profit", v: "₹3,500–5,000", s: "Within a week" },
              { k: "Sell probability", v: "94%", s: "Avg 3.2 days" },
            ].map((m) => (
              <div key={m.k} className="border-l border-[rgba(30,200,165,0.35)] pl-4">
                <div className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">{m.k}</div>
                <div className="mt-1 font-mono-num text-2xl font-semibold">{m.v}</div>
                <div className="mt-1 text-xs text-[var(--muted)]">{m.s}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--brand)]">
            Why traders use it
          </div>
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            OLX shows listings. PhoneIQ shows the trade.
          </h2>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: BrainCircuit,
              title: "Resale Score",
              body: "30% demand, 20% trend, 15% supply ratio, 15% listing age, 10% condition, 10% warranty + variant.",
            },
            {
              icon: ChartLine,
              title: "Price engine",
              body: "Median, weighted average, dealer buy, Cashify floor, quick-sale, max safe and max profit buy.",
            },
            {
              icon: Handshake,
              title: "Negotiation AI",
              body: "Opening offer, expected close, max safe price, success probability, and a ready message.",
            },
            {
              icon: TrendingUp,
              title: "Trend & forecast",
              body: "7–90 day price paths with confidence, plus buy/sell timing signals.",
            },
            {
              icon: Timer,
              title: "Liquidity score",
              body: "How fast it will move — not just what it might sell for someday.",
            },
            {
              icon: ShieldAlert,
              title: "Seller & variant intel",
              body: "Dealer vs customer, scam risk, Indian/US/Dubai variants, carrier locks.",
            },
          ].map((f) => (
            <div key={f.title} className="group">
              <f.icon className="mb-3 h-6 w-6 text-[var(--brand)]" />
              <h3 className="font-display text-xl font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-[var(--line)] bg-[rgba(13,26,36,0.45)]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Run your next deal through the engine
            </h2>
            <p className="mt-2 text-[var(--muted)]">
              Paste an asking price. Get Buy / Negotiate / Skip in seconds.
            </p>
          </div>
          <Link
            href="/analyze"
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand)] px-5 py-3 text-sm font-bold text-[#042018]"
          >
            Start analysis <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
