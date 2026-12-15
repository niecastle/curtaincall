import { forward } from "@/lib/forward";

export async function PUT(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return forward(`/api/bookings/${id}/cancel`, "PUT");
}