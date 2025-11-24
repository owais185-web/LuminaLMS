import { GoogleGenAI, Type } from "@google/genai";

// Safe access to process.env to prevent "process is not defined" errors in some browser environments
const getApiKey = () => {
  try {
    return process.env.API_KEY;
  } catch (e) {
    return undefined;
  }
};

export const generateCourseOutline = async (topic: string): Promise<string> => {
  const apiKey = getApiKey();
  if (!apiKey) {
    console.warn("No API Key found. Returning mock data.");
    return mockCourseOutline(topic);
  }

  try {
    const ai = new GoogleGenAI({ apiKey: apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Create a structured 4-week course outline for a course titled: "${topic}". 
      Format it as a simple bulleted list. Keep it concise.`,
    });
    
    return response.text || "Failed to generate content.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return mockCourseOutline(topic);
  }
};

export const generateDailyQuote = async (): Promise<{text: string, source: string}> => {
  const apiKey = getApiKey();
  if (!apiKey) {
    return { text: "Knowledge is light.", source: "Proverb" };
  }

  try {
    const ai = new GoogleGenAI({ apiKey: apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: "Generate a short, inspiring quote or verse suitable for a student starting their learning day. Focus on knowledge, patience, or growth.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            source: { type: Type.STRING }
          },
          required: ["text", "source"]
        }
      }
    });
    
    const jsonText = response.text || '{}';
    return JSON.parse(jsonText);
  } catch (error) {
    console.warn("AI Quote generation failed, using fallback:", error);
    return { text: "Seek knowledge from the cradle to the grave.", source: "Wisdom" };
  }
};

const mockCourseOutline = (topic: string) => `
## Week 1: Introduction to ${topic}
- Overview and core concepts
- Setting up the environment
- First practical exercise

## Week 2: Deep Dive
- Advanced techniques
- Common pitfalls
- Case study analysis

## Week 3: Application
- Building a real-world project
- Integration strategies
- Optimization tips

## Week 4: Mastery
- Final project presentation
- Future trends
- Certification exam prep
`;