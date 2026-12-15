import { forward } from "@/lib/forward";

export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const body = await request.json();
  return forward(`/api/bookings/${orderId}/confirm`, "POST", body);
}