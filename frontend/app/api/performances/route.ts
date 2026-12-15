import { NextRequest } from 'next/server';
import { forward } from '@/lib/forward';

export async function GET() {
  return forward('/api/performances', 'GET');
}

export async function POST(request: NextRequest) {
  return forward('/api/performances', 'POST', await request.json());
}