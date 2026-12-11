export function naira(kobo: number, opts: { decimals?: boolean } = {}) {
  const value = kobo / 100;
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: opts.decimals === false ? 0 : 2,
    maximumFractionDigits: opts.decimals === false ? 0 : 2,
  }).format(value);
}

export function compact(n: number) {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function dateTime(d: Date | string) {
  return new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(d));
}

/** Charge in kobo for a quantity, given price per 1000 in kobo. Always rounds up. */
export function chargeFor(pricePer1000: number, quantity: number) {
  return Math.ceil((pricePer1000 * quantity) / 1000);
}

export const PLATFORMS = ["Instagram", "TikTok", "YouTube", "Facebook", "X (Twitter)", "Telegram", "WhatsApp", "Spotify", "Other"] as const;

/** Guess platform from a supplier category name. */
export function detectPlatform(category: string) {
  const c = category.toLowerCase();
  if (c.includes("instagram") || c.includes(" ig ")) return "Instagram";
  if (c.includes("tiktok")) return "TikTok";
  if (c.includes("youtube")) return "YouTube";
  if (c.includes("facebook") || c.includes(" fb ")) return "Facebook";
  if (c.includes("twitter") || /\bx\b/.test(c)) return "X (Twitter)";
  if (c.includes("telegram")) return "Telegram";
  if (c.includes("whatsapp")) return "WhatsApp";
  if (c.includes("spotify")) return "Spotify";
  return "Other";
}
