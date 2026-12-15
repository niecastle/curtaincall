import { NextRequest } from 'next/server';
import { forward } from '@/lib/forward';

type Params = { params: Promise<{ inquiryId: string }> };

export async function PUT(request: NextRequest, { params }: Params) {
  const { inquiryId } = await params;
  return forward(`/api/inquiries/${inquiryId}`, 'PUT', await request.json());
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { inquiryId } = await params;
  return forward(`/api/inquiries/${inquiryId}`, 'DELETE');
}

export async function GET(_request: NextRequest, { params }: Params) {
  const { inquiryId } = await params;
  return forward(`/api/inquiries/${inquiryId}`, "GET");
}