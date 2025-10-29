import React, { useState, useCallback } from 'react';
import { ResumeData } from '../types';
import { generateCoverLetter } from '../services/geminiService';
import { SparklesIcon, ClipboardCopyIcon } from './Icons';

interface CoverLetterGeneratorProps {
  resume: ResumeData;
}

const CoverLetterGenerator: React.FC<CoverLetterGeneratorProps> = ({ resume }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [refineInstruction, setRefineInstruction] = useState('');

  const handleGenerate = useCallback(async (instruction?: string) => {
    if (!jobDescription.trim()) {
      alert('Please paste a job description.');
      return;
    }
    setIsLoading(true);
    if (!instruction) {
      setCoverLetter('');
    }
    try {
      const letter = await generateCoverLetter(resume, jobDescription, instruction);
      setCoverLetter(letter);
    } catch (error) {
      console.error("Failed to generate/refine cover letter", error);
      setCoverLetter('Sorry, an error occurred during the process.');
    } finally {
      setIsLoading(false);
    }
  }, [resume, jobDescription]);

  const handleCopy = () => {
    navigator.clipboard.writeText(coverLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-800 mb-6">AI Cover Letter Generator</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-2">1. Paste Job Description</h2>
            <p className="text-sm text-slate-500 mb-4">Paste the full job description below. The AI will tailor your cover letter to it.</p>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste job description here..."
              className="w-full h-64 p-2 border border-slate-300 rounded-md focus:ring-primary focus:border-primary"
            />
          </div>
          <button
            onClick={() => handleGenerate()}
            disabled={isLoading}
            className="w-full flex justify-center items-center space-x-2 bg-primary text-white py-3 px-4 rounded-md font-semibold hover:bg-primary-hover disabled:opacity-50 disabled:cursor-wait transition-colors"
          >
            <SparklesIcon className="w-5 h-5"/>
            <span>{isLoading ? 'Generating...' : 'Generate Cover Letter'}</span>
          </button>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">2. Your Generated Cover Letter</h2>
            {coverLetter && !isLoading && (
              <button
                onClick={handleCopy}
                className="flex items-center space-x-1 text-sm text-slate-500 hover:text-primary"
              >
                <ClipboardCopyIcon className="w-4 h-4"/>
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            )}
          </div>
          <div className="bg-slate-50 p-4 rounded-md min-h-[24rem] h-full overflow-y-auto border border-slate-200 whitespace-pre-wrap text-sm">
            {isLoading ? (
              <div className="flex justify-center items-center h-full text-slate-500">
                <p>Generating your personalized cover letter...</p>
              </div>
            ) : (
              coverLetter || <p className="text-slate-400">Your cover letter will appear here.</p>
            )}
          </div>
           {coverLetter && !isLoading && (
            <div className="mt-4">
                <p className="text-sm font-medium text-slate-600 mb-2">Refine with AI:</p>
                <div className="flex space-x-2">
                    <input 
                        type="text"
                        value={refineInstruction}
                        onChange={e => setRefineInstruction(e.target.value)}
                        placeholder="e.g., make it more formal"
                        className="w-full border-slate-300 rounded-md shadow-sm focus:ring-primary focus:border-primary text-sm"
                    />
                    <button 
                        onClick={() => handleGenerate(refineInstruction)}
                        disabled={!refineInstruction || isLoading}
                        className="px-4 py-2 rounded-md bg-secondary text-white font-semibold hover:bg-green-600 disabled:opacity-50"
                    >
                        Refine
                    </button>
                </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoverLetterGenerator;
