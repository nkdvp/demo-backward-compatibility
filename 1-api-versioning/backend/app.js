import express from 'express';
import cors from 'cors';
const app = express();

app.use(cors());
app.use(express.json());

// Mock data
const mockUsers = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com' },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com' },
  { id: 3, name: 'Carol Davis', email: 'carol@example.com' },
  { id: 4, name: 'David Brown', email: 'david@example.com' },
  { id: 5, name: 'Eve Wilson', email: 'eve@example.com' },
  { id: 6, name: 'Frank Miller', email: 'frank@example.com' },
  { id: 7, name: 'Grace Lee', email: 'grace@example.com' },
  { id: 8, name: 'Henry Clark', email: 'henry@example.com' },
  { id: 9, name: 'Ivy Martinez', email: 'ivy@example.com' },
  { id: 10, name: 'Jack Anderson', email: 'jack@example.com' },
];

// v1 - Original API (returns array directly)
app.get('/api/v1/users', (req, res) => {
  res.json(mockUsers);
});

// v2 - Added pagination (backward compatible, still returns array)
app.get('/api/v2/users', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const start = (page - 1) * limit;
  const end = start + limit;
  const users = mockUsers.slice(start, end);
  res.json(users);
});

// v3 - Changed response format (breaking change - wrapped in object)
app.get('/api/v3/users', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const start = (page - 1) * limit;
  const end = start + limit;
  const users = mockUsers.slice(start, end);
  
  // Breaking change: wrapped in data object
  res.json({ 
    data: users, 
    pagination: { 
      page, 
      limit, 
      total: mockUsers.length 
    } 
  });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});