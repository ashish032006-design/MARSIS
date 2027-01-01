import { NextResponse } from "next/server";
import { SOURCE_REGISTRY } from "@/lib/data/sourceRegistry";

export async function GET() {
  const backendUrl = process.env.MARSIS_BACKEND_URL || process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
  let marsisBackendOnline = false;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    const res = await fetch(`${backendUrl}/health`, { signal: controller.signal, cache: "no-store" });
    clearTimeout(timer);
    marsisBackendOnline = res.ok;
  } catch {
    marsisBackendOnline = false;
  }

  return NextResponse.json({
    platform: "MARS ATLAS 3D",
    marsisBackendOnline,
    sources: SOURCE_REGISTRY,
    checkedAt: new Date().toISOString(),
  });
}
