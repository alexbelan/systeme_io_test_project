import { NextRequest, NextResponse } from "next/server";
import { writeFile, rename } from "node:fs/promises";
import path from "node:path";

type Target = "products" | "pages" | "price-plans";

export async function POST(req: NextRequest) {
  try {
    const { target, data } = await parseBody(req);
    if (!target) return jsonError("target required", 400);

    const { file, tmp } = resolveMockPaths(target);
    await writeAtomicJson(tmp, file, data);

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return jsonError(e?.message ?? "Unknown error", 500);
  }
}

async function parseBody(req: NextRequest) {
  const body = (await req.json()) as { target?: Target; data?: unknown };
  return { target: body.target ?? null, data: body.data } as const;
}

function resolveMockPaths(target: Target) {
  const dir = path.resolve(process.cwd(), "src/data/mocks");
  const file = path.join(dir, `${target}.json`);
  const tmp = path.join(dir, `${target}.json.tmp`);
  return { dir, file, tmp } as const;
}

async function writeAtomicJson(
  tmpPath: string,
  finalPath: string,
  data: unknown
) {
  await writeFile(tmpPath, JSON.stringify(data, null, 2) + "\n", "utf8");
  await rename(tmpPath, finalPath);
}

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}
