import { NextResponse } from 'next/server';
import { getUserIdFromRequest } from '@/services/authHelper';
import { getCart, addToCart, updateCartItemQuantity, removeFromCart } from '@/services/cartService';

export async function GET(req: Request) {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const cart = await getCart(userId);
    return NextResponse.json({ cart }, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching cart API:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { productId, quantity = 1 } = await req.json();
    if (!productId) {
      return NextResponse.json({ error: 'Missing productId' }, { status: 400 });
    }

    await addToCart(userId, productId, quantity);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Error adding to cart API:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { productId, quantity } = await req.json();
    if (!productId || quantity === undefined) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    await updateCartItemQuantity(userId, productId, quantity);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Error updating cart API:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    let productId = searchParams.get('productId');

    if (!productId) {
      // Try body
      try {
        const body = await req.json();
        productId = body.productId;
      } catch (e) {}
    }

    if (!productId) {
      return NextResponse.json({ error: 'Missing productId' }, { status: 400 });
    }

    await removeFromCart(userId, productId);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Error removing from cart API:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
