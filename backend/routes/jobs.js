const express = require('express');
const router = express.Router();
const db = require('../database/connection');
const axios = require('axios');

// GET /jobs - List all jobs with optional filters
router.get('/', async (req, res) => {
  try {
    let { status, priority } = req.query;
    let query = 'SELECT * FROM jobs WHERE 1=1';
    let params = [];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (priority) {
      query += ' AND priority = ?';
      params.push(priority);
    }

    query += ' ORDER BY createdAt DESC';

    const jobs = await db.query(query, params);
    res.json(jobs);
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
});

// GET /jobs/:id - Get job details by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = 'SELECT * FROM jobs WHERE id = ?';
    const jobs = await db.query(query, [id]);

    if (jobs.length === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json(jobs[0]);
  } catch (error) {
    console.error('Error fetching job:', error);
    res.status(500).json({ error: 'Failed to fetch job' });
  }
});

// POST /jobs - Create a new job
router.post('/', async (req, res) => {
  try {
    const { taskName, payload, priority } = req.body;

    // Validation
    if (!taskName || !priority) {
      return res.status(400).json({ error: 'taskName and priority are required' });
    }

    if (!['Low', 'Medium', 'High'].includes(priority)) {
      return res.status(400).json({ error: 'Priority must be Low, Medium, or High' });
    }

    // Parse payload or set empty object
    let parsedPayload = {};
    if (payload) {
      try {
        parsedPayload = typeof payload === 'string' ? JSON.parse(payload) : payload;
      } catch (e) {
        return res.status(400).json({ error: 'Invalid JSON in payload' });
      }
    }

    const query = `
      INSERT INTO jobs (taskName, payload, priority, status) 
      VALUES (?, ?, ?, 'pending')
    `;
    
    const result = await db.query(query, [taskName, JSON.stringify(parsedPayload), priority]);
    
    // Return the created job
    const createdJob = await db.query('SELECT * FROM jobs WHERE id = ?', [result.insertId]);
    
    res.status(201).json({
      message: 'Job created successfully',
      job: createdJob[0]
    });
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(500).json({ error: 'Failed to create job' });
  }
});

module.exports = router;
