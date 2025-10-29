import React, { useState, useCallback, useRef, KeyboardEvent } from 'react';
import { ResumeData, WorkExperience, Education, ResumeVersion } from '../types';
import { enhanceDescription, parseResume } from '../services/geminiService';
import ResumePreview from './ResumePreview';
import { 
    SparklesIcon, PlusIcon, TrashIcon, UserCircleIcon, IdentificationIcon, 
    AcademicCapIcon, WrenchScrewdriverIcon, XIcon, BriefcaseIcon,
    SaveIcon, ClockIcon, UploadIcon, DocumentDownloadIcon
} from './Icons';

interface ResumeBuilderProps {
  resumeData: ResumeData;
  setResumeData: React.Dispatch<React.SetStateAction<ResumeData>>;
  versions: ResumeVersion[];
  setVersions: React.Dispatch<React.SetStateAction<ResumeVersion[]>>;
}

type Section = 'contact' | 'summary' | 'experience' | 'education' | 'skills';
type ActiveModal = 'import' | 'versions' | null;

const ResumeBuilder: React.FC<ResumeBuilderProps> = ({ resumeData, setResumeData, versions, setVersions }) => {
  const [enhancingIndex, setEnhancingIndex] = useState<number | null>(null);
  const [activeSection, setActiveSection] = useState<Section>('contact');
  const [skillInput, setSkillInput] = useState('');
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [importText, setImportText] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  
  const skillInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setResumeData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleAddSkill = () => {
    if (skillInput && !resumeData.skills.includes(skillInput)) {
      setResumeData(prev => ({ ...prev, skills: [...prev.skills, skillInput] }));
      setSkillInput('');
    }
  };
  
  const handleSkillKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill();
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setResumeData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }));
  };

  const handleExperienceChange = (index: number, field: keyof WorkExperience, value: string) => {
    const newExperience = [...resumeData.experience];
    (newExperience[index] as any)[field] = value;
    setResumeData(prev => ({ ...prev, experience: newExperience }));
  };

  const addExperience = () => {
    setResumeData(prev => ({
      ...prev,
      experience: [...prev.experience, { id: Date.now(), title: '', company: '', dates: '', description: '' }]
    }));
  };
  
  const removeExperience = (index: number) => {
    setResumeData(prev => ({
        ...prev,
        experience: prev.experience.filter((_, i) => i !== index)
    }));
  };

  const handleEducationChange = (index: number, field: keyof Education, value: string) => {
    const newEducation = [...resumeData.education];
    (newEducation[index] as any)[field] = value;
    setResumeData(prev => ({ ...prev, education: newEducation }));
  };

  const addEducation = () => {
    setResumeData(prev => ({
      ...prev,
      education: [...prev.education, { id: Date.now(), institution: '', degree: '', dates: '' }]
    }));
  };
  
  const removeEducation = (index: number) => {
    setResumeData(prev => ({
        ...prev,
        education: prev.education.filter((_, i) => i !== index)
    }));
  };

  const handleEnhanceDescription = useCallback(async (index: number) => {
    setEnhancingIndex(index);
    const experience = resumeData.experience[index];
    try {
      const newDescription = await enhanceDescription(experience.title, experience.description);
      handleExperienceChange(index, 'description', newDescription.replace(/^- /gm, ''));
    } catch (error) {
      console.error("Failed to enhance description", error);
      alert("Could not enhance description. Please try again.");
    } finally {
      setEnhancingIndex(null);
    }
  }, [resumeData.experience]);

  const handleSaveVersion = () => {
      const newVersion: ResumeVersion = {
          id: Date.now(),
          savedAt: new Date(),
          resumeData: { ...resumeData },
      };
      setVersions(prev => [newVersion, ...prev]);
      alert('Resume version saved!');
  };

  const handleRestoreVersion = (version: ResumeVersion) => {
      if (window.confirm('Are you sure you want to restore this version? Any unsaved changes will be lost.')) {
          setResumeData(version.resumeData);
          setActiveModal(null);
      }
  };

  const handleParseResume = async () => {
      if (!importText.trim()) {
          alert("Please paste your resume text.");
          return;
      }
      setIsParsing(true);
      try {
          const parsedJson = await parseResume(importText);
          const parsedData = JSON.parse(parsedJson);
          setResumeData(prev => ({...prev, ...parsedData}));
          setActiveModal(null);
          setImportText('');
      } catch (error) {
          console.error("Failed to parse resume:", error);
          alert("Could not parse resume text. Please check the format.");
      } finally {
          setIsParsing(false);
      }
  }

  const handleExport = () => {
    window.print();
  }
  
  const navItems: { id: Section, label: string, icon: React.ReactNode }[] = [
      { id: 'contact', label: 'Contact', icon: <UserCircleIcon className="w-5 h-5" /> },
      { id: 'summary', label: 'Summary', icon: <IdentificationIcon className="w-5 h-5" /> },
      { id: 'experience', label: 'Experience', icon: <BriefcaseIcon className="w-5 h-5" /> },
      { id: 'education', label: 'Education', icon: <AcademicCapIcon className="w-5 h-5" /> },
      { id: 'skills', label: 'Skills', icon: <WrenchScrewdriverIcon className="w-5 h-5" /> },
  ];

  // FIX: Implement the renderActiveSection function to return a ReactNode, fixing the type error.
  const renderActiveSection = () => {
    switch (activeSection) {
      case 'contact':
        return (
          <div>
            <h2 className="form-section-title">Contact Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Full Name</label>
                <input name="name" value={resumeData.name} onChange={handleChange} className="form-input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Email</label>
                <input name="email" type="email" value={resumeData.email} onChange={handleChange} className="form-input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Phone</label>
                <input name="phone" value={resumeData.phone} onChange={handleChange} className="form-input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">LinkedIn</label>
                <input name="linkedin" value={resumeData.linkedin} onChange={handleChange} className="form-input" />
              </div>
            </div>
          </div>
        );
      case 'summary':
        return (
          <div>
            <h2 className="form-section-title">Professional Summary</h2>
            <textarea name="summary" value={resumeData.summary} onChange={handleChange} className="form-textarea h-40" />
          </div>
        );
      case 'experience':
        return (
          <div>
            <h2 className="form-section-title">Work Experience</h2>
            {resumeData.experience.map((exp, index) => (
              <div key={exp.id} className="p-4 border rounded-md mb-4 bg-slate-50/50">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input placeholder="Job Title" value={exp.title} onChange={(e) => handleExperienceChange(index, 'title', e.target.value)} className="form-input font-semibold" />
                  <input placeholder="Company" value={exp.company} onChange={(e) => handleExperienceChange(index, 'company', e.target.value)} className="form-input" />
                </div>
                <input placeholder="Dates (e.g., Jan 2020 - Present)" value={exp.dates} onChange={(e) => handleExperienceChange(index, 'dates', e.target.value)} className="form-input mt-2" />
                <textarea placeholder="Description of your role and achievements..." value={exp.description} onChange={(e) => handleExperienceChange(index, 'description', e.target.value)} className="form-textarea mt-2 h-32" />
                <div className="flex justify-end space-x-2 mt-2">
                   <button onClick={() => handleEnhanceDescription(index)} disabled={enhancingIndex === index} className="flex items-center space-x-1 text-xs font-semibold text-primary disabled:opacity-50 hover:underline">
                        <SparklesIcon className="w-4 h-4" />
                        <span>{enhancingIndex === index ? 'Enhancing...' : 'Enhance with AI'}</span>
                    </button>
                    <button onClick={() => removeExperience(index)} className="p-1 text-red-500 hover:text-red-700">
                        <TrashIcon className="w-4 h-4" />
                    </button>
                </div>
              </div>
            ))}
            <button onClick={addExperience} className="w-full flex justify-center items-center space-x-2 p-2 border-2 border-dashed rounded-md text-slate-500 hover:bg-slate-50 hover:border-slate-300">
                <PlusIcon className="w-5 h-5"/>
                <span>Add Experience</span>
            </button>
          </div>
        );
      case 'education':
        return (
            <div>
                <h2 className="form-section-title">Education</h2>
                {resumeData.education.map((edu, index) => (
                    <div key={edu.id} className="p-4 border rounded-md mb-4 bg-slate-50/50">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <input placeholder="Institution Name" value={edu.institution} onChange={(e) => handleEducationChange(index, 'institution', e.target.value)} className="form-input font-semibold" />
                            <input placeholder="Degree (e.g., B.S. in Computer Science)" value={edu.degree} onChange={(e) => handleEducationChange(index, 'degree', e.target.value)} className="form-input" />
                        </div>
                        <div className="flex items-center space-x-4">
                            <input placeholder="Dates (e.g., 2013 - 2017)" value={edu.dates} onChange={(e) => handleEducationChange(index, 'dates', e.target.value)} className="form-input mt-2 flex-grow" />
                             <button onClick={() => removeEducation(index)} className="p-1 text-red-500 hover:text-red-700 mt-2">
                                <TrashIcon className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ))}
                <button onClick={addEducation} className="w-full flex justify-center items-center space-x-2 p-2 border-2 border-dashed rounded-md text-slate-500 hover:bg-slate-50 hover:border-slate-300">
                    <PlusIcon className="w-5 h-5"/>
                    <span>Add Education</span>
                </button>
            </div>
        );
      case 'skills':
        return (
            <div>
                <h2 className="form-section-title">Skills</h2>
                <p className="text-sm text-slate-500 mb-4">Add relevant skills and press Enter or click the button.</p>
                <div className="flex space-x-2 mb-4">
                    <input 
                        ref={skillInputRef}
                        value={skillInput}
                        onChange={e => setSkillInput(e.target.value)}
                        onKeyDown={handleSkillKeyDown}
                        placeholder="e.g., React"
                        className="form-input"
                    />
                    <button onClick={handleAddSkill} className="btn-primary flex-shrink-0">Add</button>
                </div>
                <div className="flex flex-wrap gap-2">
                    {resumeData.skills.map(skill => (
                        <div key={skill} className="flex items-center bg-primary-light text-primary text-sm font-medium pl-3 pr-1 py-1 rounded-full">
                            <span>{skill}</span>
                            <button onClick={() => handleRemoveSkill(skill)} className="ml-1 p-0.5 rounded-full hover:bg-red-200 hover:text-red-700">
                                <XIcon className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="grid grid-cols-12 gap-6 h-full print:block">
      {/* Left Sidebar */}
      <div className="col-span-12 lg:col-span-3 xl:col-span-2 bg-white rounded-lg shadow-sm p-3 print:hidden">
        <div className="space-y-2">
            <h3 className="font-bold text-lg px-2">Builder</h3>
            {navItems.map(item => (
                <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center space-x-3 p-2 rounded-md text-sm font-medium transition-colors ${
                        activeSection === item.id 
                        ? 'bg-primary-light text-primary' 
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                >
                    {item.icon}
                    <span>{item.label}</span>
                </button>
            ))}
        </div>
        <div className="mt-4 pt-4 border-t space-y-2">
            <h3 className="font-bold text-lg px-2">Tools</h3>
             <div className="space-y-2">
                 <label className="block text-sm font-medium text-slate-600 px-2">Template</label>
                 <select value={resumeData.template} onChange={(e) => setResumeData(prev => ({...prev, template: e.target.value as 'classic' | 'modern'}))} className="form-input text-sm">
                     <option value="classic">Classic</option>
                     <option value="modern">Modern</option>
                 </select>
             </div>
             <button onClick={() => setActiveModal('import')} className="tool-button"><UploadIcon className="w-5 h-5"/><span>Import from Text</span></button>
             <button onClick={handleSaveVersion} className="tool-button"><SaveIcon className="w-5 h-5"/><span>Save Version</span></button>
             <button onClick={() => setActiveModal('versions')} className="tool-button"><ClockIcon className="w-5 h-5"/><span>Version History</span></button>
             <button onClick={handleExport} className="tool-button"><DocumentDownloadIcon className="w-5 h-5"/><span>Export as PDF</span></button>
        </div>
      </div>

      {/* Center Content Editor */}
      <div className="col-span-12 lg:col-span-9 xl:col-span-5 bg-white p-6 rounded-lg shadow-sm overflow-y-auto h-[calc(100vh-120px)] print:hidden">
        {renderActiveSection()}
      </div>

      {/* Right Preview */}
      <div className="hidden xl:block xl:col-span-5 print:block">
        <div className="sticky top-24 h-[calc(100vh-140px)] overflow-y-auto rounded-lg shadow-sm bg-white print:shadow-none print:h-auto print:overflow-visible">
            <ResumePreview resumeData={resumeData} />
        </div>
      </div>
      
       {/* Modals */}
       {activeModal === 'import' && (
           <div className="modal-backdrop">
               <div className="modal-content">
                    <h3 className="modal-title">Import from Text</h3>
                    <p className="text-sm text-slate-500 mb-4">Paste your existing resume here. The AI will parse it into the builder fields.</p>
                    <textarea value={importText} onChange={e => setImportText(e.target.value)} className="form-textarea h-64" placeholder="Paste resume..."></textarea>
                    <div className="modal-actions">
                        <button onClick={() => setActiveModal(null)} className="btn-secondary">Cancel</button>
                        <button onClick={handleParseResume} disabled={isParsing} className="btn-primary">
                            {isParsing ? 'Parsing...' : 'Parse Resume'}
                        </button>
                    </div>
               </div>
           </div>
       )}
       {activeModal === 'versions' && (
           <div className="modal-backdrop">
               <div className="modal-content">
                    <h3 className="modal-title">Version History</h3>
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                        {versions.length > 0 ? versions.map(v => (
                            <div key={v.id} className="flex justify-between items-center p-2 border rounded-md">
                                <span className="text-sm text-slate-600">Saved: {v.savedAt.toLocaleString()}</span>
                                <button onClick={() => handleRestoreVersion(v)} className="text-xs font-semibold text-primary hover:underline">Restore</button>
                            </div>
                        )) : <p className="text-sm text-slate-500 text-center py-4">No saved versions yet.</p>}
                    </div>
                    <div className="modal-actions">
                         <button onClick={() => setActiveModal(null)} className="btn-secondary">Close</button>
                    </div>
               </div>
           </div>
       )}
       
       <style>{`
        .form-input, .form-textarea { @apply w-full border-slate-300 rounded-md shadow-sm focus:ring-primary focus:border-primary; }
        .form-section-title { @apply text-xl font-bold text-slate-800 mb-4; }
        .tool-button { @apply w-full flex items-center space-x-3 p-2 rounded-md text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors text-left; }
        
        .modal-backdrop { @apply fixed inset-0 bg-black bg-opacity-50 z-30 flex items-center justify-center p-4; }
        .modal-content { @apply bg-white rounded-lg shadow-xl w-full max-w-lg p-6; }
        .modal-title { @apply text-xl font-bold text-slate-800 mb-2; }
        .modal-actions { @apply flex justify-end space-x-2 mt-6; }
        .btn-primary { @apply px-4 py-2 rounded-md bg-primary text-white font-semibold hover:bg-primary-hover disabled:opacity-50; }
        .btn-secondary { @apply px-4 py-2 rounded-md bg-white border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50; }

        @media print {
          body > div > div { padding: 0; margin: 0; }
          .print\\:hidden { display: none; }
          .print\\:block { display: block !important; }
          .print\\:shadow-none { box-shadow: none; }
          .print\\:h-auto { height: auto; }
          .print\\:overflow-visible { overflow: visible; }
          .page-break { page-break-after: always; }
        }
      `}</style>
    </div>
  );
};

export default ResumeBuilder;