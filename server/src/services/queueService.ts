import { Worker } from 'worker_threads';
import { QueueItem } from '../types';
import { Server as SocketIOServer } from 'socket.io';

export class QueueService {
  private queue: QueueItem[] = [];
  private io: SocketIOServer;

  constructor(io: SocketIOServer) {
    this.io = io;
    this.processQueue();
  }

  addToQueue(data: any): string {
    const item: QueueItem = {
      id: Math.random().toString(36).substr(2, 9),
      data,
      status: 'pending'
    };
    
    this.queue.push(item);
    return item.id;
  }

  private async processQueue() {
    setInterval(() => {
      const pendingItem = this.queue.find(item => item.status === 'pending');
      
      if (pendingItem) {
        pendingItem.status = 'processing';
        this.processItem(pendingItem);
      }
    }, 100); // Check every 100ms
  }

  private async processItem(item: QueueItem) {
    // Simulate web worker processing with setTimeout
    setTimeout(() => {
      item.result = `Processed: ${JSON.stringify(item.data)} at ${new Date().toISOString()}`;
      item.status = 'completed';
      
      // Send result via websocket
      this.io.emit('processResult', {
        id: item.id,
        result: item.result
      });
    }, 2000); // 2 second delay as specified
  }

  getQueueItem(id: string): QueueItem | undefined {
    return this.queue.find(item => item.id === id);
  }
}