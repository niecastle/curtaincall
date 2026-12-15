import { NextRequest } from 'next/server';
import { forward } from '@/lib/forward';

type Params = { params: Promise<{ inquiryId: string }> };

export async function POST(request: NextRequest, { params }: Params) {
  const { inquiryId } = await params;
  return forward(`/api/inquiries/${inquiryId}/answers`, 'POST', await request.json());
}