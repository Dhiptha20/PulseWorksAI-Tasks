import { GoogleGenAI } from '@google/genai';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

export async function analyzeContent(content) {
    const prompt = `
You are a task validation assistant. Analyze the following task content and return a JSON response only, no markdown, no extra text.

Task Content: "${content}"

Return this exact JSON structure:
{
  "isValid": true or false,
  "summary": "<one sentence overall summary of the task>",
  "reason": "<one sentence explaining why it is valid or not>",
  "suggestions": ["<up to 3 short improvement suggestions if invalid, empty array if valid>"]
}`;

    const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json' },
    });

    const text = response.text?.trim();
    if (!text) throw new Error('The AI returned an empty response. Please try again.');
    return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ''));
}
