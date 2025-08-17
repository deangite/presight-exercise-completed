import express, { Request, Response } from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import { faker } from '@faker-js/faker';
import { generateMockData, getTopItems } from './data/mockData';
import { Person, PaginatedResponse } from './types';
import { QueueService } from './services/queueService';

const app = express();
const server = createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

const PORT: number = parseInt(process.env.PORT || '3001', 10);

const mockPeople = generateMockData(1000);
const queueService = new QueueService(io);

app.use(cors());
app.use(express.json());

// USE CASE 1: Paginated list with filtering and search
app.get('/api/people', (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const search = req.query.search as string || '';
  const hobbies = req.query.hobbies as string || '';
  const nationalities = req.query.nationalities as string || '';

  let filteredPeople = mockPeople;

  // Search filter
  if (search) {
    filteredPeople = filteredPeople.filter(person =>
      person.first_name.toLowerCase().includes(search.toLowerCase()) ||
      person.last_name.toLowerCase().includes(search.toLowerCase())
    );
  }

  // Hobbies filter
  if (hobbies) {
    const hobbiesArray = hobbies.split(',');
    filteredPeople = filteredPeople.filter(person =>
      hobbiesArray.some(hobby => person.hobbies.includes(hobby))
    );
  }

  // Nationality filter
  if (nationalities) {
    const nationalitiesArray = nationalities.split(',');
    filteredPeople = filteredPeople.filter(person =>
      nationalitiesArray.includes(person.nationality)
    );
  }

  // Pagination
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedData = filteredPeople.slice(startIndex, endIndex);

  const response: PaginatedResponse = {
    data: paginatedData,
    total: filteredPeople.length,
    page,
    limit,
    totalPages: Math.ceil(filteredPeople.length / limit)
  };

  res.json(response);
});

// Get top hobbies and nationalities for filters
app.get('/api/filters', (req: Request, res: Response) => {
  const topHobbies = getTopItems(mockPeople, 'hobbies', 20);
  const topNationalities = getTopItems(mockPeople, 'nationality', 20);

  res.json({
    hobbies: topHobbies,
    nationalities: topNationalities
  });
});

// USE CASE 2: Stream response
app.get('/api/stream-text', (req: Request, res: Response) => {
  const longText = faker.lorem.paragraphs(32);
  
  res.setHeader('Content-Type', 'text/plain');
  res.setHeader('Transfer-Encoding', 'chunked');
  
  let index = 0;
  const interval = setInterval(() => {
    if (index < longText.length) {
      res.write(longText[index]);
      index++;
    } else {
      res.end();
      clearInterval(interval);
    }
  }, 50); // Send one character every 50ms
});

// USE CASE 3: Queue processing with WebSocket
app.post('/api/process-request', (req: Request, res: Response) => {
  const requestData = req.body;
  const queueId = queueService.addToQueue(requestData);
  
  res.json({
    id: queueId,
    status: 'pending',
    message: 'Request queued for processing'
  });
});

app.get('/api/process-status/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const queueItem = queueService.getQueueItem(id);
  
  if (!queueItem) {
    return res.status(404).json({ error: 'Queue item not found' });
  }
  
  res.json({
    id: queueItem.id,
    status: queueItem.status,
    result: queueItem.result
  });
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});