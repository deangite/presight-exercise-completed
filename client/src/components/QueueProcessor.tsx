import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useSocket } from '../hooks/useSocket';

interface QueueRequest {
  id: string;
  requestData: any;
  status: 'pending' | 'processing' | 'completed';
  result?: string;
  timestamp: number;
}

const QueueProcessor: React.FC = () => {
  const [requests, setRequests] = useState<QueueRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const { isConnected, processResults, clearResults } = useSocket();

  // Update request results when socket receives data
  useEffect(() => {
    processResults.forEach(result => {
      setRequests(prev => prev.map(req => 
        req.id === result.id 
          ? { ...req, status: 'completed' as const, result: result.result }
          : req
      ));
    });
  }, [processResults]);

  const createRequests = async () => {
    setLoading(true);
    const newRequests: QueueRequest[] = [];

    try {
      // Create 20 requests
      for (let i = 0; i < 20; i++) {
        const requestData = {
          requestNumber: i + 1,
          message: `Request ${i + 1}`,
          timestamp: Date.now(),
          randomData: Math.random().toString(36).substring(7)
        };

        const response = await api.createProcessRequest(requestData);
        
        newRequests.push({
          id: response.id,
          requestData,
          status: 'pending',
          timestamp: Date.now() + i
        });

        // Small delay between requests to make it more visible
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      setRequests(newRequests);
    } catch (error) {
      console.error('Failed to create requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearAllRequests = () => {
    setRequests([]);
    clearResults();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'processing':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return '⏳';
      case 'processing':
        return '⚙️';
      case 'completed':
        return '✅';
      default:
        return '❓';
    }
  };

  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const processingCount = requests.filter(r => r.status === 'processing').length;
  const completedCount = requests.filter(r => r.status === 'completed').length;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Queue Processor with WebSockets</h2>
        
        {/* Connection Status */}
        <div className="flex items-center gap-4 mb-6">
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
            isConnected 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            <div className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-green-500' : 'bg-red-500'
            } ${isConnected ? 'animate-pulse' : ''}`}></div>
            {isConnected ? 'Connected' : 'Disconnected'}
          </div>
          
          {requests.length > 0 && (
            <div className="text-sm text-gray-600">
              {pendingCount} pending, {processingCount} processing, {completedCount} completed
            </div>
          )}
        </div>

        {/* Control Buttons */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={createRequests}
            disabled={loading || !isConnected}
            className={`px-6 py-2 rounded-lg font-medium ${
              loading || !isConnected
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {loading ? 'Creating Requests...' : 'Create 20 Requests'}
          </button>
          
          <button
            onClick={clearAllRequests}
            disabled={loading}
            className={`px-6 py-2 rounded-lg font-medium ${
              loading
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-red-600 text-white hover:bg-red-700'
            }`}
          >
            Clear All
          </button>
        </div>

        {/* Requests Grid */}
        {requests.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {requests.map((request, index) => (
              <div
                key={request.id}
                className="border border-gray-200 rounded-lg p-4 bg-gray-50"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-gray-700">
                    Request #{index + 1}
                  </span>
                  <span className={`px-2 py-1 text-xs font-medium rounded border ${getStatusColor(request.status)}`}>
                    {getStatusIcon(request.status)} {request.status}
                  </span>
                </div>
                
                <div className="text-xs text-gray-600 mb-2">
                  ID: {request.id}
                </div>
                
                <div className="text-xs text-gray-600 mb-3">
                  Data: {request.requestData.message}
                </div>
                
                {request.status === 'completed' && request.result && (
                  <div className="mt-3 p-2 bg-white rounded border">
                    <div className="text-xs font-medium text-gray-700 mb-1">Result:</div>
                    <div className="text-xs text-gray-600 break-all">
                      {request.result}
                    </div>
                  </div>
                )}
                
                {request.status === 'pending' && (
                  <div className="flex items-center justify-center py-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600"></div>
                  </div>
                )}
                
                {request.status === 'processing' && (
                  <div className="flex items-center justify-center py-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {requests.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <div className="text-lg mb-2">No requests yet</div>
            <div className="text-sm">Click "Create 20 Requests" to start processing</div>
          </div>
        )}

        {/* Instructions */}
        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <h3 className="text-sm font-medium text-blue-900 mb-2">How it works:</h3>
          <ol className="text-sm text-blue-800 space-y-1">
            <li>1. Click "Create 20 Requests" to queue 20 processing requests</li>
            <li>2. Each request starts as "pending" and gets queued on the server</li>
            <li>3. The server processes requests one by one with a 2-second delay</li>
            <li>4. Results are sent back via WebSocket and displayed in real-time</li>
            <li>5. Watch the status change: pending → processing → completed</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default QueueProcessor;