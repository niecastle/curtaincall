import { NextRequest } from "next/server";
import { forward } from "@/lib/forward";

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug") ?? "";
  const date = request.nextUrl.searchParams.get("date") ?? "";
  const time = request.nextUrl.searchParams.get("time") ?? "";

  return forward(
    `/api/assignments?slug=${encodeURIComponent(slug)}&date=${encodeURIComponent(date)}&time=${encodeURIComponent(time)}`,
    "GET"
  );
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  return forward("/api/assignments", "POST", body);
}