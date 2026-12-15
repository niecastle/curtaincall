import { NextRequest } from "next/server";
import { forward } from "@/lib/forward";

export async function POST(req: NextRequest) {
  const body = await req.json();
  return forward("/api/auth/change-password", "POST", body);
}