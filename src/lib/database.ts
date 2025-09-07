import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const db = {
  async query(text: string, params?: unknown[]) {
    const result = await pool.query(text, params);
    return result;
  },

  async createSession() {
    const sessionId = uuidv4();
    await this.query(
      'INSERT INTO sessions (id, created_at) VALUES ($1, NOW())',
      [sessionId]
    );
    return sessionId;
  },

  async saveDocument(filename: string, sessionId: string) {
    const documentId = uuidv4();
    await this.query(
      'INSERT INTO documents (id, filename, session_id, created_at) VALUES ($1, $2, $3, NOW())',
      [documentId, filename, sessionId]
    );
    return documentId;
  },

  async saveMessage(sessionId: string, role: 'user' | 'assistant', content: string) {
    const messageId = uuidv4();
    await this.query(
      'INSERT INTO messages (id, session_id, role, content, created_at) VALUES ($1, $2, $3, $4, NOW())',
      [messageId, sessionId, role, content]
    );
    return messageId;
  },

  async getSessionMessages(sessionId: string) {
    const result = await this.query(
      'SELECT role, content, created_at FROM messages WHERE session_id = $1 ORDER BY created_at ASC',
      [sessionId]
    );
    return result.rows;
  },

  async getSessionDocuments(sessionId: string) {
    const result = await this.query(
      'SELECT id, filename FROM documents WHERE session_id = $1',
      [sessionId]
    );
    return result.rows;
  },

  async saveEmbeddings(documentId: string, chunks: Array<{ content: string; embedding: number[] }>) {
    for (let i = 0; i < chunks.length; i++) {
      const embeddingString = `[${chunks[i].embedding.join(',')}]`;
      await this.query(
        'INSERT INTO embeddings (document_id, content, embedding, chunk_index) VALUES ($1, $2, $3, $4)',
        [documentId, chunks[i].content, embeddingString, i]
      );
    }
  },

  async searchSimilar(embedding: number[], documentId: string, limit = 5) {
    const embeddingString = `[${embedding.join(',')}]`;
    const result = await this.query(
      'SELECT content FROM embeddings WHERE document_id = $1 ORDER BY embedding <-> $2::vector LIMIT $3',
      [documentId, embeddingString, limit]
    );
    return result.rows.map(row => row.content);
  }
};
