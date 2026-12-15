import { NextRequest } from 'next/server';
import { forward } from '@/lib/forward';

type Params = { params: Promise<{ commentId: string }> };

export async function PUT(request: NextRequest, { params }: Params) {
  const { commentId } = await params;
  return forward(`/api/comments/${commentId}`, 'PUT', await request.json());
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { commentId } = await params;
  return forward(`/api/comments/${commentId}`, 'DELETE');
}
