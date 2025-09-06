const pdfExtraction = require('pdf-extraction');
const crypto = require('crypto');

export function chunkText(text: string, chunkSize: number = 1000, overlap: number = 200): string[] {
  const chunks: string[] = [];
  let start = 0;
  
  while (start < text.length) {
    const end = start + chunkSize;
    const chunk = text.slice(start, end);
    chunks.push(chunk.trim());
    start = end - overlap;
  }
  
  return chunks.filter(chunk => chunk.length > 50);
}

export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  const data = await pdfExtraction(buffer);
  return data.text;
}

export function generateContentHash(content: string): string {
  return crypto.createHash('sha256').update(content).digest('hex');
}