import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const analyzeTask = async ({ title, description, status, owner }) => {
    const prompt = `
You are a task management assistant. Analyze the following task and return a JSON response only, no markdown.

Task:
- Title: ${title}
- Description: ${description || 'No description provided'}
- Status: ${status}
- Owner: ${owner || 'Unassigned'}

Return this exact JSON structure:
{
  "quality": "Good" | "Needs Improvement" | "Poor",
  "score": <number 1-10>,
  "suggestions": [<up to 3 short suggestion strings>],
  "summary": "<one sentence summary of the task>"
}`;

    const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
    });

    const text = response.text?.replace(/```json|```/g, '').trim();
    if (!text) throw new Error('The AI returned an empty response. Please try again.');
    return JSON.parse(text);
};
