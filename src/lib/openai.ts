import OpenAI from 'openai';
import { ChatCompletionMessageParam } from 'openai/resources/chat/completions';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function getEmbedding(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text,
  });
  return response.data[0].embedding;
}

export async function getChatCompletion(context: string, question: string, messages?: ChatCompletionMessageParam[]): Promise<string> {
  const chatMessages: ChatCompletionMessageParam[] = messages || [
    {
      role: 'system',
      content: `You are a helpful assistant. Use the following document context to answer questions: ${context}`
    },
    {
      role: 'user',
      content: question
    }
  ];

  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: chatMessages,
    max_tokens: 500,
    temperature: 0.3,
  });

  return response.choices[0]?.message?.content || 'Sorry, I could not generate a response.';
}