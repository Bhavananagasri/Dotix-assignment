const express = require('express');
const cors = require('cors');
require('dotenv').config();

const jobRoutes = require('./routes/jobs');
const webhookRoutes = require('./routes/webhooks');
const runJobRoutes = require('./routes/runJob');
const webhookTestRoutes = require('./routes/webhookTest');
const testCompleteRoutes = require('./routes/testComplete');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Routes
app.use('/jobs', jobRoutes);
app.use('/run-job', runJobRoutes);
app.use('/webhooks', webhookRoutes);
app.use('/webhook', webhookTestRoutes);
app.use('/test', testCompleteRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🪝 Webhook test: http://localhost:${PORT}/webhook/test`);
  console.log(`🧪 Job completion test: http://localhost:${PORT}/test/complete-job/:id`);
});
