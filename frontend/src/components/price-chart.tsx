"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { inr } from "@/lib/utils";

export function PriceHistoryChart({
  data,
}: {
  data: { date: string; price: number }[];
}) {
  const slim = data.map((d) => ({
    ...d,
    label: d.date.slice(5),
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={slim} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1ec8a5" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#1ec8a5" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(232,241,244,0.06)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "#8aa0ad", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            minTickGap={28}
          />
          <YAxis
            tick={{ fill: "#8aa0ad", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${Math.round(v / 1000)}k`}
            width={42}
          />
          <Tooltip
            contentStyle={{
              background: "#0d1a24",
              border: "1px solid rgba(232,241,244,0.12)",
              borderRadius: 12,
            }}
            labelStyle={{ color: "#8aa0ad" }}
            formatter={(value) => [inr(Number(value)), "Price"]}
          />
          <Area
            type="monotone"
            dataKey="price"
            stroke="#1ec8a5"
            strokeWidth={2.25}
            fill="url(#priceFill)"
            dot={false}
            activeDot={{ r: 4, fill: "#1ec8a5" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
