import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { findUserById } from '@/services/userService';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

export async function GET(req: Request) {
  try {
    const cookieHeader = req.headers.get('cookie') || '';
    const tokenCookie = cookieHeader
      .split(';')
      .map(c => c.trim())
      .find(c => c.startsWith('token='));
      
    if (!tokenCookie) {
      return NextResponse.json({ user: null }, { status: 200 });
    }
    
    const token = tokenCookie.split('=')[1];
    if (!token) {
      return NextResponse.json({ user: null }, { status: 200 });
    }
    
    let decoded: any;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return NextResponse.json({ user: null }, { status: 200 });
    }
    
    if (!decoded || !decoded.id) {
      return NextResponse.json({ user: null }, { status: 200 });
    }
    
    const user = await findUserById(decoded.id);
    if (!user) {
      return NextResponse.json({ user: null }, { status: 200 });
    }
    
    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    console.error('Me API error:', error);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
