import { NextRequest } from 'next/server';
import { forward } from '@/lib/forward';

type Params = { params: Promise<{ slug: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { slug } = await params;
  return forward(`/api/performances/${slug}/seats`, 'GET');
}

export async function PUT(request: NextRequest, { params }: Params) {
  const { slug } = await params;
  return forward(`/api/performances/${slug}/seats`, 'PUT', await request.json());
}