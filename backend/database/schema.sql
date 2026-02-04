-- Job Scheduler Database Schema
-- Create database if not exists
CREATE DATABASE IF NOT EXISTS dotix_job_scheduler;
USE dotix_job_scheduler;

-- Create jobs table
CREATE TABLE IF NOT EXISTS jobs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  taskName VARCHAR(255) NOT NULL,
  payload JSON,
  priority ENUM('Low', 'Medium', 'High') NOT NULL,
  status ENUM('pending', 'running', 'completed') NOT NULL DEFAULT 'pending',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  completedAt TIMESTAMP NULL
);

-- Add indexes for better performance on filtered queries
CREATE INDEX idx_status ON jobs(status);
CREATE INDEX idx_priority ON jobs(priority);
CREATE INDEX idx_created_at ON jobs(createdAt);

-- Sample data for testing (optional)
INSERT INTO jobs (taskName, payload, priority, status) VALUES
('Send Welcome Email', '{"email": "user@example.com", "template": "welcome"}', 'High', 'pending'),
('Generate Monthly Report', '{"month": "January", "year": 2024}', 'Medium', 'pending'),
('Sync User Data', '{"source": "crm", "target": "database"}', 'Low', 'pending');
