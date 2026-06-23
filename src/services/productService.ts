import { connectDB, getFallbackMode } from './db';
import { Product as MongoProduct } from '@/models/Product';
import { getFallbackDB } from './dbFallback';

export async function getAllProducts() {
  await connectDB();

  if (getFallbackMode()) {
    const db = getFallbackDB();
    return db.products;
  }

  // Real MongoDB
  let products = await MongoProduct.find({});
  if (products.length === 0) {
    // Seed MongoDB from fallback defaults if empty
    const db = getFallbackDB();
    const seeds = db.products.map(p => ({
      name: p.name,
      description: p.description,
      longDescription: p.longDescription,
      price: p.price,
      image: p.image,
      specs: p.specs,
      stock: p.stock
    }));
    await MongoProduct.insertMany(seeds);
    products = await MongoProduct.find({});
  }
  
  // Map Mongo documents to plain objects with _id as string
  return products.map(p => ({
    _id: p._id.toString(),
    name: p.name,
    description: p.description,
    longDescription: p.longDescription,
    price: p.price,
    image: p.image,
    specs: p.specs,
    stock: p.stock
  }));
}

export async function getProductById(id: string) {
  await connectDB();

  if (getFallbackMode()) {
    const db = getFallbackDB();
    const product = db.products.find(p => p._id === id);
    return product || null;
  }

  // Real MongoDB
  try {
    const product = await MongoProduct.findById(id);
    if (!product) return null;
    return {
      _id: product._id.toString(),
      name: product.name,
      description: product.description,
      longDescription: product.longDescription,
      price: product.price,
      image: product.image,
      specs: product.specs,
      stock: product.stock
    };
  } catch (error) {
    console.error('Error getting product by id:', error);
    return null;
  }
}
