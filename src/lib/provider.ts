import "server-only";

/**
 * Client for the standard SMM panel "API v2" used by most wholesale suppliers
 * (JustAnotherPanel, Peakerr, SMMKings and others). Everything is a POST with
 * form fields: key, action, ...
 */

export type ProviderService = {
  service: number | string;
  name: string;
  type: string;
  category: string;
  rate: string | number;
  min: string | number;
  max: string | number;
  refill?: boolean;
  cancel?: boolean;
  description?: string;
};

export type ProviderStatus = {
  charge?: string;
  start_count?: string | number;
  status?: string;
  remains?: string | number;
  currency?: string;
  error?: string;
};

async function call<T>(action: string, params: Record<string, string | number> = {}): Promise<T> {
  const url = process.env.PROVIDER_API_URL;
  const key = process.env.PROVIDER_API_KEY;
  if (!url || !key) throw new Error("Supplier API is not configured (PROVIDER_API_URL / PROVIDER_API_KEY).");

  const body = new URLSearchParams({ key, action });
  for (const [k, v] of Object.entries(params)) body.set(k, String(v));

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Supplier HTTP ${res.status}`);
  const data = await res.json();
  if (data && typeof data === "object" && "error" in data && !Array.isArray(data) && action !== "status") {
    throw new Error(String(data.error));
  }
  return data as T;
}

export const provider = {
  services: () => call<ProviderService[]>("services"),
  balance: () => call<{ balance: string; currency: string }>("balance"),
  addOrder: (service: number, link: string, quantity: number) =>
    call<{ order: number }>("add", { service, link, quantity }),
  /** Up to 100 order ids per call. */
  statuses: (ids: number[]) => call<Record<string, ProviderStatus>>("status", { orders: ids.join(",") }),
  refill: (order: number) => call<{ refill: number }>("refill", { order }),
};

export function mapStatus(s?: string) {
  switch ((s || "").toLowerCase()) {
    case "pending":
      return "PROCESSING" as const;
    case "in progress":
    case "processing":
      return "IN_PROGRESS" as const;
    case "completed":
      return "COMPLETED" as const;
    case "partial":
      return "PARTIAL" as const;
    case "canceled":
    case "cancelled":
      return "CANCELED" as const;
    default:
      return null;
  }
}
