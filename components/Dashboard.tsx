import React from 'react';
import { JobApplication, ApplicationStatus } from '../types';
import { 
    ClockIcon, TrendingUpIcon, EyeIcon, ExternalLinkIcon, QuestionMarkCircleIcon, 
    ChevronDownIcon, AdjustmentsHorizontalIcon, PlusIcon, ArrowUpIcon, ArrowDownIcon 
} from './Icons';

type SortKey = 'company' | 'status' | 'updatedAt';

interface DashboardProps {
  jobs: JobApplication[];
  onEditJob: (job: JobApplication) => void;
  onAddJob: () => void;
  onStatusChange: (jobId: number, newStatus: ApplicationStatus) => void;
  lastUpdated: Date;
  filterStatus: ApplicationStatus | 'all';
  setFilterStatus: (status: ApplicationStatus | 'all') => void;
  sortConfig: { key: SortKey; direction: string };
  requestSort: (key: SortKey) => void;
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


const statusStyles: { [key in ApplicationStatus]: string } = {
    [ApplicationStatus.Waiting]: 'bg-purple-100 text-purple-700',
    [ApplicationStatus.Applied]: 'bg-green-100 text-green-700',
    [ApplicationStatus.Interview]: 'bg-yellow-100 text-yellow-700',
    [ApplicationStatus.Offer]: 'bg-blue-100 text-blue-700',
    [ApplicationStatus.Rejected]: 'bg-red-100 text-red-700',
};

const SortableHeader: React.FC<{
    sortKey: SortKey,
    title: string,
    requestSort: (key: SortKey) => void,
    sortConfig: { key: SortKey; direction: string }
}> = ({ sortKey, title, requestSort, sortConfig }) => {
    const isSorted = sortConfig.key === sortKey;
    const Icon = isSorted ? (sortConfig.direction === 'asc' ? ArrowUpIcon : ArrowDownIcon) : null;
    return (
         <th className="p-4 font-semibold text-left cursor-pointer" onClick={() => requestSort(sortKey)}>
            <div className="flex items-center space-x-1">
                <span>{title}</span>
                {Icon && <Icon className="w-3 h-3"/>}
            </div>
        </th>
    )
}

const Dashboard: React.FC<DashboardProps> = ({ jobs, onEditJob, onAddJob, onStatusChange, lastUpdated, filterStatus, setFilterStatus, sortConfig, requestSort }) => {
    const lastUpdatedString = React.useMemo(() => timeAgo(lastUpdated), [lastUpdated]);
    
    const handleActionClick = (e: React.MouseEvent, action: () => void) => {
        e.stopPropagation();
        action();
    }

    return (
    <div className="max-w-7xl mx-auto">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="flex items-center space-x-3">
          <ClockIcon className="w-8 h-8 text-slate-400" />
          <div>
            <p className="text-sm text-slate-500">Status</p>
            <p className="text-3xl font-bold text-slate-900">Applying</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <TrendingUpIcon className="w-8 h-8 text-slate-400" />
          <div>
            <p className="text-sm text-slate-500">Jobs</p>
            <p className="text-3xl font-bold text-slate-900">{jobs.length}/{MOCK_JOBS.length}</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <EyeIcon className="w-8 h-8 text-slate-400" />
          <div>
            <p className="text-sm text-slate-500">Updated</p>
            <p className="text-3xl font-bold text-slate-900">{lastUpdatedString}</p>
          </div>
        </div>
      </div>

      {/* Jobs Table */}
      <div className="bg-white rounded-xl shadow-lg shadow-slate-200/50">
        <div className="p-6 flex justify-between items-center border-b border-slate-200">
            <div>
                <h2 className="text-xl font-bold text-slate-800">Jobs</h2>
            </div>
            <div className="flex items-center space-x-2">
                <div className="relative">
                    <select 
                        value={filterStatus} 
                        onChange={(e) => setFilterStatus(e.target.value as ApplicationStatus | 'all')}
                        className="appearance-none cursor-pointer flex items-center space-x-2 pl-3 pr-8 py-1.5 border rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-50 bg-white"
                    >
                        <option value="all">All Statuses</option>
                        {Object.values(ApplicationStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <ChevronDownIcon className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"/>
                </div>
                <button onClick={onAddJob} className="p-2 border rounded-lg text-slate-600 hover:bg-slate-50 hover:text-primary">
                    <PlusIcon className="w-5 h-5"/>
                </button>
            </div>
        </div>

        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-500">
                    <tr>
                        <SortableHeader sortKey="company" title="COMPANY NAME" requestSort={requestSort} sortConfig={sortConfig} />
                        <SortableHeader sortKey="status" title="STATUS" requestSort={requestSort} sortConfig={sortConfig} />
                        <SortableHeader sortKey="updatedAt" title="UPDATED AT" requestSort={requestSort} sortConfig={sortConfig} />
                        <th className="p-4 font-semibold text-left">JOB POSTING</th>
                        <th className="p-4 font-semibold text-left">ACTION</th>
                    </tr>
                </thead>
                <tbody>
                    {jobs.map(job => (
                        <tr key={job.id} className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer" onClick={() => onEditJob(job)}>
                            <td className="p-4 font-bold text-slate-800">{job.company}</td>
                            <td className="p-4">
                                <span className={`px-2 py-1 rounded-full font-semibold text-xs ${statusStyles[job.status]}`}>{job.status}</span>
                            </td>
                            <td className="p-4 text-slate-600">{timeAgo(new Date(job.updatedAt))}</td>
                            <td className="p-4 text-slate-600">
                                <a href={job.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex items-center space-x-1 group">
                                    <span>{job.title}</span>
                                    {job.url && <ExternalLinkIcon className="w-4 h-4 text-slate-400 group-hover:text-primary transition" />}
                                </a>
                            </td>
                            <td className="p-4">
                                <div className="flex items-center space-x-3 text-slate-600">
                                   {job.fitScore && (
                                     <div className="flex items-center font-bold text-green-600">
                                       <span>{job.fitScore}</span>
                                       <span className="ml-1 font-normal text-slate-500 text-xs">Perfect fit</span>
                                       <QuestionMarkCircleIcon className="w-4 h-4 ml-1 text-slate-400"/>
                                     </div>
                                   )}
                                   {job.status === ApplicationStatus.Waiting ? (
                                     <div className="flex items-center space-x-2">
                                         <button onClick={(e) => handleActionClick(e, () => onStatusChange(job.id, ApplicationStatus.Rejected))} className="px-3 py-1 text-xs font-bold bg-red-100 text-red-700 rounded-lg hover:bg-red-200">Reject</button>
                                         <button onClick={(e) => handleActionClick(e, () => onStatusChange(job.id, ApplicationStatus.Applied))} className="px-3 py-1 text-xs font-bold bg-green-100 text-green-700 rounded-lg hover:bg-green-200">Apply</button>
                                     </div>
                                   ) : <span className="text-slate-400">-</span>}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
             {jobs.length === 0 && (
                <div className="text-center text-slate-400 text-sm py-10">
                  No jobs match the current filter.
                </div>
              )}
        </div>
      </div>
    </div>
  );
};

// Need to add MOCK_JOBS to calculate total job count correctly
import { MOCK_JOBS } from '../constants';
export default Dashboard;
