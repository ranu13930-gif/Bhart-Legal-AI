import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface ScrapedCaseData {
  title: string;
  parties: string;
  fillingDate: string;
  summary: string;
  documents: { title: string; summary: string; date: string }[];
  context: string;
}

export async function scrapeCaseData(caseNumber: string, court: string): Promise<ScrapedCaseData> {
  const prompt = `
    You are simulating a high-end legal database "Deep Scraper" for Indian Courts.
    The user is looking for info on Case Number: "${caseNumber}" in Court: "${court}".
    
    Since you are a simulation, generate realistic, detailed legal metadata and a list of "submitted documents" for this case.
    Make the output look highly professional and "Kirkland-Standard".
    Include things like "Notice of Motion", "Affidavit in Reply", "Written Statement", etc.
    
    Output in strictly valid JSON format with these keys:
    "title": (string)
    "parties": (string)
    "fillingDate": (string)
    "summary": (string, 3-4 detailed sentences)
    "documents": (array of objects with {title, summary, date})
    "context": (string, a detailed multi-paragraph technical summary of the case facts extracted from these documents)
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const jsonStr = response.text.trim();
    return JSON.parse(jsonStr);
  } catch (err) {
    console.error("Scrape failed:", err);
    throw new Error("Failed to penetrate legal firewall. Ensure Case Number is correct.");
  }
}
