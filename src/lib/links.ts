/**
 * Puts links into the form suppliers handle best.
 * YouTube Shorts, youtu.be and mobile links become https://www.youtube.com/watch?v=ID,
 * and tracking parameters (feature=share, si=...) are dropped.
 */
export function normalizeLink(raw: string): string {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return raw.trim();
  }
  const host = url.hostname.replace(/^(www\.|m\.|music\.)/, "");
  const id = /^[A-Za-z0-9_-]{11}$/;

  if (host === "youtu.be") {
    const v = url.pathname.split("/")[1];
    if (v && id.test(v)) return `https://www.youtube.com/watch?v=${v}`;
  }
  if (host === "youtube.com") {
    const [, kind, v] = url.pathname.split("/");
    if ((kind === "shorts" || kind === "live" || kind === "embed") && v && id.test(v)) {
      return `https://www.youtube.com/watch?v=${v}`;
    }
    const w = url.searchParams.get("v");
    if (url.pathname === "/watch" && w && id.test(w)) return `https://www.youtube.com/watch?v=${w}`;
  }
  for (const p of ["feature", "si", "igsh", "igshid", "utm_source", "utm_medium", "utm_campaign"]) url.searchParams.delete(p);
  return url.toString();
}

/** Supplier services we don't want to sell: YouTube services that drop and aren't refilled. */
export function isLowQualityService(platform: string, name: string): boolean {
  return platform === "YouTube" && (/drop rate/i.test(name) || /refill:\s*no\b/i.test(name));
}
