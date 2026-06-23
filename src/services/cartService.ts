import { connectDB, getFallbackMode } from './db';
import { Cart as MongoCart } from '@/models/Cart';
import { getFallbackDB, saveFallbackDB } from './dbFallback';
import { getProductById } from './productService';

export interface CartItemDTO {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export async function getCart(userId: string): Promise<CartItemDTO[]> {
  await connectDB();

  if (getFallbackMode()) {
    const db = getFallbackDB();
    const userItems = db.cart.filter(item => item.userId === userId);
    const result: CartItemDTO[] = [];

    for (const item of userItems) {
      const prod = db.products.find(p => p._id === item.productId);
      if (prod) {
        result.push({
          productId: prod._id,
          name: prod.name,
          price: prod.price,
          image: prod.image,
          quantity: item.quantity
        });
      }
    }
    return result;
  }

  // Real MongoDB
  const cartItems = await MongoCart.find({ userId }).populate('productId');
  return cartItems
    .filter(item => item.productId !== null) // filter out deleted products
    .map(item => {
      const prod = item.productId as any;
      return {
        productId: prod._id.toString(),
        name: prod.name,
        price: prod.price,
        image: prod.image,
        quantity: item.quantity
      };
    });
}

export async function addToCart(userId: string, productId: string, quantity: number): Promise<void> {
  await connectDB();

  // Validate product exists & stock
  const product = await getProductById(productId);
  if (!product) throw new Error('Product not found');
  if (product.stock < quantity) throw new Error('Not enough stock available');

  if (getFallbackMode()) {
    const db = getFallbackDB();
    const existing = db.cart.find(item => item.userId === userId && item.productId === productId);
    
    if (existing) {
      const newQty = existing.quantity + quantity;
      if (product.stock < newQty) throw new Error('Not enough stock available');
      existing.quantity = newQty;
    } else {
      db.cart.push({
        _id: 'cart_' + Math.random().toString(36).substring(2, 9),
        userId,
        productId,
        quantity
      });
    }
    saveFallbackDB(db);
    return;
  }

  // Real MongoDB
  const existingMongo = await MongoCart.findOne({ userId, productId });
  if (existingMongo) {
    const newQty = existingMongo.quantity + quantity;
    if (product.stock < newQty) throw new Error('Not enough stock available');
    existingMongo.quantity = newQty;
    await existingMongo.save();
  } else {
    const newCart = new MongoCart({ userId, productId, quantity });
    await newCart.save();
  }
}

export async function updateCartItemQuantity(userId: string, productId: string, quantity: number): Promise<void> {
  await connectDB();
  if (quantity < 1) {
    await removeFromCart(userId, productId);
    return;
  }

  const product = await getProductById(productId);
  if (!product) throw new Error('Product not found');
  if (product.stock < quantity) throw new Error('Not enough stock available');

  if (getFallbackMode()) {
    const db = getFallbackDB();
    const existing = db.cart.find(item => item.userId === userId && item.productId === productId);
    if (existing) {
      existing.quantity = quantity;
      saveFallbackDB(db);
    }
    return;
  }

  // Real MongoDB
  const existingMongo = await MongoCart.findOne({ userId, productId });
  if (existingMongo) {
    existingMongo.quantity = quantity;
    await existingMongo.save();
  }
}

export async function removeFromCart(userId: string, productId: string): Promise<void> {
  await connectDB();

  if (getFallbackMode()) {
    const db = getFallbackDB();
    db.cart = db.cart.filter(item => !(item.userId === userId && item.productId === productId));
    saveFallbackDB(db);
    return;
  }

  // Real MongoDB
  await MongoCart.deleteOne({ userId, productId });
}

export async function clearCart(userId: string): Promise<void> {
  await connectDB();

  if (getFallbackMode()) {
    const db = getFallbackDB();
    db.cart = db.cart.filter(item => item.userId !== userId);
    saveFallbackDB(db);
    return;
  }

  // Real MongoDB
  await MongoCart.deleteMany({ userId });
}
