import { NextRequest } from 'next/server';
import { forward } from '@/lib/forward';

type Params = { params: Promise<{ postId: string }> };

export async function PUT(request: NextRequest, { params }: Params) {
  const { postId } = await params;
  return forward(`/api/posts/${postId}`, 'PUT', await request.json());
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { postId } = await params;
  return forward(`/api/posts/${postId}`, 'DELETE');
}

export async function GET(_request: NextRequest, { params }: Params) {
  const { postId } = await params;
  return forward(`/api/posts/${postId}`, "GET");
}