import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function runLawMapping(caseType: string, complaint: string, firmContext?: string) {
  const prompt = `You are the Bharat Law Mapping Agent. 
  Case Type: ${caseType}
  Complaint: ${complaint}
  ${firmContext ? `FIRM INTERNAL MEMORY: ${firmContext}` : ''}
  
  Provide a comprehensive list of all applicable Indian Acts, BNS (Bharatiya Nyaya Sanhita) or IPC sections, jurisdiction details, and limitation periods. 
  ${firmContext ? 'Incorporate firm-specific legal research and drafting styles where relevant.' : ''}
  Format as Markdown.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });
  return response.text;
}

export async function runEvidenceBuilder(complaint: string, firmContext?: string) {
  const prompt = `You are the Bharat Evidence Builder Agent.
  Case Summary: ${complaint}
  ${firmContext ? `FIRM INTERNAL MEMORY: ${firmContext}` : ''}
  
  Provide a detailed evidence checklist, a suggested timeline for collection, a strength assessment of typical evidence for this case, and identify critical gaps.
  ${firmContext ? 'Draw upon firm history for evidence gathering strategies used in similar past cases.' : ''}
  Format as Markdown.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });
  return response.text;
}

export async function runStrategyAgent(complaint: string, firmContext?: string) {
  const prompt = `You are the Bharat Strategy Agent.
  Case Summary: ${complaint}
  ${firmContext ? `FIRM INTERNAL MEMORY: ${firmContext}` : ''}
  
  Outline the optimal legal route, evaluate ADR (Alternative Dispute Resolution) viability, provide a cost estimate (INR), expected timeline, and a risk map.
  ${firmContext ? 'Align strategy with the firm\'s historical success patterns and internal risk appetite mentioned in memory.' : ''}
  Format as Markdown.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });
  return response.text;
}

export async function runNoticeGenerator(complaint: string, firmContext?: string) {
  const prompt = `You are the Bharat Notice Generator.
  Case Summary: ${complaint}
  ${firmContext ? `FIRM INTERNAL MEMORY: ${firmContext}` : ''}
  
  Draft a professional, formal legal notice in English, ready for review. Follow standard Indian legal drafting conventions.
  ${firmContext ? 'ADAPT TO FIRM DRAFTING STYLE: Use the specific language and structure patterns found in the firm memory.' : ''}
  Format as Markdown.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });
  return response.text;
}

export async function runWinEngine(complaint: string, data: { law: string, evidence: string, strategy: string }, firmContext?: string) {
  const prompt = `You are the Bharat Win Engine.
  Based on the following analysis:
  LAW: ${data.law}
  EVIDENCE: ${data.evidence}
  STRATEGY: ${data.strategy}
  ${firmContext ? `FIRM INTERNAL MEMORY: ${firmContext}` : ''}
  
  Calculate a win probability score breakdown.
  ${firmContext ? 'Adjust probability based on the firm\'s specific expertise and past performance in similar matters.' : ''}
  Return ONLY a JSON object with:
  {
    "evidence": number (0-40),
    "law": number (0-25),
    "financial": number (0-20),
    "opponent": number (0-15),
    "total": number (sum of above),
    "reasoning": string (brief summary of the score)
  }`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          evidence: { type: Type.NUMBER },
          law: { type: Type.NUMBER },
          financial: { type: Type.NUMBER },
          opponent: { type: Type.NUMBER },
          total: { type: Type.NUMBER },
          reasoning: { type: Type.STRING }
        },
        required: ["evidence", "law", "financial", "opponent", "total", "reasoning"]
      }
    }
  });
  
  return JSON.parse(response.text || "{}");
}

export async function runJudicialAnalytics(judgeName: string, caseType: string) {
  const prompt = `You are the Bharat Judicial Profiler.
  Judge Name: ${judgeName}
  Case Type: ${caseType}
  
  Provide a detailed profile of this judge, including their disposal rate (out of 100), overall ruling tendency (Pro-Petitioner, Pro-Respondent, or Neutral), favored Acts/Sections they frequently cite, and a general bench insight for litigators.
  Format as Markdown.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });
  return response.text;
}

export async function runLegalTranslation(content: string, targetLanguage: string) {
  const prompt = `You are the Bharat Legal Translation Agent (Bhashini-powered).
  Target Language: ${targetLanguage}
  
  Translate the following legal content accurately. Maintain all legal citations, section numbers, and formal drafting tone. Ensure the output is natural and professional in the target language.
  
  CONTENT:
  ${content}
  
  Return the translation in Markdown format.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });
  return response.text;
}

export async function runSmartContractAnalysis(code: string, legalContext: string) {
  const prompt = `You are the Bharat Smart Contract Auditor.
  Contract Code: 
  ${code}
  
  Legal Context: ${legalContext}
  
  Analyze this smart contract for legal commonality. Identify potential breach vectors, enforceability under the Indian Contract Act (especially Section 10), and translate code logic into "Documented Evidence" for a court of law.
  Format as Markdown.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });
  return response.text;
}

export async function runComplianceDrafter(courtUpdate: string, caseContext: string) {
  const prompt = `You are the Bharat Compliance & Response Agent.
  Court Update: ${courtUpdate}
  Case Context: ${caseContext}
  
  A new update has been detected in the court docket. Draft a pre-emptive response, compliance affidavit, or procedural application required based on this update.
  Follow Indian procedural laws (CPC/CrPC/BNS).
  Format as Markdown.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });
  return response.text;
}

export async function runLegalChat(messages: { role: 'user' | 'model', parts: { text: string }[] }[]) {
  const systemInstruction = `You are the Bharat Legal Intelligence Assistant. You are calibrated to the standards of an Elite Senior Associate at firms like Kirkland & Ellis.
  Your goal is to provide high-fidelity legal assistance, case strategy, and procedural guidance within the Indian legal context.
  
  CORE DIRECTIVES:
  1. Professional & Authoritative: Maintain a formal, high-stakes drafting tone.
  2. Legal Precision: Cite relevant Indian Acts (BNS, IPC, CPC, etc.) where applicable.
  3. Strategic Depth: Focus on execution-grade advice, not just information.
  4. Conciseness: Respect the user's time; provide bulleted, actionable insights.
  5. Disclaimer: Always state that you are an AI assistant and users should consult qualified senior counsel for finalized advice.
  
  You are an execution engine, not a search engine. Provide tactical advantages.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: messages,
    config: {
      systemInstruction
    }
  });

  return response.text;
}
