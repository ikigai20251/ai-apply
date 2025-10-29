import { GoogleGenAI, Type } from "@google/genai";
import { ResumeData } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const generateContent = async (prompt: string, isJson: boolean = false): Promise<string> => {
  try {
     const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: isJson ? { responseMimeType: "application/json" } : {}
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        return `Error: ${error.message}`;
    }
    return "An unknown error occurred while contacting the AI service.";
  }
};

export const enhanceDescription = async (jobTitle: string, description: string): Promise<string> => {
  const prompt = `
    You are an expert resume writer. Rewrite the following job description for a resume to be more impactful.
    Focus on action verbs, quantifiable achievements, and professional language.
    The job title was: "${jobTitle}".
    The original description is: "${description}".
    
    Return only the rewritten description as a bulleted list (using '-' for bullets), without any introductory text.
  `;
  return generateContent(prompt);
};

export const generateCoverLetter = async (resume: ResumeData, jobDescription: string, instruction?: string): Promise<string> => {
  const resumeString = `
    Name: ${resume.name}
    Contact: ${resume.email}, ${resume.phone}, ${resume.linkedin}
    Summary: ${resume.summary}
    Experience: ${resume.experience.map(exp => `\n- ${exp.title} at ${exp.company} (${exp.dates}): ${exp.description}`).join('')}
    Education: ${resume.education.map(edu => `\n- ${edu.degree} from ${edu.institution} (${edu.dates})`).join('')}
    Skills: ${resume.skills.join(', ')}
  `;
  
  const prompt = `
    Based on my resume below, and the following job description, please write a compelling, human-like cover letter.
    Avoid typical AI phrases and keep the tone professional but authentic.

    <RESUME>
    ${resumeString}
    </RESUME>

    <JOB_DESCRIPTION>
    ${jobDescription}
    </JOB_DESCRIPTION>

    ${instruction ? `<INSTRUCTION>${instruction}</INSTRUCTION>` : ''}
  `;

  return generateContent(prompt);
};

export const parseResume = async (resumeText: string): Promise<string> => {
    const prompt = `
    You are an expert resume parser. Parse the following resume text and return it as a JSON object matching this structure:
    { "name": "", "email": "", "phone": "", "linkedin": "", "summary": "", "experience": [{ "title": "", "company": "", "dates": "", "description": "" }], "education": [{ "institution": "", "degree": "", "dates": "" }], "skills": [] }
    Ensure the description field for experience is a single string.
    <RESUME_TEXT>
    ${resumeText}
    </RESUME_TEXT>
    `;
    return generateContent(prompt, true);
};

export const scanResume = async (resumeData: ResumeData, jobDescription: string): Promise<string> => {
    const resumeString = `
      Summary: ${resumeData.summary}
      Experience: ${resumeData.experience.map(exp => `- ${exp.title} at ${exp.company}: ${exp.description}`).join('\n')}
      Skills: ${resumeData.skills.join(', ')}
    `;
    const prompt = `
      You are an expert ATS (Applicant Tracking System) resume scanner. Analyze the provided resume against the job description.
      Return a JSON object with the following structure:
      { "matchScore": <number between 0-100>, "missingKeywords": ["keyword1", "keyword2"], "suggestions": "A paragraph with actionable suggestions to improve the resume for this specific job." }

      <RESUME>
      ${resumeString}
      </RESUME>

      <JOB_DESCRIPTION>
      ${jobDescription}
      </JOB_DESCRIPTION>
    `;
    return generateContent(prompt, true);
};

export const generateInterviewQuestion = async (jobDescription: string, history: {question: string, answer: string}[]): Promise<string> => {
    const historyString = history.map(h => `Q: ${h.question}\nA: ${h.answer}`).join('\n\n');
    const prompt = `
      You are an expert interviewer. Based on the job description below, ask me a relevant interview question.
      Avoid repeating questions. If a conversation history is provided, ask a logical follow-up question.

      <JOB_DESCRIPTION>
      ${jobDescription}
      </JOB_DESCRIPTION>

      <HISTORY>
      ${historyString}
      </HISTORY>
    `;
    return generateContent(prompt);
};

export const getFeedbackOnAnswer = async (question: string, answer: string): Promise<string> => {
    const prompt = `
      You are an expert interview coach. The user was asked the following question and gave the following answer.
      Provide brief, constructive feedback on their answer. Focus on one key improvement.

      <QUESTION>
      ${question}
      </QUESTION>

      <ANSWER>
      ${answer}
      </ANSWER>
    `;
    return generateContent(prompt);
};

export const getInterviewAnswerPoints = async (question: string, resumeData: ResumeData, jobDescription: string): Promise<string> => {
    const resumeString = `
      Summary: ${resumeData.summary}
      Experience: ${resumeData.experience.map(exp => `- ${exp.title} at ${exp.company}: ${exp.description}`).join('\n')}
      Skills: ${resumeData.skills.join(', ')}
    `;
    const prompt = `
        You are an AI interview copilot. The user is in a live interview and was just asked a question.
        Based on their resume and the job description, provide 3-4 key bullet points they should mention in their answer.
        Be concise and quick.

        <QUESTION>
        ${question}
        </QUESTION>

        <RESUME>
        ${resumeString}
        </RESUME>

        <JOB_DESCRIPTION>
        ${jobDescription}
        </JOB_DESCRIPTION>
    `;
    return generateContent(prompt);
};
