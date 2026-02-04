const express = require('express');
const router = express.Router();

// POST /webhooks/test - Test webhook endpoint for local testing
router.post('/test', (req, res) => {
  console.log('📨 Webhook test received:');
  console.log('Headers:', req.headers);
  console.log('Body:', req.body);
  console.log('Timestamp:', new Date().toISOString());
  
  res.json({
    message: 'Webhook received successfully',
    timestamp: new Date().toISOString(),
    receivedData: req.body
  });
});

// GET /webhooks/test - Simple test endpoint
router.get('/test', (req, res) => {
  res.json({
    message: 'Webhook test endpoint is working',
    timestamp: new Date().toISOString(),
    method: 'GET'
  });
});

module.exports = router;
