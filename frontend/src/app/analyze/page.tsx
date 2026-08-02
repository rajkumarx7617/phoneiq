"use client";

import { useEffect, useMemo, useState } from "react";
import { api, type AnalyzeResult, type Phone } from "@/lib/api";
import { inr } from "@/lib/utils";
import { DecisionBadge, Metric, ScoreBar, SectionTitle } from "@/components/ui";
import { PriceHistoryChart } from "@/components/price-chart";

const CONDITIONS = ["Like New", "Excellent", "Good", "Fair"];

export default function AnalyzePage() {
  const [phones, setPhones] = useState<Phone[]>([]);
  const [phoneId, setPhoneId] = useState("");
  const [asking, setAsking] = useState<number | "">("");
  const [condition, setCondition] = useState("Excellent");
  const [battery, setBattery] = useState(95);
  const [warranty, setWarranty] = useState(6);
  const [variant, setVariant] = useState("Indian");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [range, setRange] = useState("30d");
  const [history, setHistory] = useState<{
    points: { date: string; price: number }[];
    highest: number;
    lowest: number;
    average: number;
    current: number;
    change: number;
    trend: string;
  } | null>(null);
  const [forecast, setForecast] = useState<
    { days: number; price: number; confidence: number }[] | null
  >(null);
  const [variantInfo, setVariantInfo] = useState<Record<string, unknown> | null>(null);
  const [seller, setSeller] = useState<{
    profile: string;
    risk_level: string;
    flags: string[];
    fake_bill_probability: number;
  } | null>(null);

  useEffect(() => {
    api.phones().then((p) => {
      setPhones(p);
      if (p[0]) {
        setPhoneId(p[0].id);
        setVariant(p[0].preferred_variant);
        setAsking(p[0].base_market);
      }
    }).catch((e) => setError(e.message));
  }, []);

  const selected = useMemo(() => phones.find((p) => p.id === phoneId), [phones, phoneId]);

  async function runAnalyze(e?: React.FormEvent) {
    e?.preventDefault();
    if (!phoneId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.analyze({
        phone_id: phoneId,
        asking_price: asking === "" ? undefined : Number(asking),
        condition,
        battery_health: battery,
        warranty_months: warranty,
        variant,
      });
      setResult(data);

      const [hist, fc, vinfo, sinfo] = await Promise.all([
        api.history(phoneId, range),
        api.forecast(phoneId),
        api.variant(phoneId, variant),
        api.sellerIntel({
          seller_type: "Customer",
          price_drops: 1,
          listing_age: 4,
          bill_available: true,
          country_variant: variant,
        }),
      ]);
      setHistory(hist);
      setForecast(fc.forecast);
      setVariantInfo(vinfo);
      setSeller(sinfo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!phoneId || !result) return;
    api.history(phoneId, range).then(setHistory).catch(() => undefined);
  }, [range, phoneId, result]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <SectionTitle
        eyebrow="Deal analyzer"
        title="If I buy this today, do I profit?"
        description="Aggregates marketplace signals into market price, max buy, expected sell, scores, and a recommendation."
      />

      <form
        onSubmit={runAnalyze}
        className="grid gap-4 rounded-2xl border border-[var(--line)] bg-[rgba(13,26,36,0.55)] p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
      >
        <label className="flex flex-col gap-1.5 text-sm xl:col-span-2">
          <span className="text-[var(--muted)]">Phone model</span>
          <select
            value={phoneId}
            onChange={(e) => {
              const id = e.target.value;
              setPhoneId(id);
              const phone = phones.find((p) => p.id === id);
              if (phone) {
                setVariant(phone.preferred_variant);
                setAsking(phone.base_market);
              }
            }}
            className="w-full"
          >
            {phones.map((p) => (
              <option key={p.id} value={p.id}>
                {p.brand} {p.model} · {p.ram}/{p.storage}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-[var(--muted)]">Seller asking (₹)</span>
          <input
            type="number"
            value={asking}
            onChange={(e) => setAsking(e.target.value === "" ? "" : Number(e.target.value))}
            className="w-full font-mono-num"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-[var(--muted)]">Condition</span>
          <select value={condition} onChange={(e) => setCondition(e.target.value)} className="w-full">
            {CONDITIONS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-[var(--muted)]">Battery %</span>
          <input
            type="number"
            min={0}
            max={100}
            value={battery}
            onChange={(e) => setBattery(Number(e.target.value))}
            className="w-full font-mono-num"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-[var(--muted)]">Warranty (mo)</span>
          <input
            type="number"
            min={0}
            max={24}
            value={warranty}
            onChange={(e) => setWarranty(Number(e.target.value))}
            className="w-full font-mono-num"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-[var(--muted)]">Variant</span>
          <select value={variant} onChange={(e) => setVariant(e.target.value)} className="w-full">
            {(selected?.variants || ["Indian"]).map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>

        <div className="flex items-end sm:col-span-2 lg:col-span-3 xl:col-span-6">
          <button
            type="submit"
            disabled={loading || !phoneId}
            className="rounded-xl bg-[var(--brand)] px-5 py-3 text-sm font-bold text-[#042018] disabled:opacity-60"
          >
            {loading ? "Running engine…" : "Predict profit"}
          </button>
        </div>
      </form>

      {error ? (
        <p className="mt-4 rounded-xl border border-[rgba(232,93,93,0.35)] bg-[rgba(232,93,93,0.08)] px-4 py-3 text-sm text-[var(--danger)]">
          {error}
        </p>
      ) : null}

      {result ? (
        <div className="mt-10 space-y-10 animate-rise">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl font-bold">
                {result.phone.brand} {result.phone.model}
              </h3>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {result.phone.ram} / {result.phone.storage} · {result.phone.chipset} ·{" "}
                {result.listing_count} listings analyzed
              </p>
            </div>
            <DecisionBadge action={result.decision.action} />
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="Current market" value={inr(result.pricing.market_median)} />
            <Metric label="Recommended buy" value={inr(result.pricing.recommended_buy_price)} />
            <Metric label="Max buy" value={inr(result.pricing.maximum_safe_buy_price)} />
            <Metric
              label="Expected profit"
              value={inr(result.pricing.expected_profit)}
              hint={`At recommended buy: ${inr(result.pricing.expected_profit_at_recommended)}`}
            />
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            <div className="space-y-4">
              <h4 className="font-display text-lg font-semibold">Why this call</h4>
              <ul className="space-y-2 text-sm text-[var(--muted)]">
                {result.decision.reasons.map((r) => (
                  <li key={r} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
              <div className="grid gap-4 pt-2 sm:grid-cols-2">
                <ScoreBar label="Demand" value={result.scores.demand} />
                <ScoreBar label="Liquidity" value={result.scores.liquidity} />
                <ScoreBar label="Resale score" value={result.scores.resale_score} />
                <ScoreBar
                  label="Risk"
                  value={result.scores.risk}
                  tone={result.scores.risk > 50 ? "danger" : "warn"}
                />
              </div>
              <p className="text-sm text-[var(--muted)]">
                Market heat: <span className="text-[var(--ink)]">{result.scores.market_heat}</span>
                {" · "}
                Sell probability:{" "}
                <span className="font-mono-num text-[var(--ink)]">
                  {result.scores.sell_probability}%
                </span>
                {" · "}
                Avg sell time:{" "}
                <span className="font-mono-num text-[var(--ink)]">
                  {result.scores.avg_selling_days} days
                </span>
              </p>
            </div>

            <div>
              <h4 className="mb-3 font-display text-lg font-semibold">Price engine</h4>
              <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {[
                  ["Market median", result.pricing.market_median],
                  ["Weighted average", result.pricing.weighted_average],
                  ["Dealer buying price", result.pricing.dealer_buying_price],
                  ["Cashify floor", result.pricing.cashify_price],
                  ["Retail selling price", result.pricing.retail_selling_price],
                  ["Quick sale price", result.pricing.quick_sale_price],
                  ["Max profit buy", result.pricing.maximum_profit_buy_price],
                  ["Expected selling", result.pricing.expected_selling_price],
                ].map(([label, val]) => (
                  <div key={String(label)} className="flex items-center justify-between py-2.5 text-sm">
                    <span className="text-[var(--muted)]">{label}</span>
                    <span className="font-mono-num font-medium">{inr(Number(val))}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h4 className="font-display text-lg font-semibold">Price history</h4>
                {history ? (
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    High {inr(history.highest)} · Low {inr(history.lowest)} · Avg{" "}
                    {inr(history.average)} · Trend {history.trend} (
                    {history.change >= 0 ? "+" : ""}
                    {inr(history.change)})
                  </p>
                ) : null}
              </div>
              <div className="flex gap-1">
                {[
                  ["7d", "7D"],
                  ["30d", "1M"],
                  ["3m", "3M"],
                  ["6m", "6M"],
                  ["1y", "1Y"],
                ].map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setRange(k)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      range === k
                        ? "bg-[var(--brand)] text-[#042018]"
                        : "bg-[var(--bg-soft)] text-[var(--muted)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {history ? <PriceHistoryChart data={history.points} /> : null}
          </div>

          {forecast ? (
            <div>
              <h4 className="mb-3 font-display text-lg font-semibold">AI forecast</h4>
              <div className="grid gap-4 sm:grid-cols-5">
                {forecast.map((f) => (
                  <div key={f.days} className="border-l border-[var(--line)] pl-3">
                    <div className="text-xs text-[var(--muted)]">{f.days} days</div>
                    <div className="mt-1 font-mono-num text-xl font-semibold">{inr(f.price)}</div>
                    <div className="mt-1 text-xs text-[var(--muted)]">{f.confidence}% conf.</div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <h4 className="mb-3 font-display text-lg font-semibold">Source breakdown</h4>
              <div className="space-y-2">
                {Object.entries(result.sources).map(([src, s]) => (
                  <div
                    key={src}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="text-[var(--muted)]">
                      {src} <span className="text-[var(--ink)]/40">({s.count})</span>
                    </span>
                    <span className="font-mono-num">{inr(s.median)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              {variantInfo ? (
                <div>
                  <h4 className="mb-2 font-display text-lg font-semibold">Variant intelligence</h4>
                  <p className="text-sm text-[var(--muted)]">
                    {String(variantInfo.variant)} · Desirability{" "}
                    <span className="font-mono-num text-[var(--ink)]">
                      {String(variantInfo.desirability)}/100
                    </span>
                    {" · "}
                    {variantInfo.warranty_valid_in_india ? "India warranty OK" : "No India warranty"}
                    {" · "}
                    {variantInfo.unlocked ? "Unlocked" : "Lock risk"}
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-[var(--muted)]">
                    {(variantInfo.notes as string[]).map((n) => (
                      <li key={n}>• {n}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {seller ? (
                <div>
                  <h4 className="mb-2 font-display text-lg font-semibold">Seller intelligence</h4>
                  <p className="text-sm">
                    {seller.profile} · Risk{" "}
                    <span
                      className={
                        seller.risk_level === "High"
                          ? "text-[var(--danger)]"
                          : seller.risk_level === "Medium"
                            ? "text-[var(--warn)]"
                            : "text-[var(--brand)]"
                      }
                    >
                      {seller.risk_level}
                    </span>
                    {" · "}
                    Fake bill prob{" "}
                    <span className="font-mono-num">{seller.fake_bill_probability}%</span>
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-[var(--muted)]">
                    {seller.flags.map((f) => (
                      <li key={f}>• {f}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>

          <div>
            <h4 className="mb-3 font-display text-lg font-semibold">Sample listings</h4>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wider text-[var(--muted)]">
                  <tr>
                    <th className="pb-2 font-medium">Source</th>
                    <th className="pb-2 font-medium">City</th>
                    <th className="pb-2 font-medium">Price</th>
                    <th className="pb-2 font-medium">Condition</th>
                    <th className="pb-2 font-medium">Battery</th>
                    <th className="pb-2 font-medium">Variant</th>
                    <th className="pb-2 font-medium">Age</th>
                  </tr>
                </thead>
                <tbody>
                  {result.sample_listings.map((l) => (
                    <tr key={String(l.id)} className="border-t border-[var(--line)]">
                      <td className="py-2.5">{String(l.source)}</td>
                      <td className="py-2.5 text-[var(--muted)]">{String(l.city)}</td>
                      <td className="py-2.5 font-mono-num">{inr(Number(l.seller_price))}</td>
                      <td className="py-2.5">{String(l.condition)}</td>
                      <td className="py-2.5 font-mono-num">{String(l.battery_health)}%</td>
                      <td className="py-2.5">{String(l.country_variant)}</td>
                      <td className="py-2.5 text-[var(--muted)]">{String(l.listing_age_days)}d</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
