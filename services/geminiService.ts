import { GoogleGenAI, Type } from "@google/genai";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment");
  }
  return new GoogleGenAI({ apiKey });
};

export const extractCertificateDetails = async (base64Data: string, mimeType: string) => {
  const ai = getAiClient();
  
  // Remove data URL prefix if present (e.g., "data:application/pdf;base64,")
  const base64Clean = base64Data.split(',')[1] || base64Data;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Clean,
            },
          },
          {
            text: "Analyze this certificate file. Extract the following: 1. The issuing organization/institution name (e.g., 'Harvard University', 'Google', 'Coursera'). 2. A short summary description. 3. The issue date (YYYY-MM-DD format). If date is not found, return 'Unknown'."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            issuer: { type: Type.STRING, description: "The name of the organization or institution that issued the certificate." },
            description: { type: Type.STRING, description: "A concise summary of the certificate content (max 100 chars)." },
            issueDate: { type: Type.STRING, description: "The issue date formatted as YYYY-MM-DD." }
          },
          required: ["issuer", "description", "issueDate"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    throw error;
  }
};