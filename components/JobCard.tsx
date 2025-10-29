import React from 'react';
import { JobApplication } from '../types';
import { PencilIcon, TrashIcon, ExternalLinkIcon, BuildingOfficeIcon } from './Icons';

interface JobCardProps {
  job: JobApplication;
  onEdit: (job: JobApplication) => void;
  onDelete: (jobId: number) => void;
}

const timeAgo = (date: Date): string => {
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 5) return "Just now";
  if (seconds < 60) return `${seconds} seconds ago`;
  
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;

  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
};

const JobCard: React.FC<JobCardProps> = ({ job, onEdit, onDelete }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm p-3 border border-slate-200 hover:shadow-md hover:border-primary transition-all cursor-pointer group" onClick={() => onEdit(job)}>
      <div className="flex items-center space-x-3 mb-3">
        <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0">
          <BuildingOfficeIcon className="w-6 h-6 text-slate-400" />
        </div>
        <div className="flex-grow overflow-hidden">
          <h3 className="font-semibold text-slate-800 text-sm truncate">{job.company}</h3>
          <p className="text-slate-600 truncate text-sm">{job.title}</p>
        </div>
      </div>

      <p className="text-xs text-slate-500 mb-3">{job.location}</p>

      <div className="flex justify-between items-center text-xs text-slate-500">
        {/* FIX: Property 'dateApplied' does not exist on type 'JobApplication'. Replaced with 'updatedAt' and added formatting. */}
        <span className="bg-slate-100 px-2 py-0.5 rounded-full">{timeAgo(new Date(job.updatedAt))}</span>
        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <a href={job.url} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-primary transition-colors">
              <ExternalLinkIcon className="w-4 h-4" />
          </a>
          <button onClick={(e) => { e.stopPropagation(); onEdit(job); }} className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-yellow-500 transition-colors">
              <PencilIcon className="w-4 h-4" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onDelete(job.id); }} className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-red-500 transition-colors">
              <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobCard;
