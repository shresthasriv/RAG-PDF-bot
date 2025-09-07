'use client';

import { useState, useEffect } from 'react';
import LandingPage from '@/components/LandingPage';
import ChatRoom from '@/components/ChatRoom';

type AppState = 'landing' | 'chat';

export default function Home() {
  const [appState, setAppState] = useState<AppState>('landing');
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [filename, setFilename] = useState<string>('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [jwtToken, setJwtToken] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Get JWT token on app start
    const getToken = async () => {
      try {
        const response = await fetch('/api/auth/token');
        const data = await response.json();
        if (data.token) {
          setJwtToken(data.token);
        }
      } catch (error) {
        console.error('Failed to get JWT token:', error);
      } finally {
        setIsLoading(false);
      }
    };

    getToken();
  }, []);

  const handleUploadSuccess = (docId: string, name: string, sessId: string) => {
    setDocumentId(docId);
    setFilename(name);
    setSessionId(sessId);
    setAppState('chat');
  };

  const handleNewUpload = () => {
    setAppState('landing');
    setDocumentId(null);
    setFilename('');
    setSessionId(null);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Content */}
      <div className="relative z-10">
        {isLoading ? (
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center animate-in fade-in-0 duration-500">
              <div className="w-16 h-16 border-4 border-gray-300 border-t-black rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600 text-lg">Initializing PDF Assistant...</p>
            </div>
          </div>
        ) : (
          <>
            <div className={`transition-all duration-500 ease-in-out ${
              appState === 'landing'
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 -translate-y-4'
            }`}>
              {appState === 'landing' && (
                <LandingPage onUploadSuccess={handleUploadSuccess} jwtToken={jwtToken} />
              )}
            </div>

            <div className={`transition-all duration-500 ease-in-out delay-150 ${
              appState === 'chat'
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-4'
            }`}>
              {appState === 'chat' && (
                <ChatRoom
                  documentId={documentId}
                  filename={filename}
                  sessionId={sessionId}
                  onNewUpload={handleNewUpload}
                  jwtToken={jwtToken}
                />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
