import { NextRequest, NextResponse } from "next/server";
import { writeFile, rename } from "node:fs/promises";
import path from "node:path";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { target, data } = body as {
      target: "products" | "pages" | "price-plans";
      data: unknown;
    };
    if (!target)
      return NextResponse.json({ error: "target required" }, { status: 400 });

    const dir = path.resolve(process.cwd(), `src/data/mocks`);
    const file = path.join(dir, `${target}.json`);
    const tmp = path.join(dir, `${target}.json.tmp`);
    await writeFile(tmp, JSON.stringify(data, null, 2) + "\n", "utf8");
    await rename(tmp, file);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}
