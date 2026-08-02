"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { inr } from "@/lib/utils";
import { Metric, SectionTitle } from "@/components/ui";

export default function DealerPage() {
  const [data, setData] = useState<{
    inventory: Record<string, unknown>[];
    summary: Record<string, number>;
    fast_selling: Record<string, unknown>[];
    dead_stock: Record<string, unknown>[];
  } | null>(null);
  const [checks, setChecks] = useState<string[]>([]);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [camera, setCamera] = useState<{
    condition_score: number;
    issues: string[];
    estimated_repair_cost: number;
    recommendation: string;
  } | null>(null);
  const [hints, setHints] = useState("");

  useEffect(() => {
    api.dealerDashboard().then(setData);
    api.inspection().then((r) => {
      setChecks(r.checks);
      setChecked(Object.fromEntries(r.checks.map((c) => [c, false])));
    });
  }, []);

  async function runCamera() {
    const damage_hints = hints
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const res = await api.camera(damage_hints);
    setCamera(res);
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 text-[var(--muted)] sm:px-6">
        Loading dealer dashboard…
      </div>
    );
  }

  const s = data.summary;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <SectionTitle
        eyebrow="Dealer dashboard"
        title="Inventory, margin, dead stock"
        description="Track capital tied up, pending deals, and units that aren't moving."
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="In stock" value={String(s.units_in_stock)} />
        <Metric label="Pending deals" value={String(s.pending_deals)} />
        <Metric label="Completed" value={String(s.completed_deals)} />
        <Metric label="Dead inventory" value={String(s.dead_inventory)} />
        <Metric label="Capital tied" value={inr(s.capital_tied)} />
        <Metric label="Realized profit" value={inr(s.realized_profit)} />
        <Metric label="Expected profit" value={inr(s.expected_profit)} />
        <Metric label="Avg margin" value={`${s.average_margin_percent}%`} />
      </div>

      <div className="mt-12">
        <h3 className="mb-3 font-display text-lg font-semibold">Inventory</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-[var(--muted)]">
              <tr>
                <th className="pb-2 font-medium">Model</th>
                <th className="pb-2 font-medium">Buy</th>
                <th className="pb-2 font-medium">Expected / sold</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium">Days</th>
                <th className="pb-2 font-medium">City</th>
              </tr>
            </thead>
            <tbody>
              {data.inventory.map((i) => (
                <tr key={String(i.id)} className="border-t border-[var(--line)]">
                  <td className="py-2.5">{String(i.model)}</td>
                  <td className="py-2.5 font-mono-num">{inr(Number(i.buy_price))}</td>
                  <td className="py-2.5 font-mono-num">
                    {inr(Number(i.sold_price ?? i.expected_sell))}
                  </td>
                  <td className="py-2.5 capitalize">{String(i.status).replace("_", " ")}</td>
                  <td className="py-2.5 font-mono-num">{String(i.days_held)}</td>
                  <td className="py-2.5 text-[var(--muted)]">{String(i.city)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        <div>
          <h3 className="mb-3 font-display text-lg font-semibold">Inspection checklist</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {checks.map((c) => (
              <label
                key={c}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-sm"
              >
                <input
                  type="checkbox"
                  checked={!!checked[c]}
                  onChange={(e) => setChecked((prev) => ({ ...prev, [c]: e.target.checked }))}
                  className="accent-[var(--brand)]"
                />
                {c}
              </label>
            ))}
          </div>
          <p className="mt-3 text-sm text-[var(--muted)]">
            Checked {Object.values(checked).filter(Boolean).length}/{checks.length}
          </p>
        </div>

        <div>
          <h3 className="mb-3 font-display text-lg font-semibold">Camera AI (demo)</h3>
          <p className="mb-3 text-sm text-[var(--muted)]">
            Enter damage hints (comma-separated): scratch, crack, dent, burn, dead pixel, lens, back
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              className="flex-1"
              value={hints}
              onChange={(e) => setHints(e.target.value)}
              placeholder="e.g. scratch, lens"
            />
            <button
              type="button"
              onClick={runCamera}
              className="rounded-xl bg-[var(--brand)] px-4 py-2.5 text-sm font-bold text-[#042018]"
            >
              Assess
            </button>
          </div>
          {camera ? (
            <div className="mt-4 space-y-2 text-sm">
              <p>
                Condition score:{" "}
                <span className="font-mono-num font-semibold">{camera.condition_score}/100</span>
              </p>
              <p>
                Estimated repair:{" "}
                <span className="font-mono-num">{inr(camera.estimated_repair_cost)}</span>
              </p>
              <p className="text-[var(--muted)]">{camera.recommendation}</p>
              <ul className="text-[var(--muted)]">
                {camera.issues.map((i) => (
                  <li key={i}>• {i}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
