const fs = require('fs');
const path = require('path');

// Simple in-memory database fallback for development
class SimpleDB {
  constructor() {
    this.jobs = [];
    this.nextId = 1;
    this.dataFile = path.join(__dirname, 'jobs.json');
    this.loadData();
  }

  loadData() {
    try {
      console.log('📂 Loading data from:', this.dataFile);
      if (fs.existsSync(this.dataFile)) {
        const data = fs.readFileSync(this.dataFile, 'utf8');
        this.jobs = JSON.parse(data);
        this.nextId = Math.max(...this.jobs.map(j => j.id), 0) + 1;
        console.log(`✅ Loaded ${this.jobs.length} jobs. Next ID: ${this.nextId}`);
      } else {
        console.log('📝 No data file found, starting fresh');
      }
    } catch (error) {
      console.log('❌ Error loading data, starting with empty database:', error.message);
      this.jobs = [];
      this.nextId = 1;
    }
  }

  saveData() {
    try {
      fs.writeFileSync(this.dataFile, JSON.stringify(this.jobs, null, 2));
    } catch (error) {
      console.error('Error saving data:', error);
    }
  }

  async query(sql, params = []) {
    // Simple query simulation for basic operations
    if (sql.includes('INSERT INTO jobs')) {
      const job = {
        id: this.nextId++,
        taskName: params[0],
        payload: params[1],
        priority: params[2],
        status: params[3] || 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        completedAt: null
      };
      this.jobs.push(job);
      this.saveData();
      console.log('✅ Job created:', job);
      return { insertId: job.id };
    }
    
    if (sql.includes('SELECT * FROM jobs')) {
      let filteredJobs = [...this.jobs];
      
      if (sql.includes('WHERE id = ?')) {
        const searchId = parseInt(params[0]);
        filteredJobs = filteredJobs.filter(job => job.id === searchId);
        console.log('🔍 Searching for job ID:', searchId, 'Found:', filteredJobs.length);
      }
      
      if (sql.includes('WHERE status = ?')) {
        filteredJobs = filteredJobs.filter(job => job.status === params[0]);
      }
      
      if (sql.includes('AND priority = ?')) {
        filteredJobs = filteredJobs.filter(job => job.priority === params[1]);
      }
      
      console.log('📋 Jobs found:', filteredJobs.length);
      return filteredJobs;
    }
    
    if (sql.includes('UPDATE jobs SET status = ?')) {
      const jobId = parseInt(params[2]); // Fix: jobId is at index 2 when 3 params are sent
      const status = params[0];
      const completedAt = params[1];
      const job = this.jobs.find(j => j.id === jobId);
      if (job) {
        job.status = status;
        job.updatedAt = new Date().toISOString();
        if (status === 'completed' && completedAt) {
          job.completedAt = completedAt;
        } else if (status === 'completed') {
          job.completedAt = new Date().toISOString();
        }
        this.saveData();
        console.log('✅ Job updated:', job);
      } else {
        console.log('❌ Job not found for update:', jobId);
      }
      return { affectedRows: job ? 1 : 0 };
    }
    
    return [];
  }
}

const db = new SimpleDB();

module.exports = {
  pool: null, // Not used in simple mode
  async query(sql, params) {
    try {
      return await db.query(sql, params);
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    }
  }
};
