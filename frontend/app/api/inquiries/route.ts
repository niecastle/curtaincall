import { NextRequest } from 'next/server';
import { forward } from '@/lib/forward';

export async function POST(request: NextRequest) {
  return forward('/api/inquiries', 'POST', await request.json());
}

export async function GET(request: NextRequest) {
  return forward(`/api/inquiries${request.nextUrl.search}`, "GET");
}