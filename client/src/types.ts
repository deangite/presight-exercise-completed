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

export interface FilterItem {
  name: string;
  count: number;
}

export interface Filters {
  hobbies: FilterItem[];
  nationalities: FilterItem[];
}

export interface QueueRequest {
  id: string;
  status: 'pending' | 'processing' | 'completed';
  result?: string;
}