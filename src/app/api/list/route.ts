import { NextRequest, NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";

type Query = {
  target: "products" | "pages" | "price-plans";
  q?: string;
  active?: "true" | "false";
  dateFrom?: string;
  dateTo?: string;
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const target = searchParams.get("target") as Query["target"] | null;
  if (!target)
    return NextResponse.json({ error: "target required" }, { status: 400 });

  const file = path.resolve(process.cwd(), `src/data/mocks/${target}.json`);
  const raw = await readFile(file, "utf8");
  let rows = JSON.parse(raw) as any[];

  const q = searchParams.get("q");
  if (q && q.trim()) {
    const ql = q.toLocaleLowerCase();
    rows = rows.filter((row) =>
      JSON.stringify(row).toLocaleLowerCase().includes(ql)
    );
  }

  // Generic boolean filters: bool=path:true
  const boolParams = searchParams.getAll("bool");
  if (boolParams.length) {
    rows = rows.filter((r) =>
      boolParams.every((bp) => {
        const [pathExpr, valExpr] = bp.split(":");
        const want = valExpr === "true";
        const got = getByPath(r, pathExpr);
        return Boolean(got) === want;
      })
    );
  } else if (searchParams.has("active")) {
    // Back-compat: explicit 'active' flag
    const want = searchParams.get("active") === "true";
    rows = rows.filter((r) => Boolean((r as any).active) === want);
  }

  const dateFieldByTarget: Record<string, string[]> = {
    products: ["createdAt"],
    pages: ["publishedAt", "updatedAt"],
    "price-plans": ["createdAt", "removedAt"],
  };

  const dateFromParams = searchParams.getAll("dateFrom");
  const dateToParams = searchParams.getAll("dateTo");
  if (dateFromParams.length || dateToParams.length) {
    const fromMap = new Map<string, number>();
    for (const p of dateFromParams) {
      const idx = p.indexOf(":");
      if (idx > 0) {
        const pathExpr = p.slice(0, idx);
        const iso = p.slice(idx + 1);
        fromMap.set(pathExpr, new Date(iso).getTime());
      }
    }
    const toMap = new Map<string, number>();
    for (const p of dateToParams) {
      const idx = p.indexOf(":");
      if (idx > 0) {
        const pathExpr = p.slice(0, idx);
        const iso = p.slice(idx + 1);
        toMap.set(pathExpr, new Date(iso).getTime());
      }
    }
    const paths = new Set<string>([
      ...Array.from(fromMap.keys()),
      ...Array.from(toMap.keys()),
    ]);
    rows = rows.filter((r) => {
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
  } else {
    // Back-compat: single dateFrom/dateTo across well-known fields
    const from = searchParams.get("dateFrom");
    const to = searchParams.get("dateTo");
    if (from || to) {
      const fields = dateFieldByTarget[target] ?? [];
      const fromMs = from ? new Date(from).getTime() : -Infinity;
      const toMs = to ? new Date(to).getTime() : Infinity;
      rows = rows.filter((r) =>
        fields.some((f) => {
          const v = f
            .split(".")
            .reduce((a: any, k) => (a ? a[k] : undefined), r);
          if (!v) return false;
          const t = new Date(v).getTime();
          return t >= fromMs && t <= toMs;
        })
      );
    }
  }

  return NextResponse.json(rows);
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
