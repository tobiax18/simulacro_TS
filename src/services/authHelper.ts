import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

export function getUserIdFromRequest(req: Request): string | null {
  const cookieHeader = req.headers.get('cookie') || '';
  const tokenCookie = cookieHeader
    .split(';')
    .map(c => c.trim())
    .find(c => c.startsWith('token='));
    
  if (!tokenCookie) return null;
  const token = tokenCookie.split('=')[1];
  if (!token) return null;
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    return decoded?.id || null;
  } catch (err) {
    return null;
  }
}
