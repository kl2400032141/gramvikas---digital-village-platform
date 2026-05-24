import { GoogleGenAI, Type } from "@google/genai";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY not found in environment. AI features will be disabled.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export interface AISuggestion {
  tasks: { description: string; estimatedCostPercentage: number }[];
  summary: string;
}

export const generateProjectPlan = async (projectTitle: string, totalBudget: number): Promise<AISuggestion | null> => {
  const ai = getAiClient();
  if (!ai) return null;

  try {
    const prompt = `Create a project plan for a rural village development project titled: "${projectTitle}". 
    The total budget is ${totalBudget}.
    Break this down into 3-5 high-level actionable tasks.
    Estimate the percentage of the budget each task should take (sum to 100).
    Provide a very brief 1-sentence summary of the project impact.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  description: { type: Type.STRING },
                  estimatedCostPercentage: { type: Type.NUMBER }
                }
              }
            },
            summary: { type: Type.STRING }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AISuggestion;
    }
    return null;

  } catch (error) {
    console.error("AI Generation failed:", error);
    return null;
  }
};

export const translateToHindi = async (text: string): Promise<string | null> => {
  const ai = getAiClient();
  if (!ai) return null;

  try {
    const prompt = `Translate the following English text to Hindi for a rural village context. Keep it simple and natural.
    
    Text: "${text}"
    
    Return only the Hindi translation string.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text ? response.text.trim() : null;

  } catch (error) {
    console.error("Translation failed:", error);
    return null;
  }
};