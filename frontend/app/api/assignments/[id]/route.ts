import { NextRequest } from "next/server";
import { forward } from "@/lib/forward";

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const body = await request.json();
  return forward(`/api/assignments/${id}`, "PUT", body);
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  return forward(`/api/assignments/${id}`, "DELETE");
}