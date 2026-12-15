import { NextRequest } from 'next/server';
import { forward } from '@/lib/forward';

type Params = { params: Promise<{ postId: string }> };

export async function POST(request: NextRequest, { params }: Params) {
  const { postId } = await params;
  return forward(`/api/posts/${postId}/comments`, 'POST', await request.json());
}