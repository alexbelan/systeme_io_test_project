import { NextRequest, NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";

type Target = "products" | "pages" | "price-plans";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const target = searchParams.get("target") as Target | null;
    const idParam = searchParams.get("id");
    if (!target || !idParam) return jsonError("target and id required", 400);

    const rows = await readRows(target);
    const id = coerceId(idParam);
    const item = rows.find((r) => (r as any).id === id);
    if (!item) return jsonError("Not found", 404);
    return NextResponse.json(item);
  } catch (e: any) {
    return jsonError(e?.message ?? "Unknown error", 500);
  }
}

async function readRows(target: Target) {
  const file = path.resolve(process.cwd(), `src/data/mocks/${target}.json`);
  const raw = await readFile(file, "utf8");
  return JSON.parse(raw) as Array<Record<string, unknown>>;
}

function coerceId(idParam: string) {
  const asNum = Number(idParam);
  return Number.isNaN(asNum) ? idParam : asNum;
}

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}
