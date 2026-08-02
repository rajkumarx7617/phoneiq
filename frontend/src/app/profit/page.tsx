"use client";

import { useEffect, useState } from "react";
import { api, type Phone } from "@/lib/api";
import { inr } from "@/lib/utils";
import { Metric, SectionTitle } from "@/components/ui";

export default function ProfitPage() {
  const [phones, setPhones] = useState<Phone[]>([]);
  const [phoneId, setPhoneId] = useState("");
  const [buy, setBuy] = useState(75500);
  const [sell, setSell] = useState<number | "">("");
  const [repair, setRepair] = useState(0);
  const [travel, setTravel] = useState(200);
  const [commission, setCommission] = useState(0);
  const [accessories, setAccessories] = useState(0);
  const [result, setResult] = useState<{
    expected_sell: number;
    total_cost: number;
    net_profit: number;
    roi_percent: number;
    margin_percent: number;
    break_even_price: number;
  } | null>(null);

  useEffect(() => {
    api.phones().then((p) => {
      setPhones(p);
      if (p[0]) setPhoneId(p[0].id);
    });
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const data = await api.profit({
      phone_id: phoneId || undefined,
      buy_price: buy,
      expected_sell: sell === "" ? undefined : Number(sell),
      repair_cost: repair,
      travel,
      commission,
      accessories,
    });
    setResult(data);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <SectionTitle
        eyebrow="Profit calculator"
        title="Net profit after the real costs"
        description="Buying price plus repair, travel, commission, and accessories — then ROI and break-even."
      />

      <form
        onSubmit={onSubmit}
        className="grid gap-4 rounded-2xl border border-[var(--line)] bg-[rgba(13,26,36,0.55)] p-5 sm:grid-cols-2"
      >
        <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
          <span className="text-[var(--muted)]">Phone (optional — fills expected sell)</span>
          <select value={phoneId} onChange={(e) => setPhoneId(e.target.value)}>
            {phones.map((p) => (
              <option key={p.id} value={p.id}>
                {p.brand} {p.model}
              </option>
            ))}
          </select>
        </label>
        {[
          ["Buy price", buy, setBuy],
          ["Expected sell (blank = AI)", sell, setSell],
          ["Repair", repair, setRepair],
          ["Travel", travel, setTravel],
          ["Commission", commission, setCommission],
          ["Accessories", accessories, setAccessories],
        ].map(([label, val, set]) => (
          <label key={String(label)} className="flex flex-col gap-1.5 text-sm">
            <span className="text-[var(--muted)]">{String(label)}</span>
            <input
              type="number"
              className="font-mono-num"
              value={val as number | ""}
              onChange={(e) =>
                (set as (n: number | "") => void)(
                  e.target.value === "" ? "" : Number(e.target.value)
                )
              }
            />
          </label>
        ))}
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="rounded-xl bg-[var(--brand)] px-5 py-3 text-sm font-bold text-[#042018]"
          >
            Calculate
          </button>
        </div>
      </form>

      {result ? (
        <div className="mt-10 grid gap-6 animate-rise sm:grid-cols-2">
          <Metric label="Expected sell" value={inr(result.expected_sell)} />
          <Metric label="Total cost" value={inr(result.total_cost)} />
          <Metric
            label="Net profit"
            value={inr(result.net_profit)}
            hint={result.net_profit >= 0 ? "In the green" : "Loss at this sell price"}
          />
          <Metric label="ROI" value={`${result.roi_percent}%`} />
          <Metric label="Margin" value={`${result.margin_percent}%`} />
          <Metric label="Break-even" value={inr(result.break_even_price)} />
        </div>
      ) : null}
    </div>
  );
}
