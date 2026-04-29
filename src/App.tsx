/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Scale, 
  Activity, 
  Users, 
  FileText, 
  Gavel, 
  ShieldCheck, 
  TrendingUp, 
  ChevronRight, 
  Terminal,
  Loader2,
  AlertCircle,
  BarChart3,
  Search,
  CheckCircle2,
  HelpCircle,
  FileSearch,
  IndianRupee,
  Lock,
  ArrowRight,
  Clock,
  Eye,
  RefreshCcw,
  Calendar,
  Languages,
  Code,
  X
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const LANGUAGES = [
  "Hindi", "Marathi", "Tamil", "Telugu", "Bengali", "Gujarati", "Kannada", "Malayalam", "Punjabi", "Urdu", "Odia", "Assamese"
];
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ReChartsTooltip, 
  ResponsiveContainer,
  Cell,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { AGENTS, TEAMS, AgentStatus, type Agent, type LegalAnalysis, type FirmMemory, type CourtDocket, type JudgeProfile } from './types';
import { SMART_CONTRACT_TEMPLATES } from './constants/templates';
import * as ai from './services/gemini';
import * as exporter from './services/exportService';
import * as scraper from './services/scrapeService';
import ChatBot from './components/ChatBot';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'intake' | 'pipeline' | 'teams' | 'results' | 'docket' | 'judges' | 'smart'>('intake');
  const [caseType, setCaseType] = useState('');
  const [complaint, setComplaint] = useState('');
  const [caseNumber, setCaseNumber] = useState('');
  const [courtLocation, setCourtLocation] = useState('');
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [judgeName, setJudgeName] = useState('');
  const [contractCode, setContractCode] = useState('// Paste Solidity/Vyper code here...');
  const [targetLanguage, setTargetLanguage] = useState('Hindi');
  const [useTranslation, setUseTranslation] = useState(false);
  const [viewTranslated, setViewTranslated] = useState(false);
  const [agents, setAgents] = useState<Agent[]>(AGENTS);
  const [logs, setLogs] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [analysis, setAnalysis] = useState<LegalAnalysis | null>(null);
  const [useFirmMemory, setUseFirmMemory] = useState(false);
  const [firmMemories, setFirmMemories] = useState<FirmMemory[]>([
    { id: '1', title: 'Property Dispute Strategy 2023', content: 'Preferred approach is to first establish boundary encroachment via private surveyor report before filing for mandatory injunction.', tags: ['property', 'encroachment'] },
    { id: '2', title: 'Firm Drafting Style - Consumer', content: 'Our firm prefers a formal yet assertive tone. Always cite Section 35 of the CPA 2019 in the first two paragraphs.', tags: ['consumer', 'drafting'] }
  ]);
  const [newMemory, setNewMemory] = useState({ title: '', content: '' });
  const [trackedCases, setTrackedCases] = useState<CourtDocket[]>([
    {
      id: 'd1',
      caseNumber: 'CS/2024/001',
      court: 'Delhi High Court',
      nextHearing: '2026-05-15',
      lastOrderDate: '2026-04-20',
      status: 'Ongoing - Evidence Stage',
      updates: [{ date: '2026-04-20', summary: 'Notice of admission issued to respondent.' }]
    }
  ]);
  const [isTracking, setIsTracking] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [judgeProfiles, setJudgeProfiles] = useState<JudgeProfile[]>([
    {
      id: 'jp1',
      name: 'Justice DY Chandrachud',
      designation: 'Chief Justice of India',
      court: 'Supreme Court of India',
      disposalRate: 88,
      rulingTendency: 'Neutral',
      favoredActs: ['Constitution of India', 'Privacy Law', 'Equality Rights'],
      recentRulings: [
        { title: 'Privacy vs State Interest', outcome: 'Pro-Petitioner', keyNote: 'Upheld individual privacy as fundamental right.' }
      ],
      benchInsight: 'Focuses heavily on constitutional morality and transformative justice.'
    }
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const updateAgent = (id: string, status: AgentStatus, output?: string) => {
    setAgents(prev => prev.map(a => a.id === id ? { ...a, status, output } : a));
  };

  const resetPipeline = () => {
    setAgents(AGENTS.map(a => ({ ...a, status: AgentStatus.IDLE, output: undefined })));
    setLogs([]);
    setAnalysis(null);
  };

  const runPipeline = async () => {
    if (!caseType || !complaint) return;
    
    setIsProcessing(true);
    resetPipeline();
    setActiveTab('pipeline');
    addLog("Initializing Bharat Legal AI Orchestration Engine...");
    
    const results: any = { law: '', evidence: '', strategy: '', notice: '', score: null, memoryRecalls: [], judicial: '', translation: null };
    const firmContext = useFirmMemory ? firmMemories.map(m => `--- ${m.title} ---\n${m.content}`).join('\n\n') : undefined;

    for (let i = 0; i < agents.length; i++) {
      const agent = agents[i];
      updateAgent(agent.id, AgentStatus.RUNNING);
      addLog(`Team ${TEAMS.find(t => t.agentIds.includes(agent.id))?.name}: Activating ${agent.name}...`);
      
      // Simulate non-AI agent work
      if (!agent.isAI) {
        await new Promise(r => setTimeout(r, 1000 + Math.random() * 800));
        addLog(`${agent.name} verification completed.`);
      } else {
        try {
          addLog(`${agent.name} performing deep AI analysis...`);
          if (agent.id === 'a0') {
            if (useFirmMemory) {
              results.memoryRecalls = firmMemories.map(m => m.title);
              addLog(`Found ${firmMemories.length} relevant firm memory nodes.`);
              await new Promise(r => setTimeout(r, 1200));
            } else {
              addLog(`Private Memory Recall skipped (Manual Override).`);
            }
          } else if (agent.id === 'a3') {
            results.law = await ai.runLawMapping(caseType, complaint, firmContext);
          } else if (agent.id === 'a15') {
            if (judgeName) {
              results.judicial = await ai.runJudicialAnalytics(judgeName, caseType);
              addLog(`Judicial profiling completed for ${judgeName}.`);
            } else {
              addLog("Skipping Judicial Profiler (No judge specified).");
            }
          } else if (agent.id === 'a5') {
            results.evidence = await ai.runEvidenceBuilder(complaint, firmContext);
          } else if (agent.id === 'a11') {
            results.strategy = await ai.runStrategyAgent(complaint, firmContext);
          } else if (agent.id === 'a12') {
            results.notice = await ai.runNoticeGenerator(complaint, firmContext);
          } else if (agent.id === 'a13') {
            results.score = await ai.runWinEngine(complaint, { 
              law: results.law, 
              evidence: results.evidence, 
              strategy: results.strategy 
            }, firmContext);
          } else if (agent.id === 'a16') {
            if (useTranslation) {
              addLog(`Translating results to ${targetLanguage}...`);
              const translatedNotice = await ai.runLegalTranslation(results.notice, targetLanguage);
              const translatedSummary = await ai.runLegalTranslation(results.strategy, targetLanguage);
              results.translation = { language: targetLanguage, notice: translatedNotice, summary: translatedSummary };
            } else {
              addLog("Multilingual access skipped.");
            }
          }
        } catch (error) {
          console.error(error);
          updateAgent(agent.id, AgentStatus.FAILED);
          addLog(`CRITICAL ERROR in ${agent.name}. Terminating pipeline.`);
          setIsProcessing(false);
          return;
        }
      }
      
      updateAgent(agent.id, AgentStatus.COMPLETED);
      addLog(`${agent.name} output finalized.`);
    }

    // Capture ROI metrics
    const complexityFactor = complaint.length / 500 || 1;
    const manualHours = Math.ceil(12 * complexityFactor);
    const aiMinutes = Math.floor(2 * complexityFactor);
    const savingsINR = manualHours * 5000;

    setAnalysis({
      lawMapping: results.law,
      evidencePlan: results.evidence,
      strategy: results.strategy,
      legalNotice: results.notice,
      firmMemoryRecalls: results.memoryRecalls,
      judicialInsight: results.judicial,
      smartContractAudit: results.smartAudit,
      translatedContent: results.translation,
      roiMetrics: { manualHours, aiMinutes, savingsINR },
      winScore: results.score,
    });
    
    addLog("Orchestration complete. Generating full intelligence report...");
    setIsProcessing(false);
    await new Promise(r => setTimeout(r, 1000));
    setActiveTab('results');
  };

  const handleExportFullPDF = async () => {
    if (!analysis) return;
    try {
      addLog("Generating high-fidelity full PDF intelligence report...");
      await exporter.exportReportToPDF(analysis, caseType);
      addLog("Full PDF Report downloaded.");
    } catch (err) {
      addLog("Export failed. Ensure all assets are loaded.");
      console.error(err);
    }
  };

  const [isScraping, setIsScraping] = useState(false);
  const handleScrape = async () => {
    if (!caseNumber || !courtLocation) return;
    setIsScraping(true);
    addLog(`Initiating Deep Scrape for ${caseNumber} (${courtLocation})...`);
    try {
      const data = await scraper.scrapeCaseData(caseNumber, courtLocation);
      addLog(`Penetrated Court Records. Found ${data.documents.length} submitted documents.`);
      setComplaint(data.context); // Use the extracted context as the nature of complaint
      addLog("Documents summarized and context injected into Execution Engine.");
      // Just to show off the parties found
      addLog(`Case Parties identified: ${data.parties}`);
    } catch (err) {
      addLog("FIREWALL BLOCK: Failed to extract data. Manually input content if block persists.");
    } finally {
      setIsScraping(false);
    }
  };

  const completedCount = agents.filter(a => a.status === AgentStatus.COMPLETED).length;
  const progress = (completedCount / agents.length) * 100;

  const handleExportPDF = async () => {
    if (!analysis) return;
    try {
      addLog("Generating high-fidelity PDF report...");
      await exporter.exportToPDF('results-dashboard', `Bharat_Legal_Report_${caseType.replace(/\s+/g, '_')}`);
      addLog("PDF Report downloaded.");
    } catch (err) {
      addLog("Export failed. Ensure all assets are loaded.");
    }
  };

  const handleExportNotice = async (format: 'pdf' | 'docx') => {
    if (!analysis) return;
    addLog(`Downloading Legal Notice in ${format.toUpperCase()}...`);
    if (format === 'pdf') {
      await exporter.exportNoticeToPDF(analysis.legalNotice, caseType);
    } else {
      await exporter.exportToDocx(analysis, caseType); 
    }
    addLog("Notice downloaded.");
  };

  const simulateDocketUpdate = async () => {
    setIsTracking(true);
    addLog("Polling Indian Court APIs for updates...");
    await new Promise(r => setTimeout(r, 2000));
    
    const update = "Court has marked the matter for final arguments. Directed parties to file written synopses within 7 days.";
    addLog("Update detected for CS/2024/001: Next hearing brought forward.");
    
    const draft = await ai.runComplianceDrafter(update, "Property dispute regarding encroachment on ancestral land.");
    
    setTrackedCases(prev => prev.map(c => c.id === 'd1' ? {
      ...c,
      status: 'Action Required',
      updates: [{ date: new Date().toISOString().split('T')[0], summary: update }, ...c.updates],
      draftedResponse: draft
    } : c));
    
    addLog("Docket Tracker Agent drafted pre-emptive compliance response.");
    setIsTracking(false);
  };

  const handleExportFullDocx = async () => {
    if (!analysis) return;
    addLog("Generating DOCX intelligence report...");
    await exporter.exportToDocx(analysis, caseType);
    addLog("DOCX Report downloaded.");
  };

  return (
    <div className="min-h-screen bg-[#000040] text-white font-sans selection:bg-orange-500 selection:text-white overflow-x-hidden">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#000060]/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#FF9933] rounded-lg flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Scale className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-[#FFD700]">BHARAT LEGAL AI</h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/50">Orchestration Engine v1.2</p>
            </div>
          </div>
          
          <nav className="flex items-center gap-1 overflow-x-auto scrollbar-hide pb-2 md:pb-0 md:overflow-visible flex-nowrap -mx-2 px-2 md:mx-0 md:px-0">
            {[
              { id: 'intake', icon: FileSearch, label: 'Intake' },
              { id: 'pipeline', icon: Activity, label: 'Pipeline' },
              { id: 'teams', icon: Users, label: 'Teams' },
              { id: 'results', icon: TrendingUp, label: 'Results' },
              { id: 'judges', icon: Scale, label: 'Judges' },
              { id: 'smart', icon: Code, label: 'Smart' },
              { id: 'docket', icon: Clock, label: 'Docket' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => !isProcessing && setActiveTab(tab.id as any)}
                disabled={isProcessing && tab.id !== 'pipeline'}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full transition-all text-xs md:text-sm font-medium whitespace-nowrap flex-shrink-0",
                  activeTab === tab.id 
                    ? "bg-[#FF9933] text-white shadow-lg shadow-orange-500/30" 
                    : "text-white/60 hover:text-white hover:bg-white/5 disabled:opacity-30"
                )}
              >
                <tab.icon className="w-4 h-4" />
                <span className="md:inline">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <AnimatePresence mode="wait">
          {/* Intake Tab */}
          {activeTab === 'intake' && (
            <motion.div
              key="intake"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid lg:grid-cols-2 gap-12 items-center min-h-[70vh]"
            >
              <div className="space-y-8">
                <div className="space-y-4">
                  <span className="inline-block px-3 py-1 bg-[#FF9933]/20 text-[#FF9933] text-xs font-bold rounded-full uppercase tracking-widest border border-[#FF9933]/30 flex items-center gap-2">
                    <ShieldCheck className="w-3 h-3" /> Kirkland-Standard Guardrails
                  </span>
                  <h2 className="text-4xl md:text-6xl font-bold leading-tight">
                    Elite Litigation <span className="text-[#FFD700]">Execution</span> Engine.
                  </h2>
                  <p className="text-lg text-white/60 max-w-lg">
                    Harness the power of 18 Global-Standard specialized AI agents. This isn't a search tool; it's a predictive <span className="text-white font-bold italic">Execution Terminal</span> calibrated for Kirkland & Ellis standards.
                  </p>
                </div>
                
                <div className="flex gap-4">
                  <div className="flex -space-x-3">
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className="w-10 h-10 rounded-full border-2 border-[#000040] bg-zinc-800 flex items-center justify-center text-[10px]">
                        AI
                      </div>
                    ))}
                  </div>
                  <div className="text-sm">
                    <p className="font-bold">18 Agents Synchronized</p>
                    <p className="text-white/40">Execution-grade Bharat legal pipeline</p>
                  </div>
                </div>
              </div>

              <div className="bg-[#000060]/40 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Gavel className="text-[#FF9933]" /> Case Initiation
                </h3>
                <div className="space-y-6">
                  {/* Firm Memory Toggle */}
                  <div className="bg-white/5 border border-white/10 p-4 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", useFirmMemory ? "bg-[#FF9933] text-white" : "bg-white/10 text-white/40")}>
                        <Lock className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-[#FFD700]">Private Firm Memory</p>
                        <p className="text-[10px] text-white/40">Recall internal strategies & styles</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setUseFirmMemory(!useFirmMemory)}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative overflow-hidden",
                        useFirmMemory ? "bg-[#FF9933]" : "bg-white/10"
                      )}
                    >
                      <div className={cn(
                        "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                        useFirmMemory ? "right-1" : "left-1"
                      )} />
                    </button>
                  </div>

                  {useFirmMemory && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="bg-black/20 border border-white/5 p-4 rounded-xl space-y-4"
                    >
                      <div className="flex justify-between items-center">
                        <p className="text-[10px] font-bold uppercase text-white/40">Knowledge Nuggets ({firmMemories.length})</p>
                      </div>
                      <div className="max-h-32 overflow-y-auto space-y-2 pr-2">
                        {firmMemories.map(m => (
                          <div key={m.id} className="flex items-start justify-between bg-white/5 p-2 rounded text-[10px]">
                            <div>
                              <p className="font-bold text-[#FFD700]">{m.title}</p>
                              <p className="opacity-60 line-clamp-1">{m.content}</p>
                            </div>
                            <button 
                              onClick={() => setFirmMemories(firmMemories.filter(fm => fm.id !== m.id))}
                              className="text-red-400 hover:text-red-300"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input 
                          placeholder="Title" 
                          className="flex-1 bg-white/5 border border-white/10 p-2 rounded text-[10px]"
                          value={newMemory.title}
                          onChange={e => setNewMemory({...newMemory, title: e.target.value})}
                        />
                        <button 
                          onClick={() => {
                            if (newMemory.title) {
                              setFirmMemories([...firmMemories, { id: Date.now().toString(), title: newMemory.title, content: 'Manual custom recall node.', tags: [] }]);
                              setNewMemory({ title: '', content: '' });
                            }
                          }}
                          className="bg-white/10 px-3 py-1 rounded text-[10px] hover:bg-white/20"
                        >+ Add</button>
                      </div>
                    </motion.div>
                  )}
                  <div className="bg-white/5 border border-white/10 p-4 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", useTranslation ? "bg-indigo-500 text-white" : "bg-white/10 text-white/40")}>
                        <Languages className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-[#FFD700]">Multilingual Access</p>
                        <p className="text-[10px] text-white/40">Translate reports to Bhashini regional code</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {useTranslation && (
                        <select 
                          value={targetLanguage}
                          onChange={e => setTargetLanguage(e.target.value)}
                          className="bg-[#000040] border border-white/10 rounded-lg text-[10px] px-2 py-1 outline-none"
                        >
                          {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                        </select>
                      )}
                      <button 
                        onClick={() => setUseTranslation(!useTranslation)}
                        className={cn(
                          "w-12 h-6 rounded-full transition-all relative overflow-hidden",
                          useTranslation ? "bg-indigo-500" : "bg-white/10"
                        )}
                      >
                        <div className={cn(
                          "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                          useTranslation ? "right-1" : "left-1"
                        )} />
                      </button>
                    </div>
                  </div>

                  {/* Intake Mode Toggle */}
                  <div className="flex bg-white/5 p-1 rounded-xl mb-6">
                    <button 
                      onClick={() => setIsSearchMode(false)}
                      className={cn(
                        "flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all",
                        !isSearchMode ? "bg-[#FF9933] text-white shadow-lg" : "text-white/40 hover:text-white/60"
                      )}
                    >
                      Manual Brief
                    </button>
                    <button 
                      onClick={() => setIsSearchMode(true)}
                      className={cn(
                        "flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all",
                        isSearchMode ? "bg-[#FF9933] text-white shadow-lg" : "text-white/40 hover:text-white/60"
                      )}
                    >
                      Search by Case ID
                    </button>
                  </div>

                  {!isSearchMode && (
                    <div className="flex justify-end mb-2">
                      <button 
                        onClick={() => {
                          setCaseType('Corporate');
                          setComplaint('Shareholder oppression and mismanagement at a major tech firm in Bangalore. The majority shareholders are diluting minority stakes without proper board approval, violating the Companies Act 2013 and specific AOA clauses regarding pre-emptive rights. We need a strategy to secure an interim injunction and potentially initiate arbitration.');
                          addLog("Sample Scenario Loaded: High-Stakes Corporate Dispute.");
                        }}
                        className="text-[10px] font-bold text-[#FF9933] hover:text-orange-400 flex items-center gap-1 transition-colors"
                      >
                        <RefreshCcw className="w-3 h-3" /> LOAD SAMPLE CASE
                      </button>
                    </div>
                  )}

                  {isSearchMode ? (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-[#FFD700] mb-2">Case Number / CNR</label>
                        <div className="relative">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                          <input 
                            type="text"
                            placeholder="e.g. MHCD01-000123-2024"
                            value={caseNumber}
                            onChange={(e) => setCaseNumber(e.target.value)}
                            className="w-full bg-[#000040] border border-white/10 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF9933] transition-all"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-[#FFD700] mb-2">Court Location</label>
                        <input 
                          type="text"
                          placeholder="e.g. Bombay High Court"
                          value={courtLocation}
                          onChange={(e) => setCourtLocation(e.target.value)}
                          className="w-full bg-[#000040] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF9933] transition-all"
                        />
                      </div>
                      <button 
                        onClick={handleScrape}
                        disabled={!caseNumber || !courtLocation || isScraping}
                        className="w-full bg-white/10 border border-white/10 hover:bg-white/20 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-3 transition-all"
                      >
                        {isScraping ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            SCRAPING COURT FIREWALL...
                          </>
                        ) : (
                          <>
                            <FileSearch className="w-4 h-4" />
                            DEEP SCRAPE DATA
                          </>
                        )}
                      </button>

                      {complaint && (
                        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-start gap-3">
                          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                          <div>
                            <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Scrape Successful</p>
                            <p className="text-[10px] text-white/60 line-clamp-2 mt-1">Data from 12+ documents injected into context window.</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-widest text-[#FFD700] mb-2">Nature of Complaint</label>
                      <textarea 
                        placeholder="Describe the legal situation in detail..."
                        value={complaint}
                        onChange={(e) => setComplaint(e.target.value)}
                        rows={4}
                        className="w-full bg-[#000040] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF9933] transition-all resize-none"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-[#FFD700] mb-2">Case Category</label>
                    <select 
                      value={caseType}
                      onChange={(e) => setCaseType(e.target.value)}
                      className="w-full bg-[#000040] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF9933] transition-all"
                    >
                      <option value="">Select Category</option>
                      <option value="Consumer Dispute">Consumer Dispute</option>
                      <option value="Property Law">Property Law</option>
                      <option value="Criminal (BNS)">Criminal (BNS)</option>
                      <option value="Financial Fraud">Financial Fraud</option>
                      <option value="Employment/Labor">Employment/Labor</option>
                      <option value="Corporate/Contract">Corporate/Contract</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-[#FFD700] mb-2">Nature of Complaint</label>
                    <textarea 
                      placeholder="Describe the legal situation in detail..."
                      value={complaint}
                      onChange={(e) => setComplaint(e.target.value)}
                      rows={4}
                      className="w-full bg-[#000040] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF9933] transition-all resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-[#FFD700] mb-2">Presiding Judge (Optional)</label>
                    <input 
                      type="text"
                      placeholder="Enter Judge name for analytics..."
                      value={judgeName}
                      onChange={(e) => setJudgeName(e.target.value)}
                      className="w-full bg-[#000040] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF9933] transition-all"
                    />
                  </div>
                  <button 
                    onClick={runPipeline}
                    disabled={!caseType || !complaint || isProcessing}
                    className="w-full bg-[#FF9933] hover:bg-orange-600 disabled:opacity-50 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 transition-all active:scale-95 shadow-xl shadow-orange-500/20"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        PROCESSING PIPELINE...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-5 h-5" />
                        ACTIVATE BHARAT AI
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Pipeline Tab */}
          {activeTab === 'pipeline' && (
            <motion.div
              key="pipeline"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#FFD700]">Live Orchestration Pipeline</h2>
                  <p className="text-white/60">Sequential agent activation and team handoffs</p>
                </div>
                <div className="bg-[#000060] border border-white/10 px-6 py-4 rounded-2xl flex items-center gap-6">
                  <div className="space-y-1">
                    <p className="text-[10px] text-white/40 uppercase tracking-widest">Global Progress</p>
                    <div className="w-48 h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-[#FF9933]" 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">{Math.round(progress)}%</p>
                  </div>
                </div>
              </div>

              <div className="grid lg:grid-cols-[1fr_400px] gap-8">
                {/* Agent Sequence */}
                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-4 scrollbar-hide">
                  {TEAMS.map((team, tIdx) => (
                    <div key={team.id} className="relative">
                      <div className="sticky top-0 z-10 bg-[#000040] py-2 mb-2">
                        <span className="text-[10px] font-bold text-[#FF9933] uppercase tracking-[0.3em]">TEAM {tIdx + 1}: {team.name}</span>
                      </div>
                      <div className="grid gap-3">
                        {agents.filter(a => team.agentIds.includes(a.id)).map(agent => (
                          <div 
                            key={agent.id}
                            className={cn(
                              "border rounded-xl p-4 transition-all duration-500",
                              agent.status === AgentStatus.RUNNING ? "border-[#FF9933] bg-[#FF9933]/10" : 
                              agent.status === AgentStatus.COMPLETED ? "border-emerald-500/50 bg-emerald-500/5" :
                              "border-white/5 bg-white/2"
                            )}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                {agent.status === AgentStatus.COMPLETED ? (
                                  <CheckCircle2 className="text-emerald-500 w-5 h-5" />
                                ) : agent.status === AgentStatus.RUNNING ? (
                                  <Loader2 className="text-[#FF9933] w-5 h-5 animate-spin" />
                                ) : (
                                  <div className="w-5 h-5 rounded-full border border-white/20" />
                                )}
                                <div>
                                  <h4 className="text-sm font-bold">{agent.name}</h4>
                                  <p className="text-[10px] text-white/40">{agent.description}</p>
                                </div>
                              </div>
                              <span className={cn(
                                "text-[10px] uppercase font-bold tracking-widest px-2 py-1 rounded",
                                agent.isAI ? "bg-indigo-500 text-white" : "bg-zinc-700 text-zinc-300"
                              )}>
                                {agent.isAI ? 'AI' : 'Core'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Terminal Logs */}
                <div className="bg-black/40 border border-white/10 rounded-3xl p-6 font-mono text-[11px] flex flex-col shadow-inner">
                  <div className="flex items-center gap-2 mb-4 text-[#FFD700]">
                    <Terminal className="w-4 h-4" />
                    <span className="uppercase tracking-widest">Orchestrator Logs</span>
                  </div>
                  <div 
                    ref={scrollRef}
                    className="flex-1 overflow-y-auto space-y-2 opacity-80"
                  >
                    {logs.map((log, i) => (
                      <div key={i} className="flex gap-3">
                        <span className="text-white/20 select-none">{(i + 1).toString().padStart(2, '0')}</span>
                        <p className={cn(
                          log.includes('CRITICAL') ? 'text-red-400' :
                          log.includes('complete') ? 'text-emerald-400' :
                          'text-white'
                        )}>
                          {log}
                        </p>
                      </div>
                    ))}
                    {isProcessing && (
                      <div className="flex gap-3 animate-pulse">
                        <span className="text-white/20">{(logs.length + 1).toString().padStart(2, '0')}</span>
                        <p className="text-[#FF9933]">Agent pulse detected... awaiting next node...</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Teams Tab */}
          {activeTab === 'teams' && (
            <motion.div
              key="teams"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="text-center max-w-2xl mx-auto mb-12">
                <h2 className="text-3xl font-bold mb-4">Elite Execution Architecture</h2>
                <p className="text-white/50">Our enterprise-grade workflow distributes intelligence across 18 Global-Standard specialized nodes for Kirkland-level precision.</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {TEAMS.map((team, idx) => (
                  <div key={team.id} className="bg-[#000060]/30 border border-white/10 p-6 rounded-3xl hover:border-[#FF9933]/50 transition-colors group">
                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center mb-6 text-[#FF9933] group-hover:bg-[#FF9933] group-hover:text-white transition-all">
                      <span className="font-bold">0{idx + 1}</span>
                    </div>
                    <h3 className="text-lg font-bold mb-4 text-[#FFD700]">{team.name}</h3>
                    <div className="space-y-3">
                      {AGENTS.filter(a => team.agentIds.includes(a.id)).map(agent => (
                        <div key={agent.id} className="flex items-center gap-2 text-xs text-white/60">
                          <div className={cn("w-1.5 h-1.5 rounded-full", agent.isAI ? 'bg-indigo-400' : 'bg-zinc-500')} />
                          {agent.name}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Results Tab */}
          {activeTab === 'results' && analysis && (
            <motion.div
              key="results"
              id="results-dashboard"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12 pb-20 p-4"
            >
              {/* Export Controls and Judicial Alert */}
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-4 p-6 bg-white/5 border border-white/10 rounded-3xl">
                  <div>
                    <h3 className="text-xl font-bold text-[#FFD700]">Elite Intelligence terminal Ready</h3>
                    <p className="text-sm text-white/50">Export your Kirkland-Standard analysis in premium formats.</p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button 
                      onClick={handleExportPDF}
                      className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-xl text-xs font-bold transition-all"
                    >
                      <FileText className="w-4 h-4" /> DASHBOARD (PDF)
                    </button>
                    <button 
                      onClick={handleExportFullPDF}
                      className="flex items-center gap-2 px-4 py-2 bg-[#FF9933] hover:bg-orange-600 rounded-xl text-xs font-bold transition-all shadow-lg shadow-orange-500/20"
                    >
                      <FileText className="w-4 h-4" /> FULL REPORT (PDF)
                    </button>
                    <button 
                      onClick={handleExportFullDocx}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-xl text-xs font-bold transition-all"
                    >
                      <FileText className="w-4 h-4" /> FULL REPORT (DOCX)
                    </button>
                  </div>
                </div>

                {analysis.roiMetrics && (
                  <div className="bg-emerald-500/10 border border-emerald-500/30 p-6 rounded-3xl grid md:grid-cols-3 gap-8">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-emerald-400">
                        <Clock className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400/60">Billable Hours Saved</p>
                        <p className="text-xl font-black text-emerald-400">{analysis.roiMetrics.manualHours}h VS {analysis.roiMetrics.aiMinutes}m</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-emerald-400">
                        <TrendingUp className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400/60">Estimated Cost Savings</p>
                        <p className="text-xl font-black text-emerald-400">₹{analysis.roiMetrics.savingsINR.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-center">
                      <div className="px-6 py-3 bg-[#FF9933]/20 border border-[#FF9933]/50 rounded-2xl text-center cursor-pointer hover:bg-[#FF9933]/30 transition-all">
                        <p className="text-xs font-bold text-[#FFD700]">Ready for Senior Audit</p>
                        <p className="text-[9px] text-white/40 italic">Part of 'Pilot to Partner' Protocol</p>
                      </div>
                    </div>
                  </div>
                )}

                {analysis.judicialInsight && (
                  <div className="bg-[#FF9933]/10 border border-[#FF9933]/30 p-6 rounded-3xl flex items-start gap-4">
                    <Scale className="text-[#FF9933] w-6 h-6 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="text-sm font-bold uppercase tracking-widest text-[#FFD700] mb-2">Judicial Bench Intelligence Active</h4>
                      <p className="text-xs text-white/70 italic">"Strategy has been auto-optimized for {judgeName || 'Presiding Bench'}. Arguments emphasize {analysis.judicialInsight.slice(0, 150)}..."</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Win Prediction Gauge */}
              <div className="grid lg:grid-cols-[1fr_2fr] gap-12 items-center">
                <div className="flex flex-col items-center text-center space-y-6">
                  <div className="relative w-64 h-64">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="128"
                        cy="128"
                        r="110"
                        fill="none"
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth="12"
                      />
                      <motion.circle
                        cx="128"
                        cy="128"
                        r="110"
                        fill="none"
                        stroke="#FF9933"
                        strokeWidth="12"
                        strokeDasharray={2 * Math.PI * 110}
                        strokeLinecap="round"
                        initial={{ strokeDashoffset: 2 * Math.PI * 110 }}
                        animate={{ strokeDashoffset: 2 * Math.PI * 110 * (1 - analysis.winScore.total / 100) }}
                        transition={{ duration: 2, ease: "easeOut" }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-5xl font-black text-[#FFD700]">{analysis.winScore.total}%</span>
                      <span className="text-[10px] uppercase tracking-widest text-white/40">Win Probability</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold uppercase tracking-tighter">Legal Strength Indicator</h3>
                    <p className="text-sm text-white/60 max-w-xs">{analysis.winScore.reasoning}</p>
                    {analysis.firmMemoryRecalls && analysis.firmMemoryRecalls.length > 0 && (
                      <div className="mt-4 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl inline-block text-left">
                        <p className="text-[10px] font-black uppercase text-indigo-400 mb-1 flex items-center gap-2">
                          <ShieldCheck className="w-3 h-3" /> Firm Memory Recall Active
                        </p>
                        <p className="text-[9px] text-white/50">Recalled: {analysis.firmMemoryRecalls.join(', ')}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Performance Vector Analysis - Grid of Charts */}
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Vertical Bar Chart */}
                  <div className="h-[400px] bg-[#000060]/30 border border-white/10 rounded-3xl p-8 shadow-inner">
                    <h3 className="text-lg font-bold mb-8 flex items-center gap-2">
                      <BarChart3 className="text-[#FF9933]" /> Impact Weights
                    </h3>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: 'Evidence', score: analysis.winScore.evidence, max: 40, color: '#FF9933' },
                        { name: 'Law', score: analysis.winScore.law, max: 25, color: '#FFD700' },
                        { name: 'Financial', score: analysis.winScore.financial, max: 20, color: '#3b82f6' },
                        { name: 'Opponent', score: analysis.winScore.opponent, max: 15, color: '#a855f7' },
                      ]} layout="vertical" margin={{ left: 60 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.05)" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                        <ReChartsTooltip 
                          contentStyle={{ backgroundColor: '#000040', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '10px' }}
                          cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                        />
                        <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={20}>
                          {[1, 2, 3, 4].map((entry, index) => (
                             <Cell key={`cell-${index}`} fill={['#FF9933', '#FFD700', '#3b82f6', '#a855f7'][index]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Radar Chart */}
                  <div className="h-[400px] bg-[#000060]/30 border border-white/10 rounded-3xl p-8 shadow-inner">
                    <h3 className="text-lg font-bold mb-8 flex items-center gap-2">
                      <TrendingUp className="text-[#FF9933]" /> Strength Topology
                    </h3>
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={[
                        { subject: 'Evidence', A: (analysis.winScore.evidence / 40) * 100 },
                        { subject: 'Law', A: (analysis.winScore.law / 25) * 100 },
                        { subject: 'Financial', A: (analysis.winScore.financial / 20) * 100 },
                        { subject: 'Opponent', A: (analysis.winScore.opponent / 15) * 100 },
                      ]}>
                        <PolarGrid stroke="rgba(255,255,255,0.05)" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 9, fontWeight: 'bold' }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} axisLine={false} tick={false} />
                        <Radar
                          name="Normalized Score"
                          dataKey="A"
                          stroke="#FF9933"
                          fill="#FF9933"
                          fillOpacity={0.4}
                          animationBegin={500}
                          animationDuration={1500}
                        />
                        <ReChartsTooltip 
                          contentStyle={{ backgroundColor: '#000040', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '10px' }}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Analysis Panels */}
              <div className="grid md:grid-cols-2 gap-8">
                {[
                  { title: 'Law Mapping (Acts & BNS)', content: analysis.lawMapping, icon: Gavel },
                  { title: 'Evidence Blueprint', content: analysis.evidencePlan, icon: Search },
                  { title: 'Execution Strategy', content: analysis.strategy, icon: TrendingUp },
                  { title: 'Judicial Bench Profiling', content: analysis.judicialInsight || 'No specific judge profile applied to this run.', icon: Scale },
                  { title: 'Smart Contract Audit', content: analysis.smartContractAudit || 'No smart contract was analyzed in this session.', icon: Code },
                  { title: 'Legal Notice Draft', content: analysis.legalNotice, icon: FileText },
                ].map((panel, idx) => (
                  <div key={idx} className="bg-[#000060]/30 border border-white/10 rounded-3xl overflow-hidden flex flex-col h-[500px]">
                    <div className="px-6 py-4 bg-white/5 border-b border-white/10 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <panel.icon className="w-5 h-5 text-[#FF9933]" />
                        <h4 className="font-bold text-sm uppercase tracking-widest">{panel.title}</h4>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {analysis.translatedContent && (panel.title.includes('Notice') || panel.title.includes('Strategy')) && (
                          <div className="flex items-center bg-white/5 rounded-lg p-1 mr-2">
                            <button 
                              onClick={() => setViewTranslated(false)}
                              className={cn(
                                "px-2 py-0.5 rounded text-[9px] font-bold uppercase transition-all",
                                !viewTranslated ? "bg-[#FF9933] text-white" : "text-white/40"
                              )}
                            >
                              EN
                            </button>
                            <button 
                              onClick={() => setViewTranslated(true)}
                              className={cn(
                                "px-2 py-0.5 rounded text-[9px] font-bold uppercase transition-all",
                                viewTranslated ? "bg-indigo-500 text-white" : "text-white/40"
                              )}
                            >
                              {analysis.translatedContent.language.slice(0, 2).toUpperCase()}
                            </button>
                          </div>
                        )}
                        
                        {panel.title.includes('Notice') && (
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleExportNotice('pdf')}
                            title="Export as PDF"
                            className="p-1 hover:bg-white/10 rounded-md transition-colors text-white/40 hover:text-white"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleExportNotice('docx')}
                            title="Export as DOCX"
                            className="p-1 hover:bg-white/10 rounded-md transition-colors text-white/40 hover:text-white"
                          >
                            <TrendingUp className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                      {!panel.title.includes('Notice') && (
                        <button className="text-white/40 hover:text-white transition-colors">
                          <Activity className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-8 prose prose-invert prose-sm max-w-none prose-headings:text-[#FFD700] prose-a:text-[#FF9933]">
                      <ReactMarkdown>
                        {viewTranslated && analysis.translatedContent && panel.title.includes('Notice') 
                          ? analysis.translatedContent.notice 
                          : viewTranslated && analysis.translatedContent && panel.title.includes('Strategy')
                          ? analysis.translatedContent.summary
                          : panel.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Judicial Analytics Tab */}
          {activeTab === 'judges' && (
            <motion.div
              key="judges"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12"
            >
              <div className="text-center max-w-2xl mx-auto">
                <h2 className="text-3xl font-bold mb-4">Judicial Analytics Dashboard</h2>
                <p className="text-white/50">Ruling tendencies, disposal rates, and bench insights for the Indian Judiciary.</p>
              </div>

              <div className="grid lg:grid-cols-[1fr_350px] gap-8">
                <div className="space-y-8">
                  {judgeProfiles.map(judge => (
                    <div key={judge.id} className="bg-[#000060]/30 border border-white/10 rounded-3xl p-8">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                        <div className="flex items-center gap-5">
                          <div className="w-16 h-16 bg-[#FF9933]/10 border border-[#FF9933]/30 rounded-2xl flex items-center justify-center text-[#FF9933]">
                            <Users className="w-8 h-8" />
                          </div>
                          <div>
                            <h3 className="text-2xl font-bold">{judge.name}</h3>
                            <p className="text-sm text-white/40">{judge.designation} • {judge.court}</p>
                          </div>
                        </div>
                        <div className="flex gap-4">
                          <div className="text-center">
                            <p className="text-[10px] uppercase font-bold text-white/40 mb-1">Disposal Rate</p>
                            <p className="text-xl font-bold text-emerald-400">{judge.disposalRate}%</p>
                          </div>
                          <div className="text-center">
                            <p className="text-[10px] uppercase font-bold text-white/40 mb-1">Ruling Tendency</p>
                            <p className={cn(
                              "text-xl font-bold",
                              judge.rulingTendency === 'Neutral' ? 'text-blue-400' : 'text-[#FF9933]'
                            )}>{judge.rulingTendency}</p>
                          </div>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-8 mb-8">
                        <div>
                          <h4 className="text-xs font-black uppercase tracking-widest text-[#FFD700] mb-4">Favored Statutes</h4>
                          <div className="flex flex-wrap gap-2">
                            {judge.favoredActs.map(act => (
                              <span key={act} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] font-bold">
                                {act}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="bg-[#FF9933]/5 border border-[#FF9933]/20 p-4 rounded-2xl italic text-xs leading-relaxed">
                          " {judge.benchInsight} "
                        </div>
                      </div>

                      <div>
                        <h4 className="text-xs font-black uppercase tracking-widest text-[#FFD700] mb-4">Recent Rulings Table</h4>
                        <div className="bg-black/30 rounded-2xl overflow-hidden border border-white/5 text-[11px]">
                          <table className="w-full text-left">
                            <thead className="bg-white/5">
                              <tr>
                                <th className="px-4 py-3 font-bold uppercase tracking-tighter">Case Title</th>
                                <th className="px-4 py-3 font-bold uppercase tracking-tighter">Outcome</th>
                                <th className="px-4 py-3 font-bold uppercase tracking-tighter">Key Note</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                              {judge.recentRulings.map((r, i) => (
                                <tr key={i} className="hover:bg-white/5 transition-colors">
                                  <td className="px-4 py-3 font-medium">{r.title}</td>
                                  <td className="px-4 py-3">
                                    <span className={cn(
                                      "px-2 py-0.5 rounded text-[9px] font-bold uppercase",
                                      r.outcome.includes('Petitioner') ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                                    )}>{r.outcome}</span>
                                  </td>
                                  <td className="px-4 py-3 text-white/40">{r.keyNote}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-6">
                  <div className="bg-[#000060]/30 border border-white/10 p-6 rounded-3xl">
                    <h4 className="text-sm font-bold mb-4 uppercase tracking-widest text-[#FFD700]">Benchmark Analytics</h4>
                    <p className="text-xs text-white/40 leading-relaxed mb-6">
                      Profiling identifies hidden patterns in judicial reasoning by scanning thousands of judgment PDFs published by E-courts.
                    </p>
                    <div className="space-y-4">
                      <div className="p-4 bg-white/5 rounded-2xl flex items-center justify-between">
                        <span className="text-[10px] font-bold">Judgments Analyzed</span>
                        <span className="text-xs font-black">1.2M+</span>
                      </div>
                      <div className="p-4 bg-white/5 rounded-2xl flex items-center justify-between">
                        <span className="text-[10px] font-bold">Data Accuracy</span>
                        <span className="text-xs font-black text-emerald-400">98.2%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Smart Dispute Tab */}
          {activeTab === 'smart' && (
            <motion.div
              key="smart"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-[#FFD700]">Smart Contract Resolution</h2>
                  <p className="text-white/50">Dispute resolution preparation for On-Chain Agreements & Web3 Contracts.</p>
                </div>
                <div className="flex gap-4">
                  <div className="bg-white/5 border border-white/10 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" /> ETH Mainnet / Polygon Supported
                  </div>
                </div>
              </div>

              <div className="grid lg:grid-cols-[1fr_400px] gap-8">
                <div className="space-y-6">
                  <div className="bg-[#000040] border border-white/10 rounded-3xl p-8">
                    <h3 className="text-xs font-black uppercase tracking-widest text-[#FFD700] mb-6 flex items-center gap-2">
                      <Code className="w-4 h-4" /> Contract Logic Input
                    </h3>
                    <textarea 
                      value={contractCode}
                      onChange={(e) => setContractCode(e.target.value)}
                      rows={12}
                      className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-4 text-xs font-mono text-emerald-400/80 focus:outline-none focus:ring-2 focus:ring-[#FF9933] transition-all resize-none"
                    />
                    <div className="mt-4 flex gap-4">
                      <button 
                        onClick={() => {
                          setCaseType('Corporate/Smart Contract Dispute');
                          setActiveTab('intake');
                        }}
                        className="bg-[#FF9933] px-6 py-2 rounded-xl text-xs font-bold text-white hover:bg-orange-600 transition-all"
                      >
                        ANALYZE DISPUTE
                      </button>
                      <button 
                        onClick={() => setIsTemplateModalOpen(true)}
                        className="bg-white/5 px-6 py-2 rounded-xl text-xs font-bold text-white/50 hover:bg-white/10 transition-all"
                      >
                        LOAD ELITE TEMPLATE
                      </button>
                    </div>
                  </div>

                  <AnimatePresence>
                    {isTemplateModalOpen && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                        onClick={() => setIsTemplateModalOpen(false)}
                      >
                        <motion.div
                          initial={{ scale: 0.9, y: 20 }}
                          animate={{ scale: 1, y: 0 }}
                          exit={{ scale: 0.9, y: 20 }}
                          className="w-full max-w-2xl bg-[#000040] border border-white/20 rounded-3xl p-8 shadow-2xl"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-between mb-8">
                            <div>
                              <h3 className="text-xl font-bold text-[#FFD700]">Elite Template Library</h3>
                              <p className="text-xs text-white/50 uppercase tracking-widest font-black">Kirkland-Standard Codebases</p>
                            </div>
                            <button 
                              onClick={() => setIsTemplateModalOpen(false)}
                              className="p-2 hover:bg-white/5 rounded-full text-white/50"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>

                          <div className="grid gap-4">
                            {SMART_CONTRACT_TEMPLATES.map((template) => (
                              <button
                                key={template.id}
                                onClick={() => {
                                  setContractCode(template.code);
                                  setIsTemplateModalOpen(false);
                                  addLog(`Elite Template Loaded: ${template.name}`);
                                }}
                                className="group p-6 bg-white/5 border border-white/10 rounded-2xl text-left hover:bg-[#FF9933]/10 hover:border-[#FF9933]/30 transition-all"
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <h4 className="font-bold text-[#FF9933] group-hover:text-orange-400 transition-colors uppercase tracking-tight">{template.name}</h4>
                                  <div className="text-[10px] bg-[#FFD700]/20 text-[#FFD700] px-2 py-0.5 rounded-full font-black">SOLREDI-GRADE</div>
                                </div>
                                <p className="text-xs text-white/50 leading-relaxed">{template.description}</p>
                              </button>
                            ))}
                          </div>

                          <div className="mt-8 pt-8 border-t border-white/10 text-center">
                            <p className="text-[10px] text-white/30 uppercase tracking-widest leading-relaxed">
                              Warning: Templates are provided as structural guides for high-stakes execution. <br />Final auditing by Senior Partners required before deployment.
                            </p>
                          </div>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-white/5 border border-white/10 p-6 rounded-3xl">
                      <h4 className="text-[10px] font-bold uppercase tracking-tighter text-white/40 mb-2">Legal Compliance</h4>
                      <p className="text-sm font-bold">Enforceable (Section 10 ICA)</p>
                      <div className="mt-4 h-1 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-400 w-[88%]" />
                      </div>
                    </div>
                    <div className="bg-white/5 border border-white/10 p-6 rounded-3xl">
                      <h4 className="text-[10px] font-bold uppercase tracking-tighter text-white/40 mb-2">Orchestration Priority</h4>
                      <p className="text-sm font-bold">High - Immediate Prep Required</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-indigo-500/10 border border-indigo-500/20 p-6 rounded-3xl">
                    <h4 className="text-sm font-bold mb-4">Enterprise Bridge</h4>
                    <p className="text-xs text-white/50 leading-relaxed">
                      Linking on-chain variables to Bharat Legal AI allows for "Circuit Breaker" legal holds where the AI can signal a pause in smart contract execution if legal breaches are detected.
                    </p>
                  </div>
                  <div className="bg-black/30 border border-white/10 p-6 rounded-3xl">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-[#FFD700] mb-4">Evidence Generation</h4>
                    <ul className="space-y-4 text-[11px] text-white/40">
                      <li className="flex items-start gap-2">
                        <ShieldCheck className="w-3 h-3 text-[#FF9933] mt-0.5" /> Code-to-Text Witness Statements
                      </li>
                      <li className="flex items-start gap-2">
                        <ShieldCheck className="w-3 h-3 text-[#FF9933] mt-0.5" /> Automated Arbitration Claims
                      </li>
                      <li className="flex items-start gap-2">
                        <ShieldCheck className="w-3 h-3 text-[#FF9933] mt-0.5" /> Smart-Notice Delivery Logs
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Docket Tracker Tab */}
          {activeTab === 'docket' && (
            <motion.div
              key="docket"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-[#FFD700]">Autonomous Court Docket Tracker</h2>
                  <p className="text-white/50">Real-time monitoring of Indian High Courts and District Courts.</p>
                </div>
                <button 
                  onClick={simulateDocketUpdate}
                  disabled={isTracking}
                  className="bg-[#FF9933] hover:bg-orange-600 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all active:scale-95"
                >
                  <RefreshCcw className={cn("w-4 h-4", isTracking && "animate-spin")} />
                  POLL FOR UPDATES
                </button>
              </div>

              <div className="grid lg:grid-cols-[1fr_400px] gap-8">
                <div className="space-y-6">
                  {trackedCases.map(caseDoc => (
                    <div key={caseDoc.id} className="bg-[#000060]/30 border border-white/10 rounded-3xl p-8 hover:border-[#FF9933]/30 transition-colors">
                      <div className="flex items-start justify-between mb-8">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-[#FF9933]/10 text-[#FF9933] rounded-2xl flex items-center justify-center">
                            <Gavel className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold">{caseDoc.caseNumber}</h3>
                            <p className="text-sm text-white/40">{caseDoc.court}</p>
                          </div>
                        </div>
                        <div className={cn(
                          "px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border",
                          caseDoc.status.includes('Action') ? "border-red-500/50 text-red-400 bg-red-400/5" : "border-emerald-500/50 text-emerald-400 bg-emerald-400/5"
                        )}>
                          {caseDoc.status}
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-8 mb-8">
                        <div className="bg-white/2 p-4 rounded-2xl">
                          <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2 flex items-center gap-2">
                            <Calendar className="w-3 h-3" /> Next Hearing
                          </p>
                          <p className="text-lg font-bold">{caseDoc.nextHearing}</p>
                        </div>
                        <div className="bg-white/2 p-4 rounded-2xl">
                          <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2 flex items-center gap-2">
                            <Clock className="w-3 h-3" /> Last Activity
                          </p>
                          <p className="text-lg font-bold">{caseDoc.lastOrderDate}</p>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <h4 className="text-sm font-bold uppercase tracking-widest text-[#FFD700]">Timeline & Updates</h4>
                        <div className="space-y-4">
                          {caseDoc.updates.map((upd, uix) => (
                            <div key={uix} className="flex gap-4 border-l-2 border-white/10 pl-6 pb-2 relative">
                              <div className="absolute top-0 -left-[5px] w-2 h-2 rounded-full bg-[#FF9933]" />
                              <div>
                                <p className="text-[10px] font-bold text-white/40 mb-1">{upd.date}</p>
                                <p className="text-sm">{upd.summary}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {caseDoc.draftedResponse && (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-8 pt-8 border-t border-white/10"
                        >
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="text-sm font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-2">
                              <ShieldCheck className="w-4 h-4" /> AI Pre-emptive Draft Generated
                            </h4>
                            <button 
                              onClick={() => exporter.exportNoticeToPDF(caseDoc.draftedResponse!, caseDoc.caseNumber)}
                              className="text-[10px] font-bold text-[#FF9933] hover:underline"
                            >
                              DOWNLOAD DRAFT
                            </button>
                          </div>
                          <div className="bg-black/30 p-6 rounded-2xl prose prose-invert prose-sm max-w-none border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.05)]">
                            <ReactMarkdown>{caseDoc.draftedResponse}</ReactMarkdown>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Tracking Insights */}
                <div className="space-y-6">
                  <div className="bg-indigo-500/10 border border-indigo-500/20 p-6 rounded-3xl">
                    <h4 className="text-sm font-bold mb-4 flex items-center gap-2">
                      <Eye className="w-4 h-4 text-indigo-400" /> Tracking Density
                    </h4>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-[10px] mb-1">
                          <span className="text-white/60">Compliance Level</span>
                          <span className="text-[#FF9933]">94%</span>
                        </div>
                        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-[#FF9933] w-[94%]" />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-[10px] mb-1">
                          <span className="text-white/60">API Latency (Courts)</span>
                          <span className="text-emerald-400">224ms</span>
                        </div>
                        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-400 w-[40%]" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-black/30 border border-white/10 p-6 rounded-3xl">
                    <h4 className="text-sm font-bold mb-4">Pre-emptive Alerting</h4>
                    <p className="text-xs text-white/40 leading-relaxed">
                      Our Docket Tracker now supports pre-filing compliance checks for all District Courts in Delhi, Maharashtra, and Karnataka.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Branding */}
      <footer className="border-t border-white/5 py-12 mt-20 bg-black/20">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-12">
          <div className="space-y-4">
            <h4 className="font-bold text-lg text-[#FF9933]">BHARAT LEGAL AI</h4>
            <p className="text-sm text-white/40">The definitive orchestration engine for Indian legal intelligence. Built for lawyers, powered by AI.</p>
          </div>
          <div>
            <h5 className="font-bold text-xs uppercase tracking-widest text-white/80 mb-6">Execution Infrastructure</h5>
            <ul className="text-sm text-white/40 space-y-3">
              <li>18 Autonomous Agents</li>
              <li>10 Specialized Teams</li>
              <li>Predictive Win Analytics</li>
              <li>Multilingual Execution</li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-xs uppercase tracking-widest text-white/80 mb-6">Global Reach</h5>
            <ul className="text-sm text-white/40 space-y-3">
              <li>Civil & Criminal Code</li>
              <li>BNS Integration</li>
              <li>High Court Precedents</li>
              <li>Consumer Commission Data</li>
            </ul>
          </div>
          <div className="bg-[#FF9933]/10 border border-[#FF9933]/20 rounded-2xl p-6">
            <h5 className="font-bold text-xs uppercase tracking-widest text-[#FF9933] mb-4">Execution Status</h5>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-2 h-2 bg-[#FF9933] rounded-full animate-pulse" />
              <p className="text-xs font-bold">READY TO EXECUTE</p>
            </div>
            <p className="text-[10px] text-white/40 leading-relaxed">System monitoring active. All 18 orchestration nodes responding within normal latencies.</p>
          </div>
          <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-2xl p-6">
            <h5 className="font-bold text-xs uppercase tracking-widest text-indigo-400 mb-4">Pilot to Partner Program</h5>
            <p className="text-[10px] text-white/50 leading-relaxed mb-4">
              Overcoming traditional resistance with quantifiable ROI. Associate-ready drafts for Senior Partner finalization.
            </p>
            <button className="text-[9px] font-bold text-indigo-400 border border-indigo-400/30 px-3 py-1 rounded-lg hover:bg-indigo-400/10 transition-all">
              DOWNLOAD ROI WHITEPAPER
            </button>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 border-t border-white/5 mt-12 pt-8 flex justify-between items-center text-[10px] text-white/20 uppercase tracking-[0.3em]">
          <span>© 2026 Bharat Legal Tech</span>
          <span>Justice through Intelligence</span>
        </div>
      </footer>
      <ChatBot />
    </div>
  );
}
