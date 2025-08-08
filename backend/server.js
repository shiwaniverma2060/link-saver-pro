console.log('Starting server...');

require('dotenv').config();
console.log('Environment loaded');

const express = require('express');
const cors = require('cors');

console.log('Express modules loaded');

const app = express();
const PORT = process.env.PORT || 5000;

console.log(`Port set to: ${PORT}`);

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

console.log('Middleware configured');

// Initialize database first
try {
  const db = require('./database');
  console.log('Database module loaded successfully');
} catch (error) {
  console.error('Database loading error:', error);
  process.exit(1);
}

// Routes
try {
  app.use('/api/users', require('./routes/users'));
  app.use('/api/bookmarks', require('./routes/bookmarks'));
  console.log('Routes loaded successfully');
} catch (error) {
  console.error('Routes loading error:', error);
  process.exit(1);
}

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'Link Saver API is running!', 
    version: '1.0.0',
    endpoints: {
      auth: '/api/users',
      bookmarks: '/api/bookmarks'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, (err) => {
  if (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}`);
});

// Handle process termination gracefully
process.on('SIGINT', () => {
  console.log('\nReceived SIGINT. Graceful shutdown...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('Received SIGTERM. Graceful shutdown...');
  process.exit(0);
});

console.log('Server setup complete, waiting for port binding...');
