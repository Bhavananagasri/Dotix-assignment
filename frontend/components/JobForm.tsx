import { useState } from 'react';
import axios from 'axios';
import { X, Save } from 'lucide-react';

interface JobFormProps {
  onClose: () => void;
  onJobCreated: (job: any) => void;
}

export default function JobForm({ onClose, onJobCreated }: JobFormProps) {
  const [formData, setFormData] = useState({
    taskName: '',
    payload: '',
    priority: 'Medium'
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.taskName.trim()) {
      newErrors.taskName = 'Task name is required';
    }

    if (!formData.priority) {
      newErrors.priority = 'Priority is required';
    }

    if (formData.payload) {
      try {
        JSON.parse(formData.payload);
      } catch (e) {
        newErrors.payload = 'Invalid JSON format';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      
      const payload = formData.payload ? JSON.parse(formData.payload) : {};
      
      const response = await axios.post(`${API_BASE}/jobs`, {
        taskName: formData.taskName,
        payload: payload,
        priority: formData.priority
      });

      onJobCreated(response.data.job);
      alert('Job created successfully!');
    } catch (error: any) {
      console.error('Error creating job:', error);
      alert(error.response?.data?.error || 'Failed to create job');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Create New Job
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Task Name */}
            <div>
              <label htmlFor="taskName" className="block text-sm font-medium text-gray-700 mb-1">
                Task Name *
              </label>
              <input
                type="text"
                id="taskName"
                name="taskName"
                value={formData.taskName}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                  errors.taskName ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="e.g., Send Welcome Email"
              />
              {errors.taskName && (
                <p className="mt-1 text-sm text-red-600">{errors.taskName}</p>
              )}
            </div>

            {/* Priority */}
            <div>
              <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
                Priority *
              </label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                  errors.priority ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
              {errors.priority && (
                <p className="mt-1 text-sm text-red-600">{errors.priority}</p>
              )}
            </div>

            {/* Payload */}
            <div>
              <label htmlFor="payload" className="block text-sm font-medium text-gray-700 mb-1">
                Payload (JSON)
              </label>
              <textarea
                id="payload"
                name="payload"
                value={formData.payload}
                onChange={handleChange}
                rows={4}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono text-sm ${
                  errors.payload ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder='{"email": "user@example.com", "template": "welcome"}'
              />
              {errors.payload && (
                <p className="mt-1 text-sm text-red-600">{errors.payload}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">
                Enter valid JSON or leave empty for default payload
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 btn btn-primary flex items-center justify-center gap-2"
              >
                <Save size={16} />
                {loading ? 'Creating...' : 'Create Job'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
