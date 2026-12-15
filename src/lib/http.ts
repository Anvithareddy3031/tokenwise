import { createHash, randomBytes } from "node:crypto";

export function clientIpHash(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = fwd || req.headers.get("x-real-ip") || "unknown";
  // Hashed with a salt so raw IPs are never stored in the rate-limit table.
  return createHash("sha256").update(`${process.env.IP_HASH_SALT ?? "dev"}:${ip}`).digest("hex").slice(0, 24);
}

const ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";
export function newReportId(): string {
  const bytes = randomBytes(10);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

export function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

/** Reject oversized bodies before parsing. */
export async function readJson(req: Request, maxBytes = 20_000): Promise<unknown> {
  const text = await req.text();
  if (text.length > maxBytes) throw new Error("too_large");
  return JSON.parse(text);
}
