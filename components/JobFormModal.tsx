import React, { useState, useEffect } from 'react';
import { JobApplication, ApplicationStatus } from '../types';
import { XIcon } from './Icons';

interface JobFormModalProps {
  job: JobApplication | Partial<JobApplication>;
  onSave: (job: JobApplication | Omit<JobApplication, 'id'>) => void;
  onCancel: () => void;
}

const JobFormModal: React.FC<JobFormModalProps> = ({ job, onSave, onCancel }) => {
  const [formData, setFormData] = useState(job);

  useEffect(() => {
    setFormData(job);
  }, [job]);

  const getFormattedDate = (isoDate?: string) => {
    if (!isoDate) return '';
    return isoDate.split('T')[0];
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData as JobApplication | Omit<JobApplication, 'id'>);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4 transition-opacity">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg">
        <form onSubmit={handleSubmit}>
          <div className="p-6 border-b">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-800">
                {'id' in job && job.id ? 'Edit Job Application' : 'Add New Job'}
              </h2>
              <button type="button" onClick={onCancel} className="p-1 rounded-full hover:bg-slate-100">
                <XIcon className="w-6 h-6 text-slate-500" />
              </button>
            </div>
          </div>
          <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="title" className="form-label">Job Title</label>
                <input id="title" name="title" value={formData.title || ''} onChange={handleChange} className="form-input" required />
              </div>
              <div>
                <label htmlFor="company" className="form-label">Company</label>
                <input id="company" name="company" value={formData.company || ''} onChange={handleChange} className="form-input" required />
              </div>
            </div>
            <div>
              <label htmlFor="location" className="form-label">Location</label>
              <input id="location" name="location" value={formData.location || ''} onChange={handleChange} className="form-input" />
            </div>
            <div>
              <label htmlFor="url" className="form-label">Job Post URL</label>
              <input id="url" type="url" name="url" value={formData.url || ''} onChange={handleChange} className="form-input" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="status" className="form-label">Status</label>
                    <select id="status" name="status" value={formData.status || ApplicationStatus.Waiting} onChange={handleChange} className="form-input">
                    {Object.values(ApplicationStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="updatedAt" className="form-label">Date</label>
                    <input id="updatedAt" type="date" name="updatedAt" value={getFormattedDate(formData.updatedAt)} onChange={handleChange} className="form-input" />
                </div>
            </div>
            <div>
              <label htmlFor="notes" className="form-label">Notes</label>
              <textarea id="notes" name="notes" value={formData.notes || ''} onChange={handleChange} className="form-textarea h-24"></textarea>
            </div>
          </div>
          <div className="p-6 bg-slate-50 rounded-b-lg flex justify-end space-x-3">
            <button type="button" onClick={onCancel} className="px-4 py-2 rounded-md bg-white border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-md bg-primary text-white font-semibold hover:bg-primary-hover">
              Save
            </button>
          </div>
        </form>
      </div>
       <style>{`
        .form-label { @apply block text-sm font-medium text-slate-600 mb-1; }
        .form-input, .form-textarea { @apply w-full border-slate-300 rounded-md shadow-sm focus:ring-primary focus:border-primary; }
      `}</style>
    </div>
  );
};

export default JobFormModal;