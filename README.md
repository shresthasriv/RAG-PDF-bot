# PDF RAG Q&A Application

## Architecture & Approach

### Backend Architecture
- **Next.js API Routes**: Server-side API endpoints
- **PostgreSQL + pgvector**: Vector database for embeddings storage
- **JWT Authentication**: Short-lived tokens for API protection
- **Session-based Chat**: Persistent conversations with message history

### RAG Implementation
1. **Document Processing**:
   - PDF text extraction using `pdf-extraction`
   - Text chunking with overlap (1000 chars, 200 overlap)
   - Vector embeddings generation using OpenAI `text-embedding-3-small`

2. **Question Answering**:
   - User question → embedding → similarity search
   - Retrieve relevant document chunks
   - Context-aware response generation using GPT-4

3. **Security**:
   - JWT tokens generated on app startup (24-hour expiry)
   - All API calls require `Authorization: Bearer <token>` header
   - Server-side token validation before processing requests

## Setup Instructions

### Prerequisites
- Node.js 18+
- PostgreSQL database (Supabase recommended)
- OpenAI API key

### Installation

1. **Clone and install dependencies**:
```bash
npm install
```

2. **Setup Database**:
run this query in your PostgreSQL database
```bash
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename VARCHAR(255) NOT NULL,
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL, -- 'user' or 'assistant'
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  embedding vector(1536),
  chunk_index INTEGER
);

CREATE INDEX embeddings_vector_idx ON embeddings USING hnsw (embedding vector_cosine_ops);
```

3. **Configure Environment Variables**:
Create `.env.local` file:
```bash
OPENAI_API_KEY=sk-your-openai-api-key-here
DATABASE_URL=postgresql://postgres:[password]@[host]:[port]/postgres
API_SECRET_KEY=your-super-secret-key-for-jwt-signing
```

4. **Start Development Server**:
```bash
npm run dev
```

## Security Implementation

### JWT Authentication Flow
1. **Token Generation**: Frontend fetches JWT from `/api/auth/token` on app load
2. **Token Storage**: Token stored in memory (not localStorage for security)
3. **API Calls**: Every request includes `Authorization: Bearer <token>` header
4. **Validation**: Server validates JWT signature and expiry before processing

### Protected Endpoints
- `POST /api/upload` - PDF upload with text extraction and embedding generation
- `POST /api/chat` - Question answering with RAG retrieval
- `GET /api/messages` - Fetch chat history for sessions



## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/token/     # JWT token generation
│   │   ├── upload/         # PDF upload & processing
│   │   ├── chat/           # Question answering
│   │   └── messages/       # Chat history
│   ├── page.tsx            # Main app component
│   └── globals.css         # Global styles
├── components/
│   ├── LandingPage.tsx     # PDF upload interface
│   └── ChatRoom.tsx        # Chat interface
├── lib/
│   ├── auth.ts             # JWT authentication logic
│   ├── database.ts         # Database operations
│   ├── openai.ts           # OpenAI API integration
│   └── pdf.ts              # PDF processing utilities
└── types/
    └── pdf-extraction.d.ts # TypeScript declarations
```

