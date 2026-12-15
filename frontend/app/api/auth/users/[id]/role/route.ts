import { forward } from "@/lib/forward";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  return forward(`/api/auth/users/${id}/role`, "PUT", body);
}