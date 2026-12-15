import { NextRequest } from 'next/server';
import { forward } from '@/lib/forward';

export async function POST(request: NextRequest) {
  return forward('/api/posts', 'POST', await request.json());
}

export async function GET(request: NextRequest) {
  return forward(`/api/posts${request.nextUrl.search}`, "GET");
}