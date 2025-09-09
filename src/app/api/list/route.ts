import { NextRequest, NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";

type Target = "products" | "pages" | "price-plans";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const target = searchParams.get("target") as Target | null;
  if (!target) return jsonError("target required", 400);

  const rows = await readRows(target);
  const query = parseQuery(searchParams, target);
  const filtered = applyFilters(rows, query);

  return NextResponse.json(filtered);
}

async function readRows(target: Target) {
  const file = path.resolve(process.cwd(), `src/data/mocks/${target}.json`);
  const raw = await readFile(file, "utf8");
  return JSON.parse(raw) as any[];
}

function parseQuery(searchParams: URLSearchParams, target: Target) {
  return {
    target,
    q: toNullable(searchParams.get("q")),
    active: searchParams.has("active")
      ? searchParams.get("active") === "true"
      : undefined,
    boolParams: searchParams.getAll("bool"),
    dateFromParams: searchParams.getAll("dateFrom"),
    dateToParams: searchParams.getAll("dateTo"),
    legacyFrom: toNullable(searchParams.get("dateFrom")),
    legacyTo: toNullable(searchParams.get("dateTo")),
  } as const;
}

function applyFilters(rows: any[], q: ReturnType<typeof parseQuery>) {
  let out = rows;
  out = filterByText(out, q.q);
  out = filterByBoolean(out, q.boolParams, q.active);
  out = filterByDates(out, q);
  return out;
}

function filterByText(rows: any[], q: string | null) {
  if (!q || !q.trim()) return rows;
  const ql = q.toLocaleLowerCase();
  return rows.filter((row) =>
    JSON.stringify(row).toLocaleLowerCase().includes(ql)
  );
}

function filterByBoolean(
  rows: any[],
  boolParams: string[],
  active: boolean | undefined
) {
  if (boolParams.length) {
    return rows.filter((r) =>
      boolParams.every((bp) => {
        const [pathExpr, valExpr] = bp.split(":");
        const want = valExpr === "true";
        const got = getByPath(r, pathExpr);
        return Boolean(got) === want;
      })
    );
  }
  if (typeof active === "boolean") {
    return rows.filter((r) => Boolean((r as any).active) === active);
  }
  return rows;
}

function filterByDates(rows: any[], q: ReturnType<typeof parseQuery>) {
  const fromMap = toDateMap(q.dateFromParams);
  const toMap = toDateMap(q.dateToParams);
  const hasGeneric = fromMap.size || toMap.size;

  if (hasGeneric) {
    const paths = new Set<string>([
      ...Array.from(fromMap.keys()),
      ...Array.from(toMap.keys()),
    ]);
    return rows.filter((r) => {
      for (const p of paths) {
        const v = getByPath(r, p);
        if (!v) return false;
        const t = new Date(v as any).getTime();
        const fromMs = fromMap.has(p) ? (fromMap.get(p) as number) : -Infinity;
        const toMs = toMap.has(p) ? (toMap.get(p) as number) : Infinity;
        if (!(t >= fromMs && t <= toMs)) return false;
      }
      return true;
    });
  }

  if (q.legacyFrom || q.legacyTo) {
    const dateFieldByTarget: Record<string, string[]> = {
      products: ["createdAt"],
      pages: ["publishedAt", "updatedAt"],
      "price-plans": ["createdAt", "removedAt"],
    };
    const fields = dateFieldByTarget[q.target] ?? [];
    const fromMs = q.legacyFrom ? new Date(q.legacyFrom).getTime() : -Infinity;
    const toMs = q.legacyTo ? new Date(q.legacyTo).getTime() : Infinity;
    return rows.filter((r) =>
      fields.some((f) => {
        const v = f.split(".").reduce((a: any, k) => (a ? a[k] : undefined), r);
        if (!v) return false;
        const t = new Date(v).getTime();
        return t >= fromMs && t <= toMs;
      })
    );
  }

  return rows;
}

function toDateMap(params: string[]) {
  const m = new Map<string, number>();
  for (const p of params) {
    const idx = p.indexOf(":");
    if (idx > 0) {
      const pathExpr = p.slice(0, idx);
      const iso = p.slice(idx + 1);
      m.set(pathExpr, new Date(iso).getTime());
    }
  }
  return m;
}

function toNullable(v: string | null) {
  return v ?? null;
}

function getByPath(obj: any, pathExpr: string) {
  const parts = pathExpr.split(".");
  let cur = obj;
  for (const p of parts) {
    if (cur == null) return undefined;
    cur = cur[p];
  }
  return cur;
}

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}
