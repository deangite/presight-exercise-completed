import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';

const StreamText: React.FC = () => {
  const [streamedText, setStreamedText] = useState('');
  const [finalText, setFinalText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const startStream = async () => {
    try {
      setStreamedText('');
      setFinalText('');
      setError(null);
      setIsStreaming(true);

      abortControllerRef.current = new AbortController();

      const stream = await api.streamText(abortControllerRef.current.signal);
      
      if (!stream) {
        throw new Error('Failed to get stream');
      }

      const reader = stream.getReader();
      const decoder = new TextDecoder();
      let text = '';

      try {
        while (true) {
          const { done, value } = await reader.read();

          if (done) {
            setIsStreaming(false);
            setFinalText(text);
            break;
          }

          const chunk = decoder.decode(value, { stream: true });
          text += chunk;
          setStreamedText(text);

          if (textRef.current) {
            textRef.current.scrollTop = textRef.current.scrollHeight;
          }
        }
      } finally {
        reader.releaseLock();
      }
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setError(err.message);
      }
      setIsStreaming(false);
    }
  };

  const stopStream = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
  };

  const clearText = () => {
    if (isStreaming && abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    
    setStreamedText('');
    setFinalText('');
    setError(null);
    setIsStreaming(false);
  };

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Streaming Text Display</h2>
        
        <div className="flex gap-3 mb-6">
          <button
            onClick={startStream}
            disabled={isStreaming}
            className={`px-4 py-2 rounded-lg font-medium ${
              isStreaming
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isStreaming ? 'Streaming...' : 'Start Stream'}
          </button>
          
          <button
            onClick={stopStream}
            disabled={!isStreaming}
            className={`px-4 py-2 rounded-lg font-medium ${
              !isStreaming
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-red-600 text-white hover:bg-red-700'
            }`}
          >
            Stop Stream
          </button>
          
          <button
            onClick={clearText}
            className="px-4 py-2 rounded-lg font-medium bg-gray-600 text-white hover:bg-gray-700"
          >
            Clear
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            Error: {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              Live Stream 
              {isStreaming && (
                <span className="ml-2 inline-flex items-center">
                  <span className="animate-pulse w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                  Streaming...
                </span>
              )}
            </h3>
            
            <div
              ref={textRef}
              className="w-full h-64 p-4 border border-gray-300 rounded-lg bg-gray-50 overflow-y-auto font-mono text-sm whitespace-pre-wrap"
            >
              {streamedText || (
                <span className="text-gray-400 italic">
                  Click "Start Stream" to begin streaming text...
                </span>
              )}
            </div>
            
            <div className="mt-2 text-sm text-gray-600">
              Characters streamed: {streamedText.length}
            </div>
          </div>

          {finalText && (
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                Final Complete Text
              </h3>
              
              <div className="w-full h-64 p-4 border border-gray-300 rounded-lg bg-green-50 overflow-y-auto font-mono text-sm whitespace-pre-wrap">
                {finalText}
              </div>
              
              <div className="mt-2 text-sm text-gray-600">
                Total characters: {finalText.length}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StreamText;