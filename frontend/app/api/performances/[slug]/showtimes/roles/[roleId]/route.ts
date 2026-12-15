import { NextRequest } from 'next/server';
import { forward } from '@/lib/forward';

type Params = { params: Promise<{ slug: string; roleId: string }> };

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { slug, roleId } = await params;
  return forward(`/api/performances/${slug}/showtimes/roles/${roleId}`, 'DELETE');
}