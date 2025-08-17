import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface ProcessResult {
  id: string;
  result: string;
}

export const useSocket = () => {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [processResults, setProcessResults] = useState<ProcessResult[]>([]);

  useEffect(() => {
    socketRef.current = io('http://localhost:3001');
    
    socketRef.current.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to server');
    });

    socketRef.current.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from server');
    });

    socketRef.current.on('processResult', (data: ProcessResult) => {
      setProcessResults(prev => [...prev, data]);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  const clearResults = () => {
    setProcessResults([]);
  };

  return {
    socket: socketRef.current,
    isConnected,
    processResults,
    clearResults
  };
};