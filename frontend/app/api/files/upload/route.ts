import { API_BASE } from "@/lib/api";

export async function POST(request: Request) {
  const formData = await request.formData();
  const res = await fetch(`${API_BASE}/api/files/upload`, {
    method: "POST",
    body: formData,
  });
  const data = await res.json();
  return Response.json(data, { status: res.status });
}