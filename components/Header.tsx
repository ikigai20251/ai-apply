import React, { useState, useRef, useEffect } from 'react';
import { View, NavItem } from '../types';
import { 
    BriefcaseIcon, DocumentTextIcon, MailIcon, ChartBarIcon, 
    SparklesIcon, ChevronDownIcon, DocumentSearchIcon, ChatAlt2Icon, ShieldCheckIcon 
} from './Icons';

interface HeaderProps {
  currentView: View;
  setCurrentView: (view: View) => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView }) => {
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const mainNavItems: NavItem[] = [
    { view: View.Dashboard, label: 'Job Tracker', icon: <BriefcaseIcon className="w-5 h-5" /> },
    { view: View.ResumeBuilder, label: 'Resume Builder', icon: <DocumentTextIcon className="w-5 h-5" /> },
    { view: View.CoverLetter, label: 'Cover Letter', icon: <MailIcon className="w-5 h-5" /> },
  ];

  const toolNavItems: NavItem[] = [
      { view: View.ResumeScanner, label: 'Resume Scanner', icon: <DocumentSearchIcon className="w-5 h-5" /> },
      { view: View.MockInterview, label: 'Mock Interview', icon: <ChatAlt2Icon className="w-5 h-5" /> },
      { view: View.InterviewCopilot, label: 'Interview Copilot', icon: <ShieldCheckIcon className="w-5 h-5" /> },
  ];

  const allNavItems = [...mainNavItems, ...toolNavItems];
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsToolsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isToolActive = toolNavItems.some(item => item.view === currentView);

  return (
    <header className="bg-white shadow-sm sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            <SparklesIcon className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold text-slate-800">Career Copilot</span>
          </div>
          <nav className="hidden md:flex space-x-2">
            {mainNavItems.map(item => (
              <button
                key={item.view}
                onClick={() => setCurrentView(item.view)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === item.view
                    ? 'bg-primary-light text-primary'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
            <div className="relative" ref={dropdownRef}>
                <button
                    onClick={() => setIsToolsOpen(!isToolsOpen)}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isToolActive ? 'bg-primary-light text-primary' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                    }`}
                >
                    <SparklesIcon className="w-5 h-5" />
                    <span>AI Tools</span>
                    <ChevronDownIcon className={`w-4 h-4 transition-transform ${isToolsOpen ? 'rotate-180' : ''}`} />
                </button>
                {isToolsOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 border border-slate-200">
                        {toolNavItems.map(item => (
                             <button
                                key={item.view}
                                onClick={() => { setCurrentView(item.view); setIsToolsOpen(false); }}
                                className={`w-full text-left flex items-center space-x-2 px-4 py-2 text-sm ${
                                    currentView === item.view ? 'bg-slate-100 text-primary' : 'text-slate-700 hover:bg-slate-100'
                                }`}
                            >
                                {item.icon}
                                <span>{item.label}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>
          </nav>
        </div>
      </div>
      {/* Mobile Nav */}
      <nav className="md:hidden flex justify-around p-1 border-t border-slate-200 bg-white overflow-x-auto">
        {allNavItems.map(item => (
           <button
             key={item.view}
             onClick={() => setCurrentView(item.view)}
             className={`flex flex-col items-center justify-center flex-shrink-0 w-24 p-2 rounded-md text-xs font-medium transition-colors ${
               currentView === item.view
                 ? 'bg-primary-light text-primary'
                 : 'text-slate-500 hover:bg-slate-100'
             }`}
           >
             {item.icon}
             <span className="mt-1 text-center">{item.label}</span>
           </button>
        ))}
      </nav>
    </header>
  );
};

export default Header;
