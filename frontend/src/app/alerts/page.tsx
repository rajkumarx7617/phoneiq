"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { inr } from "@/lib/utils";
import { SectionTitle } from "@/components/ui";
import { Bell } from "lucide-react";

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<
    {
      id: string;
      model: string;
      threshold: number;
      current_market: number;
      recommended_buy: number;
      triggered: boolean;
      distance: number;
      active: boolean;
    }[]
  >([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.alerts().then(setAlerts).catch((e) => setError(e.message));
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <SectionTitle
        eyebrow="Smart alerts"
        title="Ping me when the price is right"
        description="Watch thresholds on S25 Ultra, iPhone 16 Pro, Pixel 10, OnePlus 15, iQOO 15, and more."
      />

      {error ? <p className="text-[var(--danger)]">{error}</p> : null}

      <div className="space-y-3">
        {alerts.map((a) => (
          <div
            key={a.id}
            className={`flex flex-col gap-3 rounded-2xl border px-4 py-4 sm:flex-row sm:items-center sm:justify-between ${
              a.triggered
                ? "border-[rgba(30,200,165,0.45)] bg-[rgba(30,200,165,0.08)]"
                : "border-[var(--line)] bg-[rgba(13,26,36,0.45)]"
            }`}
          >
            <div className="flex items-start gap-3">
              <Bell
                className={`mt-0.5 h-5 w-5 ${
                  a.triggered ? "text-[var(--brand)]" : "text-[var(--muted)]"
                }`}
              />
              <div>
                <div className="font-display font-semibold">{a.model}</div>
                <div className="mt-1 text-sm text-[var(--muted)]">
                  Alert below {inr(a.threshold)} · Market now {inr(a.current_market)} · Rec buy{" "}
                  {inr(a.recommended_buy)}
                </div>
              </div>
            </div>
            <div className="text-sm font-semibold">
              {a.triggered ? (
                <span className="text-[var(--brand)]">TRIGGERED</span>
              ) : (
                <span className="font-mono-num text-[var(--muted)]">
                  {inr(a.distance)} above target
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
