/**
 * Storage + abuse-protection counters.
 * Supabase (PostgREST) when SUPABASE_URL is set; in-memory otherwise (local dev / tests only:
 * in-memory state is per serverless instance, so production MUST configure Supabase).
 */
import type { ReportResult } from "./engine";
import type { Workload } from "./schema";

export interface StoredReport {
  id: string;
  workload: Workload;
  result: ReportResult;
  createdAt: string;
}

export interface LeadRow {
  email: string;
  company?: string;
  role?: string;
  spendBand?: string;
  reportId: string;
  kind: "report" | "price_alerts";
  wantsCall?: boolean;
}

export interface Store {
  /** true = allowed. Atomically counts a hit inside a fixed window. */
  rateLimit(key: string, windowSeconds: number, limit: number): Promise<boolean>;
  /** Atomically reserves `amountUsd` against today's cap. true = reserved. */
  reserveSpend(amountUsd: number, capUsd: number): Promise<boolean>;
  /** Adjust today's total after the real cost is known (may be negative). */
  adjustSpend(deltaUsd: number): Promise<void>;
  saveReport(r: StoredReport): Promise<void>;
  getReport(id: string): Promise<StoredReport | null>;
  saveLead(l: LeadRow): Promise<void>;
}

const today = () => new Date().toISOString().slice(0, 10);

// ---------- in-memory ----------
class MemoryStore implements Store {
  private hits = new Map<string, { n: number; resetAt: number }>();
  private spend = new Map<string, number>();
  private reports = new Map<string, StoredReport>();
  leads: LeadRow[] = [];

  async rateLimit(key: string, windowSeconds: number, limit: number) {
    const now = Date.now();
    const h = this.hits.get(key);
    if (!h || h.resetAt <= now) {
      this.hits.set(key, { n: 1, resetAt: now + windowSeconds * 1000 });
      return true;
    }
    if (h.n >= limit) return false;
    h.n += 1;
    return true;
  }
  async reserveSpend(amountUsd: number, capUsd: number) {
    const d = today();
    const cur = this.spend.get(d) ?? 0;
    if (cur + amountUsd > capUsd) return false;
    this.spend.set(d, cur + amountUsd);
    return true;
  }
  async adjustSpend(deltaUsd: number) {
    const d = today();
    this.spend.set(d, Math.max(0, (this.spend.get(d) ?? 0) + deltaUsd));
  }
  async saveReport(r: StoredReport) {
    this.reports.set(r.id, r);
  }
  async getReport(id: string) {
    return this.reports.get(id) ?? null;
  }
  async saveLead(l: LeadRow) {
    this.leads.push(l);
  }
}

// ---------- Supabase REST ----------
class SupabaseStore implements Store {
  constructor(
    private url: string,
    private key: string,
  ) {}
  private async call(path: string, init: RequestInit = {}) {
    const res = await fetch(`${this.url}/rest/v1/${path}`, {
      ...init,
      headers: {
        apikey: this.key,
        Authorization: `Bearer ${this.key}`,
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Supabase ${path} failed: ${res.status}`);
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }
  async rateLimit(key: string, windowSeconds: number, limit: number) {
    return (await this.call("rpc/hit_rate_limit", {
      method: "POST",
      body: JSON.stringify({ p_key: key, p_window_seconds: windowSeconds, p_limit: limit }),
    })) as boolean;
  }
  async reserveSpend(amountUsd: number, capUsd: number) {
    return (await this.call("rpc/reserve_spend", {
      method: "POST",
      body: JSON.stringify({ p_day: today(), p_amount: amountUsd, p_cap: capUsd }),
    })) as boolean;
  }
  async adjustSpend(deltaUsd: number) {
    await this.call("rpc/adjust_spend", {
      method: "POST",
      body: JSON.stringify({ p_day: today(), p_delta: deltaUsd }),
    });
  }
  async saveReport(r: StoredReport) {
    await this.call("reports", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ id: r.id, workload: r.workload, result: r.result }),
    });
  }
  async getReport(id: string) {
    const rows = (await this.call(`reports?id=eq.${encodeURIComponent(id)}&select=id,workload,result,created_at`)) as
      | { id: string; workload: Workload; result: ReportResult; created_at: string }[]
      | null;
    const row = rows?.[0];
    return row ? { id: row.id, workload: row.workload, result: row.result, createdAt: row.created_at } : null;
  }
  async saveLead(l: LeadRow) {
    await this.call("leads", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        email: l.email,
        company: l.company ?? null,
        role: l.role ?? null,
        spend_band: l.spendBand ?? null,
        report_id: l.reportId,
        kind: l.kind,
        wants_call: l.wantsCall ?? false,
      }),
    });
  }
}

const g = globalThis as unknown as { __store?: Store };

export function getStore(): Store {
  if (!g.__store) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    g.__store = url && key ? new SupabaseStore(url.replace(/\/$/, ""), key) : new MemoryStore();
  }
  return g.__store;
}

export function isPersistent(): boolean {
  return !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/** Test helper: swap the store. */
export function setStoreForTests(s: Store | undefined) {
  g.__store = s;
}
export { MemoryStore };
