import React, { useState, useCallback, useMemo } from 'react';
import { JobApplication, ApplicationStatus, ResumeData, View, ResumeVersion } from './types';
import { MOCK_JOBS, MOCK_RESUME } from './constants';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import ResumeBuilder from './components/ResumeBuilder';
import CoverLetterGenerator from './components/CoverLetterGenerator';
import JobFormModal from './components/JobFormModal';
import ResumeScanner from './components/ResumeScanner';
import MockInterview from './components/MockInterview';
import InterviewCopilot from './components/InterviewCopilot';

type SortKey = 'company' | 'status' | 'updatedAt';
type SortDirection = 'asc' | 'desc';

const App: React.FC = () => {
  const [jobs, setJobs] = useState<JobApplication[]>(MOCK_JOBS);
  const [resumeData, setResumeData] = useState<ResumeData>(MOCK_RESUME);
  const [resumeVersions, setResumeVersions] = useState<ResumeVersion[]>([]);
  const [currentView, setCurrentView] = useState<View>(View.Dashboard);
  const [jobToEdit, setJobToEdit] = useState<JobApplication | Partial<JobApplication> | null>(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const [filterStatus, setFilterStatus] = useState<ApplicationStatus | 'all'>('all');
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection }>({ key: 'updatedAt', direction: 'desc' });

  const handleSaveJob = useCallback((jobToSave: JobApplication | Omit<JobApplication, 'id'>) => {
    const jobWithUpdate = { ...jobToSave, updatedAt: new Date().toISOString() };
    if ('id' in jobWithUpdate && jobWithUpdate.id) {
      setJobs(prevJobs => 
        prevJobs.map(job => job.id === jobWithUpdate.id ? jobWithUpdate as JobApplication : job)
      );
    } else {
      const newJobWithId: JobApplication = { ...jobWithUpdate, id: Date.now() } as JobApplication;
      setJobs(prevJobs => [...prevJobs, newJobWithId]);
    }
    setJobToEdit(null);
    setLastUpdated(new Date());
  }, []);

  const handleEditJobClick = useCallback((job: JobApplication) => {
    setJobToEdit(job);
  }, []);

  const handleAddJobClick = useCallback(() => {
    setJobToEdit({
        title: '',
        company: '',
        location: '',
        url: '',
        notes: '',
        status: ApplicationStatus.Waiting,
        updatedAt: new Date().toISOString(),
    });
  }, []);

  const handleStatusChange = useCallback((jobId: number, newStatus: ApplicationStatus) => {
    setJobs(prevJobs =>
        prevJobs.map(job =>
            job.id === jobId ? { ...job, status: newStatus, updatedAt: new Date().toISOString() } : job
        )
    );
     setLastUpdated(new Date());
  }, []);
  
  const sortedAndFilteredJobs = useMemo(() => {
    let sortableJobs = [...jobs];
    if (filterStatus !== 'all') {
        sortableJobs = sortableJobs.filter(job => job.status === filterStatus);
    }
    sortableJobs.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
            return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
            return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
    });
    return sortableJobs;
  }, [jobs, filterStatus, sortConfig]);

  const requestSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
        direction = 'desc';
    }
    setSortConfig({ key, direction });
  };


  const renderContent = () => {
    switch (currentView) {
      case View.Dashboard:
        return (
          <Dashboard 
            jobs={sortedAndFilteredJobs}
            onEditJob={handleEditJobClick}
            onAddJob={handleAddJobClick}
            onStatusChange={handleStatusChange}
            lastUpdated={lastUpdated}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            sortConfig={sortConfig}
            requestSort={requestSort}
          />
        );
      case View.ResumeBuilder:
        return <ResumeBuilder 
                    resumeData={resumeData} 
                    setResumeData={setResumeData} 
                    versions={resumeVersions}
                    setVersions={setResumeVersions}
                />;
      case View.CoverLetter:
        return <CoverLetterGenerator resume={resumeData} />;
      case View.ResumeScanner:
        return <ResumeScanner resumeData={resumeData} />;
      case View.MockInterview:
        return <MockInterview />;
      case View.InterviewCopilot:
        return <InterviewCopilot resumeData={resumeData} />;
      default:
        return <div>View not found</div>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 bg-gradient-to-b from-pink-50 via-slate-50 to-slate-50">
      <Header currentView={currentView} setCurrentView={setCurrentView} />
      <main className="p-4 sm:p-6 lg:p-8 max-w-full mx-auto">
        {renderContent()}
      </main>
      
      {jobToEdit && (
        <JobFormModal 
          job={jobToEdit}
          onSave={handleSaveJob}
          onCancel={() => setJobToEdit(null)}
        />
      )}
    </div>
  );
};

export default App;
