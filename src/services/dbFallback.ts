import fs from 'fs';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'db_fallback.json');

export interface User {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  longDescription: string;
  price: number;
  image: string;
  specs: string[];
  stock: number;
}

export interface CartItem {
  _id: string;
  userId: string;
  productId: string;
  quantity: number;
}

export interface Favorite {
  _id: string;
  userId: string;
  productId: string;
}

export interface Sale {
  _id: string;
  userId: string;
  products: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
  }[];
  totalAmount: number;
  date: string;
}

interface DatabaseSchema {
  users: User[];
  products: Product[];
  cart: CartItem[];
  favorites: Favorite[];
  sales: Sale[];
}

const DEFAULT_PRODUCTS: Product[] = [
  {
    _id: 'prod_1',
    name: 'iPhone 15 Pro',
    description: 'The latest iPhone with a titanium design.',
    longDescription: 'Experience the power of iPhone 15 Pro, crafted with aerospace-grade titanium. Features the revolutionary A17 Pro chip, a customizable Action button, and the most powerful iPhone camera system ever.',
    price: 999,
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&auto=format&fit=crop&q=60',
    specs: [
      'Pantalla Super Retina XDR de 6.1 pulgadas',
      'Chip A17 Pro de Apple con GPU de 6 núcleos',
      'Cámara trasera triple de 48MP con teleobjetivo',
      'Batería de larga duración (hasta 23 horas de reproducción de video)'
    ],
    stock: 15
  },
  {
    _id: 'prod_2',
    name: 'Samsung Galaxy S24 Ultra',
    description: 'Samsung flagship phone with AI features.',
    longDescription: 'The ultimate flagship smartphone by Samsung. Built with a titanium frame and powered by the Snapdragon 8 Gen 3. Includes the revolutionary S-Pen and standard Galaxy AI photo/video editing suites.',
    price: 1199,
    image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&auto=format&fit=crop&q=60',
    specs: [
      'Pantalla Dynamic AMOLED 2X de 6.8 pulgadas y 120Hz',
      'Procesador Snapdragon 8 Gen 3 para Galaxy',
      'Cámara cuádruple de 200MP con zoom óptico y espacial de 100x',
      'S Pen integrado para notas y productividad'
    ],
    stock: 10
  },
  {
    _id: 'prod_3',
    name: 'MacBook Air M3',
    description: 'Supercharged by M3, incredibly thin laptop.',
    longDescription: 'The MacBook Air with M3 chip is super light, thin, and fits easily into your backpack. Featuring up to 18 hours of battery life, a stunning Liquid Retina display, and support for up to two external displays.',
    price: 1099,
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=60',
    specs: [
      'Chip M3 de Apple con CPU de 8 núcleos y GPU de 8 núcleos',
      'Pantalla Liquid Retina de 13.6 pulgadas con 500 nits',
      '8GB de memoria unificada de alta velocidad',
      '256GB de almacenamiento SSD ultrarrápido'
    ],
    stock: 8
  },
  {
    _id: 'prod_4',
    name: 'Sony WH-1000XM5',
    description: 'Industry-leading noise canceling headphones.',
    longDescription: 'Industry-leading noise cancellation, exceptional sound quality, and crystal clear hands-free calling. The WH-1000XM5 headphones rewrite the rules for distraction-free listening.',
    price: 349,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60',
    specs: [
      'Cancelación de ruido activa (ANC) líder en la industria con dos procesadores',
      'Hasta 30 horas de autonomía con cancelación de ruido activada',
      'Carga rápida USB-PD (3 minutos de carga equivalen a 3 horas de reproducción)',
      'Llamadas manos libres nítidas con 4 micrófonos de formación de haces'
    ],
    stock: 20
  },
  {
    _id: 'prod_5',
    name: 'iPad Air',
    description: 'Light, bright, and full of power with M2.',
    longDescription: 'Serious performance in an thin design. The iPad Air features a stunning Liquid Retina display, the supercharged Apple M2 chip, fast wireless connectivity, and works with Apple Pencil Pro.',
    price: 599,
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500&auto=format&fit=crop&q=60',
    specs: [
      'Pantalla Liquid Retina de 11 pulgadas con True Tone',
      'Chip M2 de Apple con Neural Engine',
      'Cámara frontal ultra gran angular de 12 Mpx con Encuadre Centrado',
      'Wi-Fi 6E ultrarrápido y puerto USB-C'
    ],
    stock: 12
  }
];

export function getFallbackDB(): DatabaseSchema {
  if (!fs.existsSync(DB_FILE)) {
    const initialDB: DatabaseSchema = {
      users: [],
      products: DEFAULT_PRODUCTS,
      cart: [],
      favorites: [],
      sales: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDB, null, 2), 'utf-8');
    return initialDB;
  }
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    const db = JSON.parse(data) as DatabaseSchema;
    // Ensure collections exist
    if (!db.users) db.users = [];
    if (!db.products || db.products.length === 0) db.products = DEFAULT_PRODUCTS;
    if (!db.cart) db.cart = [];
    if (!db.favorites) db.favorites = [];
    if (!db.sales) db.sales = [];
    return db;
  } catch (error) {
    console.error('Error reading fallback DB, resetting to defaults:', error);
    const initialDB: DatabaseSchema = {
      users: [],
      products: DEFAULT_PRODUCTS,
      cart: [],
      favorites: [],
      sales: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDB, null, 2), 'utf-8');
    return initialDB;
  }
}

export function saveFallbackDB(db: DatabaseSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing fallback DB:', error);
  }
}
