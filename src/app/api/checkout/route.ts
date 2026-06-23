import { NextResponse } from 'next/server';
import { getUserIdFromRequest } from '@/services/authHelper';
import { checkout } from '@/services/saleService';

export async function POST(req: Request) {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const sale = await checkout(userId);
    return NextResponse.json({ success: true, sale }, { status: 200 });
  } catch (error: any) {
    console.error('Error in checkout API:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 400 });
  }
}
