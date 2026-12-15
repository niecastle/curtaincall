import { forward } from "@/lib/forward";

export async function GET() {
  return forward("/api/auth/users", "GET");
}