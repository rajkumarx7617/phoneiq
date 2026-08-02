export type Phone = {
  id: string;
  brand: string;
  model: string;
  ram: string;
  storage: string;
  chipset: string;
  base_market: number;
  demand: number;
  liquidity: number;
  trend: "up" | "down" | "flat";
  avg_sell_days: number;
  variants: string[];
  preferred_variant: string;
};

export type AnalyzeResult = {
  phone: {
    id: string;
    brand: string;
    model: string;
    ram: string;
    storage: string;
    chipset: string;
    launch_price: number;
    preferred_variant: string;
    variants: string[];
  };
  inputs: {
    asking_price: number;
    condition: string;
    battery_health: number;
    warranty_months: number;
    variant: string;
    city: string | null;
  };
  pricing: {
    market_median: number;
    weighted_average: number;
    simple_average: number;
    dealer_buying_price: number;
    cashify_price: number;
    retail_selling_price: number;
    quick_sale_price: number;
    recommended_buy_price: number;
    maximum_safe_buy_price: number;
    maximum_profit_buy_price: number;
    expected_selling_price: number;
    expected_profit: number;
    expected_profit_at_recommended: number;
    price_range: { low: number; high: number };
  };
  scores: {
    demand: number;
    liquidity: number;
    risk: number;
    resale_score: number;
    market_heat: string;
    sell_probability: number;
    avg_selling_days: number;
    supply_index: number;
    trend: string;
  };
  decision: {
    action: string;
    color: string;
    reasons: string[];
  };
  sources: Record<string, { count: number; median: number; min: number; max: number }>;
  by_city: { city: string; median: number; count: number }[];
  listing_count: number;
  sample_listings: Record<string, unknown>[];
};

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  phones: () => req<Phone[]>("/api/phones"),
  analyze: (body: Record<string, unknown>) =>
    req<AnalyzeResult>("/api/analyze", { method: "POST", body: JSON.stringify(body) }),
  history: (phoneId: string, range = "30d") =>
    req<{
      points: { date: string; price: number; listings: number }[];
      highest: number;
      lowest: number;
      average: number;
      current: number;
      trend: string;
      change: number;
      range: string;
    }>(`/api/history/${phoneId}?range=${range}`),
  forecast: (phoneId: string) =>
    req<{
      current_price: number;
      forecast: { days: number; price: number; confidence: number }[];
      confidence: number;
    }>(`/api/forecast/${phoneId}`),
  trends: () => req<Record<string, unknown>[]>("/api/trends"),
  negotiate: (body: Record<string, unknown>) =>
    req<{
      asking_price: number;
      recommended_opening_offer: number;
      expected_closing_price: number;
      maximum_safe_price: number;
      negotiation_probability: number;
      suggested_message: string;
      seller_type: string;
      tips: string[];
    }>("/api/negotiate", { method: "POST", body: JSON.stringify(body) }),
  profit: (body: Record<string, unknown>) =>
    req<{
      buy_price: number;
      expected_sell: number;
      total_cost: number;
      costs: Record<string, number>;
      net_profit: number;
      roi_percent: number;
      margin_percent: number;
      break_even_price: number;
    }>("/api/profit", { method: "POST", body: JSON.stringify(body) }),
  marketDashboard: () => req<Record<string, unknown[]>>("/api/dashboard/market"),
  dealerDashboard: () =>
    req<{
      inventory: Record<string, unknown>[];
      summary: Record<string, number>;
      fast_selling: Record<string, unknown>[];
      dead_stock: Record<string, unknown>[];
    }>("/api/dashboard/dealer"),
  chat: (message: string) =>
    req<{ reply: string; structured: AnalyzeResult | null }>("/api/chat", {
      method: "POST",
      body: JSON.stringify({ message }),
    }),
  alerts: () =>
    req<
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
    >("/api/alerts"),
  camera: (damage_hints: string[]) =>
    req<{
      condition_score: number;
      issues: string[];
      estimated_repair_cost: number;
      recommendation: string;
    }>("/api/camera", { method: "POST", body: JSON.stringify({ damage_hints }) }),
  variant: (phone_id: string, variant: string) =>
    req<Record<string, unknown>>("/api/variant", {
      method: "POST",
      body: JSON.stringify({ phone_id, variant }),
    }),
  sellerIntel: (body: Record<string, unknown>) =>
    req<{
      profile: string;
      risk_level: string;
      flags: string[];
      fake_bill_probability: number;
    }>("/api/seller-intel", { method: "POST", body: JSON.stringify(body) }),
  inspection: () => req<{ checks: string[] }>("/api/inspection"),
};
