import { NextRequest } from 'next/server';
import { db } from '@/lib/database';
import { getEmbedding, getChatCompletion } from '@/lib/openai';
import { validateSession, validateJWT } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    // Validate JWT
    if (!validateJWT(request)) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const sessionId = validateSession(request);
    const { question, documentId } = await request.json();

    if (!question || !documentId) {
      return Response.json({ error: 'Missing question or documentId' }, { status: 400 });
    }

    await db.saveMessage(sessionId, 'user', question);

    const questionEmbedding = await getEmbedding(question);
    const relevantChunks = await db.searchSimilar(questionEmbedding, documentId);
    
    if (relevantChunks.length === 0) {
      const answer = 'No relevant content found in the document.';
      await db.saveMessage(sessionId, 'assistant', answer);
      return Response.json({ answer });
    }

    const previousMessages = await db.getSessionMessages(sessionId);
    const context = relevantChunks.join('\n\n');

    const messages = [
      { role: 'system', content: `You are a helpful assistant. Use the following document context to answer questions: ${context}` },
      ...previousMessages.map(msg => ({ role: msg.role, content: msg.content })),
      { role: 'user', content: question }
    ];

    const answer = await getChatCompletion(context, question, messages);

    if (answer) {
      await db.saveMessage(sessionId, 'assistant', answer);
    }

    return Response.json({ answer });

  } catch (error) {
    console.error('Chat error:', error);
    return Response.json({ error: 'Chat failed' }, { status: 500 });
  }
}
