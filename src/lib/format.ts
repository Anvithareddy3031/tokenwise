export function usd(n: number, opts: { cents?: boolean } = {}): string {
  if (opts.cents) return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return `$${Math.round(n).toLocaleString("en-US")}`;
}
export function compact(n: number): string {
  if (n >= 1e9) return `${+(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${+(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${+(n / 1e3).toFixed(1)}K`;
  return String(n);
}
export function pct(n: number): string {
  return `${Math.round(n * 100)}%`;
}
