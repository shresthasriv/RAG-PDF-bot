import { useState } from 'react';

interface LandingPageProps {
  onUploadSuccess: (documentId: string, filename: string, sessionId: string) => void;
  jwtToken: string;
}

export default function LandingPage({ onUploadSuccess, jwtToken }: LandingPageProps) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFileUpload = async (file: File) => {
    setUploading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${jwtToken}`,
        },
      });

      const data = await response.json();

      if (data.success) {
        onUploadSuccess(data.documentId, data.filename, data.sessionId || '');
      }
    } catch (error) {
      console.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    const file = e.dataTransfer.files[0];
    if (file?.type === 'application/pdf') {
      handleFileUpload(file);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 bg-white">
      <div className="max-w-md w-full animate-in fade-in-0 slide-in-from-bottom-4 duration-700">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2 animate-in fade-in-0 slide-in-from-top-4 duration-500 delay-200">
            PDF Assistant
          </h1>
          <p className="text-gray-600 text-lg animate-in fade-in-0 slide-in-from-top-4 duration-500 delay-300">
            Upload your PDF and start chatting with AI
          </p>
        </div>

        {/* Upload Area */}
        <div
          className={`relative bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg transition-all duration-300 hover:border-gray-400 hover:shadow-lg hover:-translate-y-1 ${
            dragOver ? 'border-black bg-gray-100 scale-105 shadow-xl -translate-y-2' : ''
          } ${uploading ? 'pointer-events-none' : ''} animate-in fade-in-0 slide-in-from-bottom-4 duration-500 delay-500`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          <div className="p-8 text-center">
            {uploading ? (
              <div className="py-8 animate-in fade-in-0 duration-300">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-black mx-auto mb-4"></div>
                <p className="text-gray-900 font-medium animate-pulse">Processing your PDF...</p>
                <p className="text-sm text-gray-600 mt-2">This may take a few moments</p>
              </div>
            ) : (
              <div>
                <div className="mb-6">
                  <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Upload your PDF</h3>
                <p className="text-gray-700 mb-6">Drag and drop your PDF here, or click to browse</p>

                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileInput}
                  className="hidden"
                  id="file-input"
                />
                <label
                  htmlFor="file-input"
                  className="inline-flex items-center px-6 py-3 bg-black text-white font-medium rounded-lg cursor-pointer hover:bg-gray-800 transition-all duration-200 transform hover:scale-105 hover:shadow-lg active:scale-95 animate-in fade-in-0 slide-in-from-bottom-4 duration-500 delay-700"
                >
                  <svg className="w-5 h-5 mr-2 transition-transform duration-200 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Choose PDF
                </label>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
