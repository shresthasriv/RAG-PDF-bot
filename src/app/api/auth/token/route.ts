import { generateJWT } from '@/lib/auth';

export async function GET() {
  try {
    const token = generateJWT();
    return Response.json({ token });
  } catch (error) {
    console.error('Token generation error:', error);
    return Response.json({ error: 'Failed to generate token' }, { status: 500 });
  }
}
