import { useState } from 'react';
import { X, Play, Copy, Calendar, Clock, Package } from 'lucide-react';

interface JobDetailProps {
  job: any;
  onClose: () => void;
  onJobRun: (jobId: number) => void;
}

export default function JobDetail({ job, onClose, onJobRun }: JobDetailProps) {
  const [copied, setCopied] = useState(false);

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

  const copyToClipboard = () => {
    const payloadText = typeof job.payload === 'string' 
      ? job.payload 
      : JSON.stringify(job.payload, null, 2);
    
    navigator.clipboard.writeText(payloadText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatPayload = (payload: any) => {
    try {
      const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
      return JSON.stringify(parsed, null, 2);
    } catch (e) {
      return payload;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return `${date.toISOString().split('T')[0]} ${date.toTimeString().split(' ')[0]}`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Job Details
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Job Info */}
          <div className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  Job ID
                </label>
                <p className="text-gray-900 font-mono">#{job.id}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  Task Name
                </label>
                <p className="text-gray-900">{job.taskName}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  Priority
                </label>
                <span className={getPriorityBadge(job.priority)}>
                  {job.priority}
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  Status
                </label>
                <span className={getStatusBadge(job.status)}>
                  {job.status}
                </span>
              </div>
            </div>

            {/* Timestamps */}
            <div className="border-t pt-4">
              <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                <Clock size={16} />
                Timestamps
              </h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar size={14} className="text-gray-400" />
                  <span className="text-gray-500">Created:</span>
                  <span className="text-gray-900">{formatDate(job.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock size={14} className="text-gray-400" />
                  <span className="text-gray-500">Updated:</span>
                  <span className="text-gray-900">{formatDate(job.updatedAt)}</span>
                </div>
                {job.completedAt && (
                  <div className="flex items-center gap-2 text-sm">
                    <Clock size={14} className="text-green-500" />
                    <span className="text-gray-500">Completed:</span>
                    <span className="text-gray-900">{formatDate(job.completedAt)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Payload */}
            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-900 flex items-center gap-2">
                  <Package size={16} />
                  Payload
                </h3>
                <button
                  onClick={copyToClipboard}
                  className="text-gray-500 hover:text-gray-700 flex items-center gap-1 text-sm"
                >
                  <Copy size={14} />
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <div className="bg-gray-50 rounded-md p-4 overflow-x-auto">
                <pre className="text-sm text-gray-800 font-mono whitespace-pre-wrap">
                  {formatPayload(job.payload)}
                </pre>
              </div>
            </div>

            {/* Actions */}
            <div className="border-t pt-4">
              <div className="flex gap-3">
                {job.status === 'pending' && (
                  <button
                    onClick={() => onJobRun(job.id)}
                    className="btn btn-success flex items-center gap-2"
                  >
                    <Play size={16} />
                    Run Job
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="btn btn-secondary"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
