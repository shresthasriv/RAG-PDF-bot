import { NextRequest } from 'next/server';
import { db } from '@/lib/database';
import { getEmbedding, getChatCompletion } from '@/lib/openai';
import { validateSession } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const sessionId = validateSession(request);
    const { question, documentId } = await request.json();

    if (!question || !documentId) {
      return Response.json({ error: 'Missing question or documentId' }, { status: 400 });
    }

    const questionEmbedding = await getEmbedding(question);
    const relevantChunks = await db.searchSimilar(questionEmbedding, documentId);
    
    if (relevantChunks.length === 0) {
      return Response.json({ error: 'No relevant content found' }, { status: 404 });
    }

    const context = relevantChunks.join('\n\n');
    const answer = await getChatCompletion(context, question);

    return Response.json({ answer });

  } catch (error) {
    return Response.json({ error: 'Chat failed' }, { status: 500 });
  }
}
