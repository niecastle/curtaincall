import { NextRequest } from 'next/server';
import { forward } from '@/lib/forward';

type Params = { params: Promise<{ answerId: string }> };

export async function PUT(request: NextRequest, { params }: Params) {
  const { answerId } = await params;
  return forward(`/api/answers/${answerId}`, 'PUT', await request.json());
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { answerId } = await params;
  return forward(`/api/answers/${answerId}`, 'DELETE');
}
