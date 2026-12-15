import { NextRequest } from 'next/server';
import { forward } from '@/lib/forward';

type Params = { params: Promise<{ slug: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { slug } = await params;
  return forward(`/api/performances/${slug}/showtimes`, 'GET');
}

export async function POST(request: NextRequest, { params }: Params) {
  const { slug } = await params;
  return forward(`/api/performances/${slug}/showtimes`, 'POST', await request.json());
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { slug } = await params;
  return forward(`/api/performances/${slug}/showtimes`, 'DELETE');
}