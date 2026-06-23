import { NextResponse } from 'next/server';
import { getUserIdFromRequest } from '@/services/authHelper';
import { getFavorites, toggleFavorite } from '@/services/favoriteService';

export async function GET(req: Request) {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const favorites = await getFavorites(userId);
    return NextResponse.json({ favorites }, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching favorites API:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { productId } = await req.json();
    if (!productId) {
      return NextResponse.json({ error: 'Missing productId' }, { status: 400 });
    }

    const favorited = await toggleFavorite(userId, productId);
    return NextResponse.json({ favorited }, { status: 200 });
  } catch (error: any) {
    console.error('Error toggling favorite API:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
