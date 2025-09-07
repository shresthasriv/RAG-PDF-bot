import { NextRequest } from 'next/server';
import { generateJWT } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const token = generateJWT();
    return Response.json({ token });
  } catch (error) {
    console.error('Token generation error:', error);
    return Response.json({ error: 'Failed to generate token' }, { status: 500 });
  }
}
