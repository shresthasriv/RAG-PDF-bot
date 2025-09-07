import { NextRequest } from 'next/server';
import { db } from '@/lib/database';
import { validateJWT } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    // Validate JWT
    if (!validateJWT(request)) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return Response.json({ error: 'Session ID required' }, { status: 400 });
    }

    const messages = await db.getSessionMessages(sessionId);

    return Response.json({ messages });
  } catch (error) {
    console.error('Messages fetch error:', error);
    return Response.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}
