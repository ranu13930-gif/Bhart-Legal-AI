/**
 * Types for Bharat Legal AI Orchestration Engine
 */

export enum AgentStatus {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  teamId: string;
  isAI: boolean;
  status: AgentStatus;
  output?: string;
}

export interface Team {
  id: string;
  name: string;
  agentIds: string[];
}

export interface FirmMemory {
  id: string;
  title: string;
  content: string;
  tags: string[];
}

export interface CourtDocket {
  id: string;
  caseNumber: string;
  court: string;
  nextHearing: string;
  lastOrderDate: string;
  status: string;
  updates: { date: string; summary: string }[];
  draftedResponse?: string;
}

export interface JudgeProfile {
  id: string;
  name: string;
  designation: string;
  court: string;
  disposalRate: number;
  rulingTendency: 'Pro-Petitioner' | 'Pro-Respondent' | 'Neutral';
  favoredActs: string[];
  recentRulings: { title: string; outcome: string; keyNote: string }[];
  benchInsight: string;
}

export interface SmartContractAnalysis {
  contractAddress: string;
  blockchain: string;
  legalBindingStatus: string;
  vulnSummary: string;
  remedyDraft: string;
}

export interface LegalAnalysis {
  lawMapping: string;
  evidencePlan: string;
  strategy: string;
  legalNotice: string;
  firmMemoryRecalls?: string[];
  judicialInsight?: string;
  smartContractAudit?: string;
  translatedContent?: {
    language: string;
    notice: string;
    summary: string;
  };
  roiMetrics?: {
    manualHours: number;
    aiMinutes: number;
    savingsINR: number;
  };
  winScore: {
    evidence: number; 
    law: number;      
    financial: number;
    opponent: number; 
    total: number;
    reasoning: string;
  };
}

export const TEAMS: Team[] = [
  { id: 't1', name: 'Elite Intake & Memory', agentIds: ['a0', 'a1', 'a2'] },
  { id: 't2', name: 'Global Law & Research', agentIds: ['a3', 'a4', 'a15'] },
  { id: 't3', name: 'Tactical Evidence & Logistics', agentIds: ['a5', 'a6'] },
  { id: 't4', name: 'Opponent Profiling & Psych', agentIds: ['a7', 'a8'] },
  { id: 't5', name: 'High-Stakes Financial Risk', agentIds: ['a9', 'a10'] },
  { id: 't6', name: 'Strategy & ADR Orchestration', agentIds: ['a11'] },
  { id: 't7', name: 'White-Glove Document Prep', agentIds: ['a12', 'a17'] },
  { id: 't8', name: 'Predictive Verdict Analytics', agentIds: ['a13'] },
  { id: 't9', name: 'Compliance & Asset Tracking', agentIds: ['a14'] },
  { id: 't10', name: 'Multilingual Global Access', agentIds: ['a16'] },
];

export const AGENTS: Agent[] = [
  { id: 'a0', teamId: 't1', name: 'Senior Memory Architect', description: 'Elite cross-referencing of matters against global firm precedents and RAG.', isAI: true, status: AgentStatus.IDLE },
  { id: 'a1', teamId: 't1', name: 'Jurisdictional Lead', description: 'Advanced global jurisdictional screening and venue optimization.', isAI: false, status: AgentStatus.IDLE },
  { id: 'a2', teamId: 't1', name: 'Conflict Auditor', description: 'Ensures absolute compliance with white-glove ethics & global conflicts.', isAI: false, status: AgentStatus.IDLE },
  
  { id: 'a3', teamId: 't2', name: 'Lead Law Mapping Agent', description: 'Maps complex Indian Acts and international precedents with high fidelity.', isAI: true, status: AgentStatus.IDLE },
  { id: 'a4', teamId: 't2', name: 'Senior Section Validator', description: 'Peer-review validation against real-time elite legal databases.', isAI: false, status: AgentStatus.IDLE },
  { id: 'a15', teamId: 't2', name: 'Judicial Intelligence Profiler', description: 'Behavioral analysis of presiding judges at a Senior Partner standard.', isAI: true, status: AgentStatus.IDLE },
  
  { id: 'a5', teamId: 't3', name: 'Evidence Master Agent', description: 'Constructs bullet-proof evidence chains and strategic gap mitigation.', isAI: true, status: AgentStatus.IDLE },
  { id: 'a6', teamId: 't3', name: 'Tactical Timeline Architect', description: 'Builds fact timelines optimized for high-stakes oral arguments.', isAI: false, status: AgentStatus.IDLE },
  
  { id: 'a7', teamId: 't4', name: 'Strategic Conflict Auditor', description: 'Identifies hidden conflict patterns across global jurisdictions.', isAI: false, status: AgentStatus.IDLE },
  { id: 'a8', teamId: 't4', name: 'Opponent Profiler & Psych', description: 'Deep-dive analysis of opposing counsel playbooks and tendencies.', isAI: false, status: AgentStatus.IDLE },
  
  { id: 'a9', teamId: 't5', name: 'Risk Analytics Director', description: 'Calculates financial exposure and settlement leverage points.', isAI: false, status: AgentStatus.IDLE },
  { id: 'a10', teamId: 't5', name: 'Enterprise Cost Auditor', description: 'Predictive modeling of multi-year litigation costs and recovery.', isAI: false, status: AgentStatus.IDLE },
  
  { id: 'a11', teamId: 't6', name: 'Strategy Orchestrator', description: 'Determines the optimal legal route with Kirkland-level precision.', isAI: true, status: AgentStatus.IDLE },
  
  { id: 'a12', teamId: 't7', name: 'Executive Notice Drafter', description: 'Drafts white-glove legal notices ready for Partner execution.', isAI: true, status: AgentStatus.IDLE },
  { id: 'a17', teamId: 't7', name: 'Smart Contract Auditor', description: 'Translates complex blockchain logic into court-admissible evidence.', isAI: true, status: AgentStatus.IDLE },
  
  { id: 'a13', teamId: 't8', name: 'Global Win Engine', description: 'Predicts verdict probability using high-fidelity data modeling.', isAI: true, status: AgentStatus.IDLE },

  { id: 'a14', teamId: 't9', name: 'Global Docket Tracker', description: 'Real-time multi-jurisdiction monitoring and compliance drafting.', isAI: true, status: AgentStatus.IDLE },

  { id: 'a16', teamId: 't10', name: 'Global Translation Agent', description: 'Professional legal translation into 22+ regional and global languages.', isAI: true, status: AgentStatus.IDLE },
];
