import { NextResponse } from 'next/server';

import { getContainer } from '@/server/container';

export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json({ status: 'ok', storage: getContainer().storage });
}
