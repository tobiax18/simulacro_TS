import { connectDB, getFallbackMode } from './db';
import { Favorite as MongoFavorite } from '@/models/Favorite';
import { getFallbackDB, saveFallbackDB } from './dbFallback';
import { getProductById } from './productService';

export async function getFavorites(userId: string) {
  await connectDB();

  if (getFallbackMode()) {
    const db = getFallbackDB();
    const userFavs = db.favorites.filter(f => f.userId === userId);
    const result = [];
    for (const fav of userFavs) {
      const prod = db.products.find(p => p._id === fav.productId);
      if (prod) {
        result.push(prod);
      }
    }
    return result;
  }

  // Real MongoDB
  const favorites = await MongoFavorite.find({ userId }).populate('productId');
  return favorites
    .filter(f => f.productId !== null)
    .map(f => {
      const prod = f.productId as any;
      return {
        _id: prod._id.toString(),
        name: prod.name,
        description: prod.description,
        longDescription: prod.longDescription,
        price: prod.price,
        image: prod.image,
        specs: prod.specs,
        stock: prod.stock
      };
    });
}

export async function toggleFavorite(userId: string, productId: string): Promise<boolean> {
  await connectDB();

  if (getFallbackMode()) {
    const db = getFallbackDB();
    const idx = db.favorites.findIndex(f => f.userId === userId && f.productId === productId);
    let favorited = false;
    
    if (idx !== -1) {
      db.favorites.splice(idx, 1);
    } else {
      db.favorites.push({
        _id: 'fav_' + Math.random().toString(36).substring(2, 9),
        userId,
        productId
      });
      favorited = true;
    }
    saveFallbackDB(db);
    return favorited;
  }

  // Real MongoDB
  const existing = await MongoFavorite.findOne({ userId, productId });
  if (existing) {
    await MongoFavorite.deleteOne({ _id: existing._id });
    return false;
  } else {
    const newFav = new MongoFavorite({ userId, productId });
    await newFav.save();
    return true;
  }
}

export async function isFavorite(userId: string, productId: string): Promise<boolean> {
  await connectDB();

  if (getFallbackMode()) {
    const db = getFallbackDB();
    return db.favorites.some(f => f.userId === userId && f.productId === productId);
  }

  // Real MongoDB
  const existing = await MongoFavorite.findOne({ userId, productId });
  return !!existing;
}
