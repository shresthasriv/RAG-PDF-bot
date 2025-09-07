import { NextRequest } from 'next/server';
import { db } from '@/lib/database';
import { extractTextFromPDF, chunkText } from '@/lib/pdf';
import { getEmbedding } from '@/lib/openai';
import { createNewSession, createSessionResponse, validateJWT } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {

    if (!validateJWT(request)) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const sessionId = await createNewSession();

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file || file.type !== 'application/pdf') {
      return Response.json({ error: 'Invalid file type' }, { status: 400 });
    }

    if (file.size > parseInt(process.env.MAX_FILE_SIZE || '10485760')) {
      return Response.json({ error: 'File too large' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const text = await extractTextFromPDF(buffer);
    const chunks = chunkText(text);

    const documentId = await db.saveDocument(file.name, sessionId);

    const chunksWithEmbeddings = await Promise.all(
      chunks.map(async (chunk) => ({
        content: chunk,
        embedding: await getEmbedding(chunk)
      }))
    );

    await db.saveEmbeddings(documentId, chunksWithEmbeddings);

    return createSessionResponse(sessionId, { 
      success: true, 
      documentId,
      filename: file.name,
      sessionId
    });

  } catch (error) {
    console.error('Upload error:', error);
    return Response.json({ error: 'Upload failed' }, { status: 500 });
  }
}
