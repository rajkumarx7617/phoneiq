"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { inr } from "@/lib/utils";
import { SectionTitle } from "@/components/ui";

type Row = {
  phone_id: string;
  brand: string;
  model: string;
  market_price: number;
  recommended_buy: number;
  expected_profit: number;
  demand: number;
  liquidity: number;
  avg_sell_days: number;
  trend: string;
  supply_index: number;
  price_change_7d: number;
  resale_score: number;
  decision: string;
};

function Table({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div>
      <h3 className="mb-3 font-display text-lg font-semibold">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-[var(--muted)]">
            <tr>
              <th className="pb-2 font-medium">Model</th>
              <th className="pb-2 font-medium">Market</th>
              <th className="pb-2 font-medium">Buy ≤</th>
              <th className="pb-2 font-medium">Profit</th>
              <th className="pb-2 font-medium">Demand</th>
              <th className="pb-2 font-medium">7d Δ</th>
              <th className="pb-2 font-medium">Call</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.phone_id + title} className="border-t border-[var(--line)]">
                <td className="py-2.5">
                  <Link href="/analyze" className="hover:text-[var(--brand)]">
                    {r.brand} {r.model}
                  </Link>
                </td>
                <td className="py-2.5 font-mono-num">{inr(r.market_price)}</td>
                <td className="py-2.5 font-mono-num">{inr(r.recommended_buy)}</td>
                <td className="py-2.5 font-mono-num text-[var(--brand)]">
                  {inr(r.expected_profit)}
                </td>
                <td className="py-2.5 font-mono-num">{r.demand}</td>
                <td
                  className={`py-2.5 font-mono-num ${
                    r.price_change_7d >= 0 ? "text-[var(--brand)]" : "text-[var(--danger)]"
                  }`}
                >
                  {r.price_change_7d >= 0 ? "+" : ""}
                  {inr(r.price_change_7d)}
                </td>
                <td className="py-2.5 text-xs font-semibold tracking-wide">
                  {r.decision}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function MarketPage() {
  const [data, setData] = useState<Record<string, Row[]> | null>(null);
  const [trends, setTrends] = useState<Record<string, unknown>[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.marketDashboard(), api.trends()])
      .then(([dash, tr]) => {
        setData(dash as Record<string, Row[]>);
        setTrends(tr);
      })
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <SectionTitle
        eyebrow="Market analytics"
        title="Where the margin is today"
        description="Trending devices, highest margins, fastest sellers, price drops, and inventory gaps."
      />

      {error ? <p className="text-[var(--danger)]">{error}</p> : null}

      {trends.length > 0 ? (
        <div className="mb-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trends.slice(0, 6).map((t) => (
            <div
              key={String(t.phone_id)}
              className="rounded-2xl border border-[var(--line)] bg-[rgba(13,26,36,0.45)] p-4"
            >
              <div className="font-display font-semibold">{String(t.model)}</div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <div className="text-xs text-[var(--muted)]">Demand</div>
                  <div className="capitalize">{String(t.demand)} ↑</div>
                </div>
                <div>
                  <div className="text-xs text-[var(--muted)]">Supply</div>
                  <div className="capitalize">{String(t.supply)}</div>
                </div>
                <div>
                  <div className="text-xs text-[var(--muted)]">7d price</div>
                  <div className="font-mono-num">
                    {Number(t.average_price_change) >= 0 ? "+" : ""}
                    {inr(Number(t.average_price_change))}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[var(--muted)]">Timing</div>
                  <div>
                    {t.good_time_to_buy ? "Buy window" : t.good_time_to_sell ? "Sell window" : "Hold"}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {data ? (
        <div className="space-y-12">
          <Table title="Top trending" rows={data.trending?.slice(0, 10) || []} />
          <Table title="Highest margin" rows={data.highest_margin || []} />
          <Table title="Fastest selling" rows={data.fastest_selling || []} />
          <Table title="Most price drops" rows={data.most_price_drops || []} />
          <Table title="Lowest inventory" rows={data.lowest_inventory || []} />
          <Table title="Best phones to invest in" rows={data.best_to_invest || []} />
        </div>
      ) : !error ? (
        <p className="text-[var(--muted)]">Loading market intelligence…</p>
      ) : null}
    </div>
  );
}
