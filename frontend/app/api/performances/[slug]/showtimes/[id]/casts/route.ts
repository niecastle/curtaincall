import { NextRequest } from 'next/server';
import { forward } from '@/lib/forward';

type Params = { params: Promise<{ slug: string; id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { slug, id } = await params;
  return forward(`/api/performances/${slug}/showtimes/${id}/casts`, 'GET');
}

export async function PUT(request: NextRequest, { params }: Params) {
  const { slug, id } = await params;
  return forward(`/api/performances/${slug}/showtimes/${id}/casts`, 'PUT', await request.json());
}