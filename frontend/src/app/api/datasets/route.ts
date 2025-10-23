import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  // Proxy to backend API
  const backendUrl = process.env.BACKEND_URL || "http://localhost:4000";
  try {
    const res = await fetch(`${backendUrl}/api/datasets`);
    if (!res.ok) {
      return NextResponse.json({ error: "Failed to fetch datasets from backend." }, { status: 500 });
    }
    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: "Backend not reachable." }, { status: 500 });
  }
}
