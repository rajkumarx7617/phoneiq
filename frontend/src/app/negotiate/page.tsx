"use client";

import { useEffect, useState } from "react";
import { api, type Phone } from "@/lib/api";
import { inr } from "@/lib/utils";
import { Metric, SectionTitle } from "@/components/ui";

export default function NegotiatePage() {
  const [phones, setPhones] = useState<Phone[]>([]);
  const [phoneId, setPhoneId] = useState("");
  const [asking, setAsking] = useState(82000);
  const [condition, setCondition] = useState("Excellent");
  const [sellerType, setSellerType] = useState("Customer");
  const [result, setResult] = useState<{
    recommended_opening_offer: number;
    expected_closing_price: number;
    maximum_safe_price: number;
    negotiation_probability: number;
    suggested_message: string;
    tips: string[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.phones().then((p) => {
      setPhones(p);
      if (p[0]) {
        setPhoneId(p[0].id);
        setAsking(p[0].base_market);
      }
    });
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await api.negotiate({
        phone_id: phoneId,
        asking_price: asking,
        condition,
        seller_type: sellerType,
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <SectionTitle
        eyebrow="Negotiation AI"
        title="Open low. Close safe."
        description="Opening offer, expected close, max safe price, and a message you can send the seller."
      />

      <form
        onSubmit={onSubmit}
        className="grid gap-4 rounded-2xl border border-[var(--line)] bg-[rgba(13,26,36,0.55)] p-5 sm:grid-cols-2"
      >
        <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
          <span className="text-[var(--muted)]">Phone</span>
          <select value={phoneId} onChange={(e) => setPhoneId(e.target.value)}>
            {phones.map((p) => (
              <option key={p.id} value={p.id}>
                {p.brand} {p.model}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-[var(--muted)]">Seller asking</span>
          <input
            type="number"
            className="font-mono-num"
            value={asking}
            onChange={(e) => setAsking(Number(e.target.value))}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-[var(--muted)]">Seller type</span>
          <select value={sellerType} onChange={(e) => setSellerType(e.target.value)}>
            <option>Customer</option>
            <option>Dealer</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-[var(--muted)]">Condition</span>
          <select value={condition} onChange={(e) => setCondition(e.target.value)}>
            <option>Like New</option>
            <option>Excellent</option>
            <option>Good</option>
            <option>Fair</option>
          </select>
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-[var(--brand)] px-5 py-3 text-sm font-bold text-[#042018]"
          >
            {loading ? "Calculating…" : "Get negotiation plan"}
          </button>
        </div>
      </form>

      {error ? <p className="mt-4 text-[var(--danger)]">{error}</p> : null}

      {result ? (
        <div className="mt-10 space-y-8 animate-rise">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="Opening offer" value={inr(result.recommended_opening_offer)} />
            <Metric label="Expected close" value={inr(result.expected_closing_price)} />
            <Metric label="Max safe" value={inr(result.maximum_safe_price)} />
            <Metric label="Success odds" value={`${result.negotiation_probability}%`} />
          </div>

          <div>
            <h3 className="mb-2 font-display text-lg font-semibold">Suggested message</h3>
            <div className="rounded-2xl border border-[var(--line)] bg-[rgba(7,16,24,0.65)] p-4 text-sm leading-relaxed text-[var(--muted)]">
              {result.suggested_message}
            </div>
            <button
              type="button"
              className="mt-3 text-sm font-semibold text-[var(--brand)]"
              onClick={() => navigator.clipboard.writeText(result.suggested_message)}
            >
              Copy message
            </button>
          </div>

          <div>
            <h3 className="mb-2 font-display text-lg font-semibold">Tips</h3>
            <ul className="space-y-2 text-sm text-[var(--muted)]">
              {result.tips.map((t) => (
                <li key={t}>• {t}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
