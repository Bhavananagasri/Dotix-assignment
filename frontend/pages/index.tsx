import { GetServerSideProps } from 'next';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Play, Eye, Filter, RefreshCw } from 'lucide-react';
import JobForm from '../components/JobForm';
import JobDetail from '../components/JobDetail';

interface Job {
  id: number;
  taskName: string;
  payload: any;
  priority: 'Low' | 'Medium' | 'High';
  status: 'pending' | 'running' | 'completed';
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

interface DashboardProps {
  initialJobs: Job[];
}

export default function Dashboard({ initialJobs }: DashboardProps) {
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>(initialJobs);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    priority: ''
  });
  const [loading, setLoading] = useState(false);

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

  useEffect(() => {
    applyFilters();
  }, [jobs, filters]);

  const applyFilters = () => {
    let filtered = jobs;
    
    if (filters.status) {
      filtered = filtered.filter(job => job.status === filters.status);
    }
    
    if (filters.priority) {
      filtered = filtered.filter(job => job.priority === filters.priority);
    }
    
    setFilteredJobs(filtered);
  };

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE}/jobs`);
      setJobs(response.data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      alert('Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  const runJob = async (jobId: number) => {
    try {
      setLoading(true);
      await axios.post(`${API_BASE}/run-job/${jobId}`);
      
      // Poll for job completion every 2 seconds for up to 10 seconds
      let pollCount = 0;
      const pollInterval = setInterval(async () => {
        pollCount++;
        await fetchJobs();
        
        // Stop polling after 10 seconds or when job is completed
        if (pollCount >= 5) {
          clearInterval(pollInterval);
        }
      }, 2000);
      
      alert('Job execution started!');
    } catch (error: any) {
      console.error('Error running job:', error);
      alert(error.response?.data?.error || 'Failed to run job');
    } finally {
      setLoading(false);
    }
  };

  const completeJob = async (jobId: number) => {
    try {
      setLoading(true);
      await axios.post(`${API_BASE}/test/complete-job/${jobId}`);
      
      // Refresh jobs after completion
      await fetchJobs();
      
      alert('Job completed successfully!');
    } catch (error: any) {
      console.error('Error completing job:', error);
      alert(error.response?.data?.error || 'Failed to complete job');
    } finally {
      setLoading(false);
    }
  };

  const handleJobCreated = (newJob: Job) => {
    setJobs([newJob, ...jobs]);
    setShowForm(false);
  };

  const getStatusBadge = (status: string) => {
    const baseClass = 'status-badge';
    switch (status) {
      case 'pending': return `${baseClass} status-pending`;
      case 'running': return `${baseClass} status-running`;
      case 'completed': return `${baseClass} status-completed`;
      default: return baseClass;
    }
  };

  const getPriorityBadge = (priority: string) => {
    const baseClass = 'status-badge';
    switch (priority) {
      case 'High': return `${baseClass} priority-high`;
      case 'Medium': return `${baseClass} priority-medium`;
      case 'Low': return `${baseClass} priority-low`;
      default: return baseClass;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Job Scheduler Dashboard
          </h1>
          <p className="text-gray-600">
            Manage and monitor your background jobs
          </p>
        </div>

        {/* Actions Bar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setShowForm(true)}
                className="btn btn-primary flex items-center gap-2"
              >
                <Plus size={16} />
                Create Job
              </button>
              <button
                onClick={fetchJobs}
                disabled={loading}
                className="btn btn-secondary flex items-center gap-2"
              >
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2 items-center">
              <Filter size={16} className="text-gray-500" />
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="running">Running</option>
                <option value="completed">Completed</option>
              </select>
              <select
                value={filters.priority}
                onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">All Priority</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Jobs Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Task Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Priority
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredJobs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      {jobs.length === 0 ? 'No jobs found. Create your first job!' : 'No jobs match the current filters.'}
                    </td>
                  </tr>
                ) : (
                  filteredJobs.map((job) => (
                    <tr key={job.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        #{job.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {job.taskName}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={getPriorityBadge(job.priority)}>
                          {job.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={getStatusBadge(job.status)}>
                          {job.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(job.createdAt).toISOString().split('T')[0]} {new Date(job.createdAt).toTimeString().split(' ')[0]}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex gap-2">
                          <button
                            onClick={() => setSelectedJob(job)}
                            className="text-primary-600 hover:text-primary-900 flex items-center gap-1"
                          >
                            <Eye size={14} />
                            View
                          </button>
                          {job.status === 'pending' && (
                            <button
                              onClick={() => runJob(job.id)}
                              disabled={loading}
                              className="text-success-600 hover:text-success-900 flex items-center gap-1 disabled:opacity-50"
                            >
                              <Play size={14} />
                              Run
                            </button>
                          )}
                          {job.status === 'running' && (
                            <button
                              onClick={() => completeJob(job.id)}
                              disabled={loading}
                              className="text-blue-600 hover:text-blue-900 flex items-center gap-1 disabled:opacity-50"
                            >
                              Complete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Job Form Modal */}
        {showForm && (
          <JobForm
            onClose={() => setShowForm(false)}
            onJobCreated={handleJobCreated}
          />
        )}

        {/* Job Detail Modal */}
        {selectedJob && (
          <JobDetail
            job={selectedJob}
            onClose={() => setSelectedJob(null)}
            onJobRun={runJob}
          />
        )}
      </div>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async () => {
  try {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    const response = await axios.get(`${API_BASE}/jobs`);
    
    return {
      props: {
        initialJobs: response.data,
      },
    };
  } catch (error) {
    console.error('Error fetching initial jobs:', error);
    return {
      props: {
        initialJobs: [],
      },
    };
  }
};
