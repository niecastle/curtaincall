import { NextRequest } from "next/server";
import { forward } from "@/lib/forward";

export async function GET(request: NextRequest) {
  return forward(`/api/bookings/occupied${request.nextUrl.search}`, "GET");
}