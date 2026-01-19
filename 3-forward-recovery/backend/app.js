import express from 'express';
import jwt from 'jsonwebtoken';
import cors from 'cors';

const app = express();
const PORT = 3001;
app.use(cors());
app.use(express.json());

// Mock user database
const users = [
  { id: 1, username: 'alice', password: '1234', role: 'admin' },
  { id: 2, username: 'bob', password: '1234', role: 'user' },
  { id: 3, username: 'charlie', password: '1234', role: 'user' }
];

// Token management state
let tokenState = {
  currentVersion: 1,
  secretKeys: {
    1: 'initial-secret-key-v1', // Vulnerable key
    2: 'secure-secret-key-v2'   // New secure key
  },
  vulnerableVersion: 1,
  recoveryInitiated: false,
  recoveryStartTime: null,
  migratedTokens: new Set()
};

// Generate token with version
function generateToken(user, version = tokenState.currentVersion) {
  const payload = {
    userId: user.id,
    username: user.username,
    role: user.role,
    version: version,
    iat: Math.floor(Date.now() / 1000)
  };
  
  return jwt.sign(payload, tokenState.secretKeys[version], { expiresIn: '1h' });
}

// Verify token with version support
function verifyToken(token) {
  try {
    // First try to decode without verification to get version
    const decoded = jwt.decode(token);
    const version = decoded?.version || 1;
    
    // Verify with appropriate key
    return jwt.verify(token, tokenState.secretKeys[version]);
  } catch (error) {
    return null;
  }
}

// Check if token needs migration
function needsMigration(decodedToken) {
  return decodedToken.version === tokenState.vulnerableVersion && 
         tokenState.recoveryInitiated;
}

// Routes
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  const token = generateToken(user);
  res.json({ 
    token, 
    user: { id: user.id, username: user.username, role: user.role },
    tokenVersion: tokenState.currentVersion
  });
});

app.get('/api/protected', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  const decoded = verifyToken(token);
  
  if (!decoded) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  
  // Check if token needs migration
  const shouldMigrate = needsMigration(decoded);
  
  // Generate new token if migration is needed
  let newToken = null;
  if (shouldMigrate) {
    const user = users.find(u => u.id === decoded.userId);
    newToken = generateToken(user, tokenState.currentVersion);
    tokenState.migratedTokens.add(decoded.userId);
  }
  
  res.json({
    message: 'Access granted',
    user: decoded,
    tokenVersion: decoded.version,
    needsMigration: shouldMigrate,
    newToken: newToken
  });
});

app.post('/api/refresh', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  const decoded = verifyToken(token);
  
  if (!decoded) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  
  const user = users.find(u => u.id === decoded.userId);
  const newToken = generateToken(user, tokenState.currentVersion);
  
  res.json({ 
    token: newToken,
    tokenVersion: tokenState.currentVersion
  });
});

// Admin endpoints for demo
app.get('/api/admin/token-state', (req, res) => {
  res.json({
    ...tokenState,
    migratedTokens: Array.from(tokenState.migratedTokens)
  });
});

app.post('/api/admin/discover-vulnerability', (req, res) => {
  tokenState.recoveryInitiated = true;
  tokenState.recoveryStartTime = new Date().toISOString();
  res.json({ 
    message: 'Vulnerability discovered! Recovery initiated.',
    recoveryStartTime: tokenState.recoveryStartTime
  });
});

app.post('/api/admin/upgrade-token-version', (req, res) => {
  tokenState.currentVersion = 2;
  res.json({ 
    message: 'Token version upgraded to v2',
    currentVersion: tokenState.currentVersion
  });
});

app.post('/api/admin/reset-demo', (req, res) => {
  tokenState = {
    currentVersion: 1,
    secretKeys: {
      1: 'initial-secret-key-v1',
      2: 'secure-secret-key-v2'
    },
    vulnerableVersion: 1,
    recoveryInitiated: false,
    recoveryStartTime: null,
    migratedTokens: new Set()
  };
  res.json({ message: 'Demo reset to initial state' });
});

app.listen(PORT, () => {
  console.log(`Auth Token Recovery Demo running on http://localhost:${PORT}`);
});