const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Simple test route
app.get('/api/test', (req, res) => {
  res.json({ message: 'API is working!' });
});

// Serve static files - simplified version
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

console.log('Starting Farm Connect server...');

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

const usersRoutes = require('./api/users');
app.use('/api/users', usersRoutes);