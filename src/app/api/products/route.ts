import { NextResponse } from 'next/server';
import { getAllProducts } from '@/services/productService';

export async function GET() {
  try {
    const products = await getAllProducts();
    return NextResponse.json({ products }, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching products API:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch products' },
      { status: 500 }
    );
  }
}
