const express = require('express');
const router = express.Router();
const db = require('../database/connection');
const axios = require('axios');

// POST /run-job/:id - Simulate job execution
router.post('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log('🚀 Starting job execution for ID:', id);
    
    // TEST: Simple setTimeout to see if it works at all
    console.log('🧪 Testing setTimeout...');
    setTimeout(() => {
      console.log('🧪 SIMPLE setTimeout FIRED!');
    }, 1000);
    
    // Check if job exists and is pending
    const jobQuery = 'SELECT * FROM jobs WHERE id = ?';
    const jobs = await db.query(jobQuery, [id]);
    
    if (jobs.length === 0) {
      console.log('❌ Job not found:', id);
      return res.status(404).json({ error: 'Job not found' });
    }
    
    const job = jobs[0];
    console.log('📋 Found job:', job);
    
    if (job.status !== 'pending') {
      console.log('⚠️ Job already', job.status);
      return res.status(400).json({ error: `Job is already ${job.status}` });
    }

    // Update status to running
    await db.query('UPDATE jobs SET status = ? WHERE id = ?', ['running', id]);
    console.log('✅ Job status updated to running');
    
    // Respond immediately to client
    res.json({ message: 'Job execution started', jobId: id });
    
    // Simulate background processing with immediate completion for testing
    console.log(`⏰ Starting job completion for job ${id}...`);
    
    // Use setTimeout with 0 delay instead of setImmediate to fix ID scoping
    setTimeout(async () => {
      try {
        console.log(`⏳ Job completion FIRED for job ${id}!`);
        
        // Update status to completed
        const completedAt = new Date();
        await db.query(
          'UPDATE jobs SET status = ?, completedAt = ? WHERE id = ?',
          ['completed', completedAt, id]
        );
        
        // Get updated job for webhook
        const updatedJob = await db.query('SELECT * FROM jobs WHERE id = ?', [id]);
        
        console.log(`✅ Job ${id} completed successfully`);
        
        // Trigger webhook (non-blocking)
        triggerWebhook(updatedJob[0]).catch(error => {
          console.error('⚠️ Webhook failed but job completed:', error.message);
        });
        
      } catch (error) {
        console.error(`❌ Error completing job ${id}:`, error);
      }
    }, 1000); // 1 second delay to simulate processing
    
  } catch (error) {
    console.error('Error running job:', error);
    res.status(500).json({ error: 'Failed to run job' });
  }
});

// Webhook trigger function
async function triggerWebhook(job) {
  try {
    const webhookUrl = process.env.WEBHOOK_URL || 'https://webhook.site/test-your-id-here';
    
    const webhookPayload = {
      jobId: job.id,
      taskName: job.taskName,
      priority: job.priority,
      payload: job.payload,
      status: job.status,
      completedAt: job.completedAt,
      timestamp: new Date().toISOString()
    };
    
    console.log('📡 Triggering webhook:', webhookUrl);
    console.log('📦 Webhook payload:', JSON.stringify(webhookPayload, null, 2));
    
    const response = await axios.post(webhookUrl, webhookPayload, {
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Dotix-Job-Scheduler/1.0'
      },
      timeout: 10000
    });
    
    console.log('✅ Webhook sent successfully:', response.status);
    return { success: true, status: response.status };
    
  } catch (error) {
    console.error('❌ Webhook failed:', error.message);
    return { success: false, error: error.message };
  }
}

module.exports = router;
