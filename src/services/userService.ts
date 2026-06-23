import bcrypt from 'bcryptjs';
import { connectDB, getFallbackMode } from './db';
import { User as MongoUser } from '@/models/User';
import { getFallbackDB, saveFallbackDB } from './dbFallback';
import { sendWelcomeEmail } from './emailService';

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export async function registerUser(name: string, email: string, passwordPlain: string): Promise<UserDTO> {
  await connectDB();
  const passwordHash = await bcrypt.hash(passwordPlain, 10);

  if (getFallbackMode()) {
    const db = getFallbackDB();
    const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      throw new Error('Email already registered');
    }

    const newUser = {
      _id: 'user_' + Math.random().toString(36).substring(2, 9),
      name,
      email: email.toLowerCase(),
      passwordHash,
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    saveFallbackDB(db);

    // Send welcome email asynchronously
    sendWelcomeEmail(newUser.email, newUser.name).catch(console.error);

    return {
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      createdAt: newUser.createdAt
    };
  }

  // Real MongoDB
  const existingMongo = await MongoUser.findOne({ email: email.toLowerCase() });
  if (existingMongo) {
    throw new Error('Email already registered');
  }

  const user = new MongoUser({
    name,
    email: email.toLowerCase(),
    passwordHash
  });

  await user.save();

  // Send welcome email asynchronously
  sendWelcomeEmail(user.email, user.name).catch(console.error);

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt.toISOString()
  };
}

export async function loginUser(email: string, passwordPlain: string): Promise<UserDTO> {
  await connectDB();

  if (getFallbackMode()) {
    const db = getFallbackDB();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(passwordPlain, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid email or password');
    }

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt
    };
  }

  // Real MongoDB
  const user = await MongoUser.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new Error('Invalid email or password');
  }

  const isMatch = await bcrypt.compare(passwordPlain, user.passwordHash);
  if (!isMatch) {
    throw new Error('Invalid email or password');
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt.toISOString()
  };
}

export async function findUserById(id: string): Promise<UserDTO | null> {
  await connectDB();

  if (getFallbackMode()) {
    const db = getFallbackDB();
    const user = db.users.find(u => u._id === id);
    if (!user) return null;
    return {
      id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt
    };
  }

  // Real MongoDB
  try {
    const user = await MongoUser.findById(id);
    if (!user) return null;
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      createdAt: user.createdAt.toISOString()
    };
  } catch (error) {
    console.error('Error finding user by id:', error);
    return null;
  }
}
