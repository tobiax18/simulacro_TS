import { NextResponse } from 'next/server';
import { getProductById } from '@/services/productService';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await getProductById(id);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json({ product }, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching product detail API:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
