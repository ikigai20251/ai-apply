import React, { useState } from 'react';
import { ResumeData } from '../types';
import { getInterviewAnswerPoints } from '../services/geminiService';
import { ShieldCheckIcon, SparklesIcon } from './Icons';

interface InterviewCopilotProps {
  resumeData: ResumeData;
}

const InterviewCopilot: React.FC<InterviewCopilotProps> = ({ resumeData }) => {
    const [jobDescription, setJobDescription] = useState('');
    const [currentQuestion, setCurrentQuestion] = useState('');
    const [talkingPoints, setTalkingPoints] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [copilotStarted, setCopilotStarted] = useState(false);

    const handleGetPoints = async () => {
        if (!currentQuestion.trim()) return;
        setIsLoading(true);
        setTalkingPoints('');
        try {
            const points = await getInterviewAnswerPoints(currentQuestion, resumeData, jobDescription);
            setTalkingPoints(points);
        } catch (error) {
            console.error("Failed to get talking points:", error);
            setTalkingPoints("Error getting suggestions.");
        } finally {
            setIsLoading(false);
        }
    };

    if (!copilotStarted) {
        return (
             <div className="max-w-2xl mx-auto text-center">
                <h1 className="text-3xl font-bold text-slate-800">AI Interview Copilot</h1>
                <p className="text-slate-500 mt-2">Your real-time assistant for live interviews. Get key talking points instantly.</p>
                <div className="bg-white p-6 rounded-lg shadow mt-8 text-left">
                    <h2 className="text-xl font-semibold mb-2">Job Description</h2>
                    <p className="text-sm text-slate-500 mb-4">Paste the job description for context-aware suggestions.</p>
                    <textarea
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                        placeholder="Paste job description here..."
                        className="w-full h-60 p-2 border border-slate-300 rounded-md focus:ring-primary focus:border-primary"
                    />
                    <button
                        onClick={() => {
                            if(!jobDescription.trim()) { alert("Please enter a job description."); return; }
                            setCopilotStarted(true);
                        }}
                        className="w-full mt-4 flex justify-center items-center space-x-2 bg-primary text-white py-3 px-4 rounded-md font-semibold hover:bg-primary-hover transition-colors"
                    >
                        <ShieldCheckIcon className="w-5 h-5"/>
                        <span>Start Copilot</span>
                    </button>
                </div>
            </div>
        );
    }
    
    return (
        <div className="max-w-3xl mx-auto">
             <h1 className="text-2xl font-bold text-slate-800 mb-4 text-center">Interview Copilot is Active</h1>
             <div className="grid grid-cols-1 gap-6">
                <div className="bg-white p-6 rounded-lg shadow">
                    <label htmlFor="currentQuestion" className="block text-lg font-semibold text-slate-700 mb-2">Interviewer's Question:</label>
                    <div className="flex space-x-2">
                        <input
                            id="currentQuestion"
                            type="text"
                            value={currentQuestion}
                            onChange={(e) => setCurrentQuestion(e.target.value)}
                            onKeyPress={e => e.key === 'Enter' && handleGetPoints()}
                            placeholder="Type what the interviewer asked..."
                            className="w-full border-slate-300 rounded-md shadow-sm focus:ring-primary focus:border-primary"
                        />
                         <button
                            onClick={handleGetPoints}
                            disabled={isLoading}
                            className="px-4 py-2 rounded-md bg-primary text-white font-semibold hover:bg-primary-hover disabled:opacity-50"
                        >
                            Get Points
                        </button>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow min-h-[16rem]">
                    <h2 className="text-lg font-semibold text-slate-700 mb-2 flex items-center">
                        <SparklesIcon className="w-5 h-5 mr-2 text-primary"/>
                        Key Talking Points
                    </h2>
                    <div className="bg-slate-50 p-4 rounded-md h-full overflow-y-auto border border-slate-200 text-sm">
                        {isLoading && <p>Generating...</p>}
                        {talkingPoints && !isLoading && (
                            <ul className="list-disc list-inside space-y-2">
                                {talkingPoints.split('\n').map((point, i) => point.trim() && <li key={i}>{point.replace(/^- /, '')}</li>)}
                            </ul>
                        )}
                        {!talkingPoints && !isLoading && <p className="text-slate-400">Suggestions will appear here.</p>}
                    </div>
                </div>
             </div>
        </div>
    );
};

export default InterviewCopilot;
