import { PaginatedResponse, Filters } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

export const api = {
  async getPeople(params: {
    page: number;
    limit: number;
    search?: string;
    hobbies?: string[];
    nationalities?: string[];
  }): Promise<PaginatedResponse> {
    const searchParams = new URLSearchParams({
      page: params.page.toString(),
      limit: params.limit.toString(),
    });

    if (params.search) {
      searchParams.append('search', params.search);
    }
    
    if (params.hobbies && params.hobbies.length > 0) {
      searchParams.append('hobbies', params.hobbies.join(','));
    }
    
    if (params.nationalities && params.nationalities.length > 0) {
      searchParams.append('nationalities', params.nationalities.join(','));
    }

    const response = await fetch(`${API_BASE_URL}/people?${searchParams}`);
    if (!response.ok) {
      throw new Error('Failed to fetch people');
    }
    return response.json();
  },

  async getFilters(): Promise<Filters> {
    const response = await fetch(`${API_BASE_URL}/filters`);
    if (!response.ok) {
      throw new Error('Failed to fetch filters');
    }
    return response.json();
  },

  async streamText(signal?: AbortSignal): Promise<ReadableStream<Uint8Array> | null> {
    const response = await fetch(`${API_BASE_URL}/stream-text`, {
      signal
    });
    if (!response.ok) {
      throw new Error('Failed to stream text');
    }
    return response.body;
  },

  async createProcessRequest(data: any): Promise<{ id: string; status: string }> {
    const response = await fetch(`${API_BASE_URL}/process-request`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      throw new Error('Failed to create process request');
    }
    return response.json();
  }
};