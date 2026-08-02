"use client";

import { useState } from "react";
import { api, type AnalyzeResult } from "@/lib/api";
import { inr } from "@/lib/utils";
import { DecisionBadge, SectionTitle } from "@/components/ui";

type Msg = { role: "user" | "ai"; text: string; structured?: AnalyzeResult | null };

export default function ChatPage() {
  const [input, setInput] = useState("Can I buy this S25 Ultra?");
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "ai",
      text: "Ask about any model — market price, recommended buy, profit, demand, and whether to buy.",
    },
  ]);
  const [loading, setLoading] = useState(false);

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    const message = input.trim();
    if (!message) return;
    setInput("");
    setMsgs((m) => [...m, { role: "user", text: message }]);
    setLoading(true);
    try {
      const res = await api.chat(message);
      setMsgs((m) => [...m, { role: "ai", text: res.reply, structured: res.structured }]);
    } catch (err) {
      setMsgs((m) => [
        ...m,
        {
          role: "ai",
          text: err instanceof Error ? err.message : "Chat failed",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col px-4 py-10 sm:px-6">
      <SectionTitle
        eyebrow="AI chat"
        title="Ask like a trader"
        description='Try “Can I buy this S26 Ultra?” or “Negotiate iPhone 16 Pro at 95k”.'
      />

      <div className="flex min-h-[420px] flex-col rounded-2xl border border-[var(--line)] bg-[rgba(13,26,36,0.55)]">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {msgs.map((m, i) => (
            <div
              key={i}
              className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                m.role === "user"
                  ? "ml-auto bg-[rgba(30,200,165,0.15)] text-[var(--ink)]"
                  : "bg-[rgba(7,16,24,0.7)] text-[var(--muted)]"
              }`}
            >
              <div className="whitespace-pre-wrap">{m.text.replace(/\*\*/g, "")}</div>
              {m.structured ? (
                <div className="mt-3 border-t border-[var(--line)] pt-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="font-display text-[var(--ink)]">
                      {m.structured.phone.brand} {m.structured.phone.model}
                    </span>
                    <DecisionBadge action={m.structured.decision.action} />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                    <div>
                      <div className="text-[var(--muted)]">Market</div>
                      <div className="font-mono-num text-[var(--ink)]">
                        {inr(m.structured.pricing.market_median)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[var(--muted)]">Buy</div>
                      <div className="font-mono-num text-[var(--ink)]">
                        {inr(m.structured.pricing.recommended_buy_price)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[var(--muted)]">Profit</div>
                      <div className="font-mono-num text-[var(--ink)]">
                        {inr(m.structured.pricing.expected_profit_at_recommended)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[var(--muted)]">Sell time</div>
                      <div className="font-mono-num text-[var(--ink)]">
                        {m.structured.scores.avg_selling_days}d
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          ))}
          {loading ? (
            <div className="text-sm text-[var(--muted)]">Thinking through the market…</div>
          ) : null}
        </div>

        <form onSubmit={send} className="flex gap-2 border-t border-[var(--line)] p-3">
          <input
            className="flex-1"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about a phone deal…"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-bold text-[#042018]"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
