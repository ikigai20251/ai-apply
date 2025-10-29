import React from 'react';
import { ResumeData } from '../types';

interface ResumePreviewProps {
  resumeData: ResumeData;
}

const ResumePreview: React.FC<ResumePreviewProps> = ({ resumeData }) => {
  const isModern = resumeData.template === 'modern';

  return (
    <div className={`bg-white w-full max-w-4xl mx-auto border border-slate-200 ${isModern ? 'p-0' : 'p-8'}`}>
      {/* Modern Template Header */}
      {isModern && (
        <header className="bg-slate-800 text-white p-8">
            <h1 className="text-4xl font-bold">{resumeData.name || "Your Name"}</h1>
            <p className="mt-2 text-sm text-slate-300">
              {resumeData.email} {resumeData.phone && `| ${resumeData.phone}`} {resumeData.linkedin && `| ${resumeData.linkedin}`}
            </p>
        </header>
      )}

      <div className={isModern ? 'p-8' : ''}>
        {/* Classic Template Header */}
        {!isModern && (
            <header className="text-center mb-8 border-b border-slate-200 pb-4">
            <h1 className="text-4xl font-bold text-slate-800">{resumeData.name || "Your Name"}</h1>
            <p className="text-slate-600 mt-2 text-sm">
                {resumeData.email} {resumeData.phone && `| ${resumeData.phone}`} {resumeData.linkedin && `| ${resumeData.linkedin}`}
            </p>
            </header>
        )}
        
        {resumeData.summary && (
            <section>
            <h2 className={`section-heading ${isModern ? 'modern-heading' : 'classic-heading'}`}>Summary</h2>
            <p className="text-slate-700 text-sm leading-relaxed">{resumeData.summary}</p>
            </section>
        )}

        {resumeData.experience && resumeData.experience.length > 0 && (
            <section className="mt-6">
            <h2 className={`section-heading ${isModern ? 'modern-heading' : 'classic-heading'}`}>Experience</h2>
            {resumeData.experience.map(exp => (
                <div key={exp.id} className="mb-4">
                <h3 className="font-semibold text-slate-800">{exp.title || "Job Title"}</h3>
                <p className="text-sm text-slate-600">{exp.company}{exp.dates && ` | ${exp.dates}`}</p>
                <ul className="text-sm text-slate-700 mt-1 whitespace-pre-wrap list-disc list-inside">
                  {exp.description.split('\n').map((line, i) => line.trim() && <li key={i}>{line.replace(/^- /, '')}</li>)}
                </ul>
                </div>
            ))}
            </section>
        )}

        {resumeData.education && resumeData.education.length > 0 && (
            <section className="mt-6">
            <h2 className={`section-heading ${isModern ? 'modern-heading' : 'classic-heading'}`}>Education</h2>
            {resumeData.education.map(edu => (
                <div key={edu.id} className="mb-4">
                <h3 className="font-semibold text-slate-800">{edu.institution || "Institution"}</h3>
                <p className="text-sm text-slate-600">{edu.degree}{edu.dates && ` | ${edu.dates}`}</p>
                </div>
            ))}
            </section>
        )}

        {resumeData.skills && resumeData.skills.length > 0 && (
            <section className="mt-6">
            <h2 className={`section-heading ${isModern ? 'modern-heading' : 'classic-heading'}`}>Skills</h2>
            <div className="flex flex-wrap gap-2">
                {resumeData.skills.filter(s => s).map(skill => (
                <span key={skill} className={`${isModern ? 'bg-slate-200 text-slate-800' : 'bg-slate-100 text-slate-700'} text-xs font-medium px-3 py-1 rounded-full`}>{skill}</span>
                ))}
            </div>
            </section>
        )}
      </div>

      <style>{`
        .classic-heading {
          @apply text-xl font-bold text-primary mb-2 border-b-2 border-primary-light pb-1;
        }
        .modern-heading {
          @apply text-lg font-bold uppercase tracking-wider text-slate-600 mb-2 border-b border-slate-300 pb-1;
        }
        @media print {
            @page {
                margin: 0;
                size: A4;
            }
            body {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            .resume-preview-container {
                box-shadow: none !important;
                border: none !important;
                border-radius: 0 !important;
                height: 100% !important;
                overflow: visible !important;
            }
        }
      `}</style>
    </div>
  );
};

export default ResumePreview;
