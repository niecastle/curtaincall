import { forward } from "@/lib/forward";

export async function PUT(req: Request) {
  const body = await req.json();
  return forward("/api/auth/me", "PUT", body);
}