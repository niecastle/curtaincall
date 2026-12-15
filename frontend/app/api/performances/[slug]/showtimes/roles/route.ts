import { NextRequest } from 'next/server';
import { forward } from '@/lib/forward';

type Params = { params: Promise<{ slug: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { slug } = await params;
  return forward(`/api/performances/${slug}/showtimes/roles`, 'GET');
}

export async function PUT(request: NextRequest, { params }: Params) {
  const { slug } = await params;
  return forward(`/api/performances/${slug}/showtimes/roles`, 'PUT', await request.json());
}

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return forward(`/api/performances/${slug}/showtimes/roles`, "POST", await req.json());
}