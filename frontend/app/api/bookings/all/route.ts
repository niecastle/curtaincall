import { forward } from "@/lib/forward";

export async function GET() {
  return forward("/api/bookings/all", "GET");
}