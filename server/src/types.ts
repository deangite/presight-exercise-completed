export interface Person {
  id: string;
  avatar: string;
  first_name: string;
  last_name: string;
  age: number;
  nationality: string;
  hobbies: string[];
}

export interface PaginatedResponse {
  data: Person[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface QueueItem {
  id: string;
  data: any;
  status: 'pending' | 'processing' | 'completed';
  result?: string;
}