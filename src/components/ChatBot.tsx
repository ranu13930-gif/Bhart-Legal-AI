import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, X, Send, Bot, User, Loader2, 
  Maximize2, Minimize2, History, Plus, FileText, 
  Search, ShieldAlert, Zap 
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { runLegalChat } from '../services/gemini';

interface Message {
  role: 'user' | 'model';
  content: string;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  timestamp: number;
}

const QUICK_ACTIONS = [
  { label: 'Draft Cease & Desist', prompt: 'Draft a professional Cease and Desist notice for a trademark infringement case in India.' },
  { label: 'Summarize Judgment', prompt: 'I have a legal judgment. Please summarize the key ratios and findings concisely.' },
  { label: 'BNS Section Help', prompt: 'Explain the implications of a specific Bharatiya Nyaya Sanhita (BNS) section for a criminal defense strategy.' },
  { label: 'Contract Breach', prompt: 'Analyze a potential breach of contract scenario under the Indian Contract Act.' }
];

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [input, setInput] = useState('');
  
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem('bharat_legal_chats');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: "Hello, I am your Elite Legal Intelligence Assistant. How can I assist you with your case execution today?" }
  ]);
  
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Sync current messages to sessions and localStorage
  useEffect(() => {
    if (currentSessionId) {
      setSessions(prev => {
        const updated = prev.map(s => s.id === currentSessionId ? { ...s, messages, timestamp: Date.now() } : s);
        localStorage.setItem('bharat_legal_chats', JSON.stringify(updated));
        return updated;
      });
    }
  }, [messages, currentSessionId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const startNewSession = () => {
    const newId = Date.now().toString();
    const newSession: ChatSession = {
      id: newId,
      title: 'New Legal Discussion',
      messages: [{ role: 'model', content: "New session initiated. How can I assist you today?" }],
      timestamp: Date.now()
    };
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newId);
    setMessages(newSession.messages);
    setShowHistory(false);
  };

  const loadSession = (session: ChatSession) => {
    setCurrentSessionId(session.id);
    setMessages(session.messages);
    setShowHistory(false);
  };

  const deleteSession = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const filtered = sessions.filter(s => s.id !== id);
    setSessions(filtered);
    localStorage.setItem('bharat_legal_chats', JSON.stringify(filtered));
    if (currentSessionId === id) {
      setCurrentSessionId(null);
      setMessages([{ role: 'model', content: "Session deleted. Start a new one to continue." }]);
    }
  };

  const handleSend = async (overrideInput?: string) => {
    const messageToSend = overrideInput || input.trim();
    if (!messageToSend || isLoading) return;

    if (!currentSessionId) {
      // Auto-start session if none active
      const newId = Date.now().toString();
      const firstMsg: Message = { role: 'user', content: messageToSend };
      const newSession: ChatSession = {
        id: newId,
        title: messageToSend.slice(0, 30) + (messageToSend.length > 30 ? '...' : ''),
        messages: [{ role: 'model', content: "Elite Legal Core engaged. Processing your query..." }, firstMsg],
        timestamp: Date.now()
      };
      setSessions(prev => [newSession, ...prev]);
      setCurrentSessionId(newId);
      setMessages(newSession.messages);
      setInput('');
      // We'll let the next effect cycle or a manual trigger handle the AI response
      // For simplicity, let's just proceed with the current messages state
    }

    const userMessage = messageToSend;
    if (!overrideInput) setInput('');
    
    const updatedMessages: Message[] = [...messages, { role: 'user', content: userMessage }];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      const chatHistory = updatedMessages.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }]
      }));

      const response = await runLegalChat(chatHistory);
      setMessages(prev => [...prev, { role: 'model', content: response || "I encountered an error processing your request." }]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: 'model', content: "Connection to the Elite Intelligence Core interrupted. Please retry." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const performQuickAction = (prompt: string) => {
    handleSend(prompt);
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 md:bottom-8 md:right-8 w-12 h-12 md:w-16 md:h-16 bg-[#FF9933] text-white rounded-full shadow-2xl flex items-center justify-center z-50 hover:bg-orange-600 transition-colors"
      >
        {isOpen ? <X className="w-6 h-6 md:w-8 md:h-8" /> : <MessageSquare className="w-6 h-6 md:w-8 md:h-8" />}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.8 }}
            className={`fixed ${isMaximized ? 'inset-0 md:inset-4 w-auto h-auto' : 'bottom-0 right-0 left-0 h-[80vh] md:bottom-28 md:right-8 md:left-auto md:w-[450px] md:h-[700px]'} bg-[#000040] border-t md:border border-white/20 rounded-t-3xl md:rounded-3xl shadow-2xl flex z-50 overflow-hidden backdrop-blur-xl`}
          >
            {/* Sidebar for History (Desktop/Maximized or Toggle) */}
            {showHistory && (
              <motion.div 
                initial={{ x: -200, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="w-64 border-r border-white/10 bg-black/40 flex flex-col"
              >
                <div className="p-4 border-b border-white/10 flex justify-between items-center">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-[#FFD700]">History</h4>
                  <button onClick={startNewSession} className="p-1 hover:bg-white/10 rounded-lg text-[#FFD700]">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-2 scrollbar-thin">
                  {sessions.length === 0 && <p className="text-[10px] text-white/30 text-center mt-4">No saved sessions.</p>}
                  {sessions.map(s => (
                    <div 
                      key={s.id}
                      onClick={() => loadSession(s)}
                      className={`group relative p-3 rounded-xl cursor-pointer transition-all ${currentSessionId === s.id ? 'bg-[#FF9933]/20 border border-[#FF9933]/30' : 'hover:bg-white/5 border border-transparent'}`}
                    >
                      <p className="text-[11px] font-bold text-white/80 truncate pr-4">{s.title}</p>
                      <p className="text-[9px] text-white/40">{new Date(s.timestamp).toLocaleDateString()}</p>
                      <button 
                        onClick={(e) => deleteSession(e, s.id)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 opacity-0 group-hover:opacity-100 text-white/30 hover:text-red-400 transition-all font-bold"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            <div className="flex-1 flex flex-col min-w-0">
              {/* Header */}
              <div className="p-6 bg-gradient-to-r from-[#000060] to-[#000040] border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setShowHistory(!showHistory)}
                    className={`p-2 rounded-xl transition-all ${showHistory ? 'bg-[#FF9933] text-white' : 'hover:bg-white/10 text-white/50'}`}
                  >
                    <History className="w-5 h-5" />
                  </button>
                  <div>
                    <h3 className="text-sm font-bold text-[#FFD700]">Legal Assistant</h3>
                    <p className="text-[10px] text-white/50 uppercase tracking-widest font-black">Elite Execution Engine</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setIsMaximized(!isMaximized)}
                    className="p-2 hover:bg-white/5 rounded-lg transition-colors text-white/50"
                  >
                    {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </button>
                  <button 
                    onClick={() => setIsOpen(false)}
                    className="p-2 hover:bg-white/5 rounded-lg transition-colors text-white/50"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Quick Actions Panel (shown if no user messages yet in session) */}
              {messages.length <= 1 && !isLoading && (
                <div className="px-6 py-4 grid grid-cols-2 gap-3 bg-black/20">
                  {QUICK_ACTIONS.map((action, i) => (
                    <button
                      key={i}
                      onClick={() => performQuickAction(action.prompt)}
                      className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-[#FF9933]/10 hover:border-[#FF9933]/30 transition-all text-left"
                    >
                      <Zap className="w-4 h-4 text-[#FF9933] shrink-0" />
                      <span className="text-[10px] font-bold text-white/70 leading-tight">{action.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Messages Area */}
              <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10"
              >
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-[#FF9933]/20' : 'bg-[#FFD700]/20'}`}>
                        {msg.role === 'user' ? <User className="w-4 h-4 text-[#FF9933]" /> : <Bot className="w-4 h-4 text-[#FFD700]" />}
                      </div>
                      <div className={`p-4 rounded-2xl text-[11px] leading-relaxed ${msg.role === 'user' ? 'bg-[#FF9933] text-white rounded-tr-none' : 'bg-white/5 text-white/80 border border-white/10 rounded-tl-none'}`}>
                        <div className="prose prose-invert prose-p:leading-relaxed prose-pre:bg-black/50 prose-pre:p-2 prose-pre:rounded-xl max-w-none">
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#FFD700]/20 flex items-center justify-center">
                        <Loader2 className="w-4 h-4 text-[#FFD700] animate-spin" />
                      </div>
                      <div className="bg-white/5 border border-white/10 p-4 rounded-2xl rounded-tl-none">
                        <div className="flex gap-1">
                          <div className="w-1 h-1 bg-white/40 rounded-full animate-bounce" />
                          <div className="w-1 h-1 bg-white/40 rounded-full animate-bounce [animation-delay:0.2s]" />
                          <div className="w-1 h-1 bg-white/40 rounded-full animate-bounce [animation-delay:0.4s]" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Input Area */}
              <div className="p-6 bg-black/40 border-t border-white/10">
                <div className="relative">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Ask for legal help, strategy, or drafting tips..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 pr-16 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#FF9933] transition-all"
                  />
                  <button
                    onClick={() => handleSend()}
                    disabled={isLoading || !input.trim()}
                    className="absolute right-2 top-2 bottom-2 w-12 bg-[#FF9933] text-white rounded-xl flex items-center justify-center hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                <div className="mt-3 flex justify-between items-center px-1">
                  <p className="text-[8px] text-white/30 italic">AI calibrated to K&E Standards.</p>
                  <div className="flex gap-4">
                    <button onClick={startNewSession} className="text-[9px] font-bold text-[#FFD700] hover:underline flex items-center gap-1">
                      <Plus className="w-3 h-3" /> New Session
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

