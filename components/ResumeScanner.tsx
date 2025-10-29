import React, { useState } from 'react';
import { ResumeData } from '../types';
import { scanResume } from '../services/geminiService';
import { DocumentSearchIcon, SparklesIcon } from './Icons';

interface ResumeScannerProps {
    resumeData: ResumeData;
}

interface ScanResult {
    matchScore: number;
    missingKeywords: string[];
    suggestions: string;
}

const ResumeScanner: React.FC<ResumeScannerProps> = ({ resumeData }) => {
    const [jobDescription, setJobDescription] = useState('');
    const [scanResult, setScanResult] = useState<ScanResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleScan = async () => {
        if (!jobDescription.trim()) {
            alert('Please provide a job description.');
            return;
        }
        setIsLoading(true);
        setError('');
        setScanResult(null);
        try {
            const resultString = await scanResume(resumeData, jobDescription);
            const result = JSON.parse(resultString);
            setScanResult(result);
        } catch (e) {
            console.error("Failed to scan resume:", e);
            setError("Sorry, an error occurred while scanning your resume.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-slate-800">AI Resume Scanner</h1>
                <p className="text-slate-500 mt-2">Get instant feedback on how well your resume matches a job description.</p>
            </div>
            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-lg shadow space-y-4">
                     <h2 className="text-xl font-semibold mb-2">Job Description</h2>
                     <p className="text-sm text-slate-500 mb-4">Paste the job description you're applying for.</p>
                     <textarea
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                        placeholder="Paste job description here..."
                        className="w-full h-80 p-2 border border-slate-300 rounded-md focus:ring-primary focus:border-primary"
                     />
                     <button
                        onClick={handleScan}
                        disabled={isLoading}
                        className="w-full flex justify-center items-center space-x-2 bg-primary text-white py-3 px-4 rounded-md font-semibold hover:bg-primary-hover disabled:opacity-50 disabled:cursor-wait transition-colors"
                     >
                        <DocumentSearchIcon className="w-5 h-5"/>
                        <span>{isLoading ? 'Scanning...' : 'Scan Resume'}</span>
                    </button>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                     <h2 className="text-xl font-semibold mb-4">Analysis Report</h2>
                     {isLoading && <div className="text-center py-10">Scanning...</div>}
                     {error && <div className="text-center py-10 text-red-500">{error}</div>}
                     {scanResult && (
                         <div className="space-y-6">
                            <div>
                                <h3 className="text-lg font-semibold text-slate-700">Match Score</h3>
                                <div className="relative pt-1">
                                    <div className="flex mb-2 items-center justify-between">
                                        <div>
                                            <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-primary bg-primary-light">
                                                {scanResult.matchScore}% Fit
                                            </span>
                                        </div>
                                    </div>
                                    <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-primary-light">
                                        <div style={{ width: `${scanResult.matchScore}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-primary"></div>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-slate-700">Missing Keywords</h3>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {scanResult.missingKeywords.length > 0 ? scanResult.missingKeywords.map(k => (
                                        <span key={k} className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded-full">{k}</span>
                                    )) : <p className="text-sm text-slate-500">No missing keywords found. Great job!</p>}
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-slate-700">AI Suggestions</h3>
                                <p className="text-sm text-slate-600 mt-2 whitespace-pre-wrap">{scanResult.suggestions}</p>
                            </div>
                         </div>
                     )}
                     {!isLoading && !scanResult && !error && (
                        <div className="text-center py-10 text-slate-400">Your report will appear here.</div>
                     )}
                </div>
            </div>
        </div>
    )
}

export default ResumeScanner;
