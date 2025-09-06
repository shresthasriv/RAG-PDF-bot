import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function getEmbedding(text: string) {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text,
  });
  return response.data[0].embedding;
}

export async function getChatCompletion(context: string, question: string, messages?: any[]) {
  const chatMessages = messages || [
    {
      role: 'system',
      content: 'Answer the question based only on the provided context. If the answer is not in the context, say "I cannot find this information in the document."'
    },
    {
      role: 'user',
      content: `Context: ${context}\n\nQuestion: ${question}`
    }
  ];

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: chatMessages,
    max_tokens: 500,
    temperature: 0.1,
  });
  return response.choices[0].message.content;
}
