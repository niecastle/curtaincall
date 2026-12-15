import { forward } from "@/lib/forward";
import { NextRequest } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();
  return forward("/api/bookings", "POST", body);
}

export async function GET(request: NextRequest) {
  return forward(`/api/bookings${request.nextUrl.search}`, "GET");
}