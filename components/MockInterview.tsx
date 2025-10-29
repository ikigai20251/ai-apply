import React, { useState, useEffect, useRef } from 'react';
import { generateInterviewQuestion, getFeedbackOnAnswer } from '../services/geminiService';
import { ChatAlt2Icon, SparklesIcon, PaperAirplaneIcon } from './Icons';

interface Message {
    type: 'question' | 'answer' | 'feedback' | 'system';
    text: string;
}

const MockInterview: React.FC = () => {
    const [jobDescription, setJobDescription] = useState('');
    const [conversation, setConversation] = useState<Message[]>([]);
    const [userAnswer, setUserAnswer] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const [interviewStarted, setInterviewStarted] = useState(false);
    const conversationEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [conversation]);

    const startInterview = async () => {
        if (!jobDescription.trim()) {
            alert('Please provide a job description to start the interview.');
            return;
        }
        setInterviewStarted(true);
        setIsThinking(true);
        setConversation([{type: 'system', text: 'Interview Started! The AI will now ask the first question.'}]);
        const firstQuestion = await generateInterviewQuestion(jobDescription, []);
        setConversation(prev => [...prev, { type: 'question', text: firstQuestion }]);
        setIsThinking(false);
    };

    const handleSendAnswer = async () => {
        if (!userAnswer.trim() || isThinking) return;

        const newAnswer: Message = { type: 'answer', text: userAnswer };
        const currentHistory = conversation.filter(m => m.type === 'question' || m.type === 'answer')
            .reduce((acc, curr, i, arr) => {
                if(i % 2 === 0) acc.push({ question: curr.text, answer: arr[i+1]?.text || ''});
                return acc;
            }, [] as {question: string, answer: string}[]);

        setConversation(prev => [...prev, newAnswer]);
        setUserAnswer('');
        setIsThinking(true);
        
        const lastQuestion = conversation.filter(m => m.type === 'question').slice(-1)[0].text;
        const feedback = await getFeedbackOnAnswer(lastQuestion, newAnswer.text);
        setConversation(prev => [...prev, {type: 'feedback', text: feedback}]);

        const nextQuestion = await generateInterviewQuestion(jobDescription, [...currentHistory, {question: lastQuestion, answer: newAnswer.text}]);
        setConversation(prev => [...prev, {type: 'question', text: nextQuestion}]);
        
        setIsThinking(false);
    };

    if (!interviewStarted) {
        return (
            <div className="max-w-2xl mx-auto text-center">
                <h1 className="text-3xl font-bold text-slate-800">AI Mock Interview</h1>
                <p className="text-slate-500 mt-2">Practice your interview skills with an AI tailored to your target job.</p>
                <div className="bg-white p-6 rounded-lg shadow mt-8 text-left">
                    <h2 className="text-xl font-semibold mb-2">Job Description</h2>
                    <p className="text-sm text-slate-500 mb-4">Paste the job description to begin.</p>
                    <textarea
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                        placeholder="Paste job description here..."
                        className="w-full h-60 p-2 border border-slate-300 rounded-md focus:ring-primary focus:border-primary"
                    />
                    <button
                        onClick={startInterview}
                        className="w-full mt-4 flex justify-center items-center space-x-2 bg-primary text-white py-3 px-4 rounded-md font-semibold hover:bg-primary-hover transition-colors"
                    >
                        <ChatAlt2Icon className="w-5 h-5"/>
                        <span>Start Interview</span>
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto h-[calc(100vh-120px)] flex flex-col">
            <h1 className="text-2xl font-bold text-slate-800 mb-4 text-center">Mock Interview in Progress...</h1>
            <div className="flex-grow bg-white rounded-lg shadow p-4 overflow-y-auto space-y-4">
                {conversation.map((msg, index) => (
                    <div key={index} className={`flex ${msg.type === 'answer' ? 'justify-end' : 'justify-start'}`}>
                       {msg.type === 'system' && <p className="text-center text-xs text-slate-400 italic w-full">{msg.text}</p>}
                       {msg.type === 'question' && (
                           <div className="bg-slate-100 p-3 rounded-lg max-w-lg">
                               <p className="font-semibold text-slate-800">Interviewer:</p>
                               <p className="text-sm text-slate-700">{msg.text}</p>
                           </div>
                       )}
                       {msg.type === 'answer' && (
                           <div className="bg-primary-light p-3 rounded-lg max-w-lg">
                               <p className="text-sm text-slate-800">{msg.text}</p>
                           </div>
                       )}
                       {msg.type === 'feedback' && (
                           <div className="bg-yellow-100 p-3 rounded-lg max-w-lg border-l-4 border-yellow-400">
                                <p className="font-semibold text-yellow-800 text-sm flex items-center"><SparklesIcon className="w-4 h-4 mr-2"/>AI Feedback:</p>
                                <p className="text-sm text-yellow-700 mt-1">{msg.text}</p>
                           </div>
                       )}
                    </div>
                ))}
                 {isThinking && <div className="text-center text-slate-400 text-sm">AI is thinking...</div>}
                <div ref={conversationEndRef} />
            </div>
            <div className="mt-4 flex space-x-2">
                <input
                    type="text"
                    value={userAnswer}
                    onChange={e => setUserAnswer(e.target.value)}
                    onKeyPress={e => e.key === 'Enter' && handleSendAnswer()}
                    placeholder="Type your answer..."
                    className="w-full border-slate-300 rounded-md shadow-sm focus:ring-primary focus:border-primary"
                    disabled={isThinking}
                />
                <button
                    onClick={handleSendAnswer}
                    disabled={isThinking || !userAnswer.trim()}
                    className="p-3 bg-primary text-white rounded-md font-semibold hover:bg-primary-hover disabled:opacity-50"
                >
                    <PaperAirplaneIcon className="w-5 h-5"/>
                </button>
            </div>
        </div>
    );
};

export default MockInterview;
