import { NextRequest } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { db } from './database';
import jwt from 'jsonwebtoken';

export function generateJWT(): string {
  const secret = process.env.API_SECRET_KEY || '';
  const payload = {
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60), // 24 hours
  };

  return jwt.sign(payload, secret);
}

export function validateJWT(request: NextRequest): boolean {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return false;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    const secret = process.env.API_SECRET_KEY || '';

    jwt.verify(token, secret);
    return true;
  } catch {
    return false;
  }
}

export function validateSession(request: NextRequest) {
  let sessionId = request.cookies.get('session_id')?.value;

  if (!sessionId) {
    sessionId = uuidv4();
  }

  return sessionId;
}

export async function createNewSession() {
  const sessionId = await db.createSession();
  return sessionId;
}

export function createSessionResponse(sessionId: string, data: Record<string, unknown>) {
  const response = Response.json(data);
  response.headers.set('Set-Cookie', `session_id=${sessionId}; Path=/; HttpOnly; SameSite=Strict`);
  return response;
}