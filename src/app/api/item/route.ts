import { NextRequest, NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const target = searchParams.get("target") as
      | "products"
      | "pages"
      | "price-plans"
      | null;
    const idParam = searchParams.get("id");
    if (!target || !idParam) {
      return NextResponse.json(
        { error: "target and id required" },
        { status: 400 }
      );
    }
    const file = path.resolve(process.cwd(), `src/data/mocks/${target}.json`);
    const raw = await readFile(file, "utf8");
    const arr = JSON.parse(raw) as Array<Record<string, unknown>>;
    const idNum = Number(idParam);
    const item = arr.find(
      (r) => (r as any).id === (Number.isNaN(idNum) ? idParam : idNum)
    );
    if (!item)
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(item);
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}
