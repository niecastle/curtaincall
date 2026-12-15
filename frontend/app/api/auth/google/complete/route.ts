import { forward } from "@/lib/forward";

export async function POST(request: Request) {
  const body = await request.json();
  return forward("/api/auth/google/complete", "POST", body);
}