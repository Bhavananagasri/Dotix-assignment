const express = require('express');
const cors = require('cors');
const app = express();
const port = 8080;

// Middleware
app.use(cors());
app.use(express.json());

// Store received webhooks
let receivedWebhooks = [];

// Webhook endpoint to receive job completion notifications
app.post('/webhook', (req, res) => {
  console.log('📡 WEBHOOK RECEIVED!');
  console.log('📦 Payload:', JSON.stringify(req.body, null, 2));
  
  // Store the webhook
  receivedWebhooks.push({
    timestamp: new Date().toISOString(),
    data: req.body
  });
  
  // Respond to acknowledge receipt
  res.status(200).json({ 
    message: 'Webhook received successfully',
    receivedAt: new Date().toISOString()
  });
});

// Endpoint to view received webhooks
app.get('/webhooks', (req, res) => {
  res.json({
    total: receivedWebhooks.length,
    webhooks: receivedWebhooks
  });
});

// Endpoint to clear webhooks
app.delete('/webhooks', (req, res) => {
  receivedWebhooks = [];
  res.json({ message: 'Webhooks cleared' });
});

// Root endpoint
app.get('/', (req, res) => {
  res.send(`
    <h1>🪝 Webhook Test Server</h1>
    <h2>Endpoints:</h2>
    <ul>
      <li><strong>POST /webhook</strong> - Receive webhooks</li>
      <li><strong>GET /webhooks</strong> - View received webhooks</li>
      <li><strong>DELETE /webhooks</strong> - Clear webhooks</li>
    </ul>
    <p>Current webhooks received: ${receivedWebhooks.length}</p>
  `);
});

app.listen(port, () => {
  console.log(`🪝 Webhook test server running on http://localhost:${port}`);
  console.log(`📡 Webhook endpoint: http://localhost:${port}/webhook`);
  console.log(`📋 View webhooks: http://localhost:${port}/webhooks`);
});
