// Simple webhook test endpoint
const express = require('express');
const router = express.Router();

// Store received webhooks
let webhooks = [];

// POST /webhook/test - Test webhook endpoint
router.post('/test', (req, res) => {
  console.log('📡 WEBHOOK RECEIVED!');
  console.log('📦 Payload:', JSON.stringify(req.body, null, 2));
  
  webhooks.push({
    timestamp: new Date().toISOString(),
    data: req.body
  });
  
  res.status(200).json({ 
    message: 'Webhook received successfully',
    receivedAt: new Date().toISOString(),
    totalWebhooks: webhooks.length
  });
});

// GET /webhook/test - View received webhooks
router.get('/test', (req, res) => {
  res.json({
    total: webhooks.length,
    webhooks: webhooks
  });
});

// DELETE /webhook/test - Clear webhooks
router.delete('/test', (req, res) => {
  webhooks = [];
  res.json({ message: 'Webhooks cleared' });
});

module.exports = router;
