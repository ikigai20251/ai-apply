import { ReactNode } from 'react';

export enum ApplicationStatus {
  Waiting = 'Waiting',
  Applied = 'Applied',
  Interview = 'Interview',
  Offer = 'Offer',
  Rejected = 'Rejected',
}

export interface JobApplication {
  id: number;
  title: string;
  company: string;
  location: string;
  status: ApplicationStatus;
  updatedAt: string;
  url: string;
  notes?: string;
  fitScore?: number;
}

export interface WorkExperience {
  id: number;
  title: string;
  company: string;
  dates: string;
  description: string;
}

export interface Education {
  id: number;
  institution: string;
  degree: string;
  dates: string;
}

export interface ResumeData {
  name: string;
  email: string;
  phone: string;
  linkedin: string;
  summary: string;
  experience: WorkExperience[];
  education: Education[];
  skills: string[];
  template: 'classic' | 'modern';
}

export interface ResumeVersion {
    id: number;
    savedAt: Date;
    resumeData: ResumeData;
}


export enum View {
  Dashboard = 'dashboard',
  ResumeBuilder = 'resume',
  CoverLetter = 'cover_letter',
  ResumeScanner = 'resume_scanner',
  MockInterview = 'mock_interview',
  InterviewCopilot = 'interview_copilot',
}

export interface NavItem {
    view: View;
    label: string;
    icon: ReactNode;
}
