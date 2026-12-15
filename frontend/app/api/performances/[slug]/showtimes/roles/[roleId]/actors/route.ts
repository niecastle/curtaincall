import { NextRequest } from 'next/server';
import { forward } from '@/lib/forward';

type Params = { params: Promise<{ slug: string; roleId: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { slug, roleId } = await params;
  return forward(`/api/performances/${slug}/showtimes/roles/${roleId}/actors`, 'GET');
}

export async function PUT(request: NextRequest, { params }: Params) {
  const { slug, roleId } = await params;
  return forward(`/api/performances/${slug}/showtimes/roles/${roleId}/actors`, 'PUT', await request.json());
}