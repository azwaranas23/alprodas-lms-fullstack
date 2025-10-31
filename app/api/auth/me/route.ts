import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/rbac';

export async function GET(request: NextRequest) {
  const authResult = await withAuth(request);

  if (authResult instanceof NextResponse) {
    return authResult;
  }

  const { user } = authResult;

  return NextResponse.json({
    id: user.userId,
    email: user.email,
    role: user.role,
  });
}