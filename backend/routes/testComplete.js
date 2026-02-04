// Test endpoint to manually complete jobs and test webhooks
const express = require('express');
const router = express.Router();
const db = require('../database/connection');

// POST /test/complete-job/:id - Manually complete a job and trigger webhook
router.post('/complete-job/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log(`🧪 Manually completing job ${id}...`);
    
    // Update job to completed
    const completedAt = new Date();
    await db.query(
      'UPDATE jobs SET status = ?, completedAt = ? WHERE id = ?',
      ['completed', completedAt, id]
    );
    
    // Get updated job for webhook
    const updatedJob = await db.query('SELECT * FROM jobs WHERE id = ?', [id]);
    
    if (updatedJob.length > 0) {
      console.log(`✅ Job ${id} completed successfully`);
      
      // Trigger webhook
      const axios = require('axios');
      const webhookUrl = process.env.WEBHOOK_URL || 'http://localhost:3001/webhook/test';
      
      const webhookPayload = {
        jobId: updatedJob[0].id,
        taskName: updatedJob[0].taskName,
        priority: updatedJob[0].priority,
        payload: updatedJob[0].payload,
        status: updatedJob[0].status,
        completedAt: updatedJob[0].completedAt,
        timestamp: new Date().toISOString()
      };
      
      console.log('📡 Triggering webhook:', webhookUrl);
      console.log('📦 Webhook payload:', JSON.stringify(webhookPayload, null, 2));
      
      try {
        const response = await axios.post(webhookUrl, webhookPayload, {
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'Dotix-Job-Scheduler/1.0'
          },
          timeout: 10000
        });
        console.log('✅ Webhook sent successfully:', response.status);
      } catch (webhookError) {
        console.error('❌ Webhook failed:', webhookError.message);
      }
      
      res.json({ 
        message: 'Job completed and webhook triggered',
        job: updatedJob[0]
      });
    } else {
      res.status(404).json({ error: 'Job not found' });
    }
  } catch (error) {
    console.error('❌ Error completing job:', error);
    res.status(500).json({ error: 'Failed to complete job' });
  }
});

module.exports = router;
