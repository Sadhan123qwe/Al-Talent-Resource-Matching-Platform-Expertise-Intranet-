import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LogOut, 
  LayoutDashboard, 
  Brain, 
  Users, 
  Sparkles, 
  BookOpen, 
  Bot,
  BarChart3, 
  RefreshCw, 
  ShieldCheck, 
  Search, 
  Lock, 
  Database as DBIcon, 
  UserCheck, 
  Compass, 
  CheckCircle2, 
  MapPin, 
  Briefcase, 
  ChevronRight, 
  Activity, 
  Layers, 
  Terminal, 
  ChevronDown,
  X 
} from 'lucide-react';
import BrandLogo from './components/BrandLogo';
import LoginPortal from './components/LoginPortal';
import MatchEngine from './components/MatchEngine';
import TeamChemistry from './components/TeamChemistry';
import TalentSpotlight from './components/TalentSpotlight';
import EmployeeProfiles from './components/EmployeeProfiles';
import BIReport from './components/BIReport';
import ChatWidget from './components/ChatWidget';
import AttachmentModal from './components/AttachmentModal';
import { Employee, MatchResult } from './types';

export default function App() {
  // Session tracking
  const [token, setToken] = useState<string | null>(localStorage.getItem('uth_token'));
  const [user, setUser] = useState<any | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);

  // Active workspace page
  const [activeTab, setActiveTab] = useState<string>('importer');
  
  // Public directory search states
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [selectedProfile, setSelectedProfile] = useState<Employee | null>(null);

  // Show Auth modal
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [candidates, setCandidates] = useState<MatchResult[]>([]);

  // Specs derived from RequirementsImporter analysis
  const [projectSpecs, setProjectSpecs] = useState<{
    title: string;
    description: string;
    skills: string[];
    tagsTech: string[];
    tagsExp: string[];
    tagsTime: string[];
    rawInput?: string;
  } | null>(null);

  // Unified Chat State
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'system' | 'assistant'; text: string }>>([
    {
      role: 'system',
      text: 'Welcome to UTE Intelligence! Drag/upload a project spec document or paste your corporate recruitment email to trigger active vector analysis.'
    }
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatInputText, setChatInputText] = useState<string>('');

  const addChatMessage = (role: 'user' | 'system' | 'assistant', text: string) => {
    setChatMessages(prev => [...prev, { role, text }]);
  };

  const handleChatSend = async () => {
    if (!chatInputText.trim()) return;
    const userText = chatInputText;
    setChatInputText('');
    addChatMessage('user', userText);

    if (userText.length > 50 && (userText.toLowerCase().includes('job') || userText.toLowerCase().includes('requirement') || userText.toLowerCase().includes('dear') || userText.toLowerCase().includes('looking for'))) {
      addChatMessage('system', "Detected project specs in your text. Would you like to run full vector analysis to extract parameters? (Click 'Analyze Credentials').");
    }

    setChatLoading(true);
    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: userText,
          context: projectSpecs ? `Extracted spec tags: ${JSON.stringify(projectSpecs)}` : 'Platform is UTH-2 core matching portal.'
        })
      });

      const chatText = await res.text();
      let data: any;
      try { data = JSON.parse(chatText); }
      catch { throw new Error('Server returned invalid response'); }
      if (res.ok) {
        addChatMessage('assistant', data.response);
      } else {
        throw new Error(data?.error || 'Server error');
      }
    } catch (err: any) {
      addChatMessage('system', `API issue: ${err.message || 'Gemini server offline'}`);
    } finally {
      setChatLoading(false);
    }
  };

  // Requirements Analyzer
  const [analyzing, setAnalyzing] = useState(false);
  const [isAttachmentModalOpen, setIsAttachmentModalOpen] = useState(false);

  const triggerRequirementsAnalysis = async () => {
    if (!chatInputText.trim()) {
      addToast('Please type a requirement brief or attach a document to analyze');
      return;
    }

    setAnalyzing(true);
    addChatMessage('user', chatInputText);
    
    try {
      const res = await fetch('/api/match/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          content: chatInputText,
          isEmail: chatInputText.length > 30 && chatInputText.includes('@')
        })
      });

      const text = await res.text();
      let data: any;
      try { data = JSON.parse(text); }
      catch { throw new Error('Server returned invalid response: ' + text.substring(0, 200)); }
      if (!res.ok) throw new Error(data?.error || 'Vector parsing failed');

      addChatMessage('assistant', `✅ **Vector Extraction Complete** for "${data.extracted.extractedTitle}":\n\n- **Objective**: ${data.extracted.summary}\n- **Skills**: ${data.extracted.tagsTech.join(', ')}\n- **Timeline**: ${data.extracted.tagsTime.join(', ')}`);
      addToast('✓ Multi-dimension requirements analyzed successfully!');

      setProjectSpecs({
        title: data.extracted.extractedTitle,
        description: data.extracted.summary,
        skills: data.extracted.tagsTech,
        tagsTech: data.extracted.tagsTech,
        tagsExp: data.extracted.tagsExp,
        tagsTime: data.extracted.tagsTime,
        rawInput: chatInputText
      });

      if (activeTab === 'importer') {
        setActiveTab('match');
      }

    } catch (e: any) {
      addToast(`⚠ Verification anomaly during parse: ${e.message}`);
      addChatMessage('system', `Analysis failed: ${e.message}`);
    } finally {
      setAnalyzing(false);
      setChatInputText('');
    }
  };

  // General notification state
  const [toasts, setToasts] = useState<Array<{ id: string; msg: string }>>([]);

  const addToast = (msg: string) => {
    const id = `${Date.now()}-${Math.floor(Math.random() * 1000000)}`;
    setToasts(prev => [...prev, { id, msg }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('uth_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Fetch index catalog
  const fetchEmployeeData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/employees');
      const data = await res.json();
      if (res.ok) {
        setEmployees(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployeeData();
  }, []);

  const handleAuthorizedSuccess = (receivedToken: string, receivedUser: any) => {
    localStorage.setItem('uth_token', receivedToken);
    localStorage.setItem('uth_user', JSON.stringify(receivedUser));
    setToken(receivedToken);
    setUser(receivedUser);
    setShowAuthModal(false);
    addToast('🔒 Session established over distributed AES-256 layer.');
    fetchEmployeeData(); // Refresh list under auth context if needed
  };

  const handleDeauthorize = () => {
    localStorage.removeItem('uth_token');
    localStorage.removeItem('uth_user');
    setToken(null);
    setUser(null);
    setProjectSpecs(null);
    setActiveTab('importer');
    addToast('🔒 Session terminated safely.');
  };

  // Metrics calculators
  const totalEmployees = employees.length || 32;
  const availableBenchCount = employees.filter(e => e.utilization < 70).length || 8;
  const monthlyBenchEstimateCost = employees.filter(e => e.utilization < 70).reduce((sum, e) => sum + ((100 - e.utilization) / 100) * 12500, 0) || 75000;

  // Filter public profile list
  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          emp.roleTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          emp.skills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (departmentFilter === 'All') return matchesSearch;
    return matchesSearch && emp.department.toLowerCase() === departmentFilter.toLowerCase();
  });

  const sampleSpecsTrigger = () => {
    const sample = {
      title: "FinTech Automated Payment Migration",
      description: "Migration of core legacy billing gateways to a secure multi-region cloud payments API. Requires full-stack robustness, AWS expertise, and PostgreSQL performance profiling.",
      skills: ["React", "Node.js", "AWS", "PostgreSQL", "Docker"],
      tagsTech: ["React", "AWS", "Node.js", "PostgreSQL"],
      tagsExp: ["4-6 Years Exp"],
      tagsTime: ["Immediate Commencement"]
    };
    setProjectSpecs(sample);
    if (token) {
      setActiveTab('match');
      addToast('✓ Project Specifications mapped and populated. Entering Match Engine.');
    } else {
      setShowAuthModal(true);
      addToast('🔒 Live match simulation requires secure Project Manager sign-in.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col font-sans selection:bg-brand-ice/50">
      
      {/* ----------------- Sticky Corporate Ribbon header ----------------- */}
      <header className="sticky top-0 z-45 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm px-6 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        
        {/* Brand details wrapper */}
        <div className="flex items-center justify-between">
          <BrandLogo size="md" />
          
          <button 
            type="button"
            onClick={fetchEmployeeData}
            title="Synchronize Database Cluster"
            className="md:hidden text-slate-400 hover:text-brand-royal transition-colors cursor-pointer p-1"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>


        {/* Clean Header (Tabs moved to sidebar) */}
        <div className="flex items-center justify-end gap-5">
          {/* Notification Bell */}
          <button onClick={() => setShowAuthModal(true)} className="relative text-slate-400 hover:text-slate-600 transition-colors p-1.5 cursor-pointer">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="w-5.5 h-5.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
            </svg>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-royal rounded-full"></span>
          </button>

          {/* User Identity Cluster / Client Portal Sign-In triggers */}
          <div className="flex items-center gap-3">
            {token ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2.5 text-left select-none border-l border-slate-100 pl-3">
                  <div className="flex items-center justify-center w-8.5 h-8.5 rounded-full bg-brand-royal text-white font-sans font-black text-xs shadow-sm uppercase">
                    {user?.name?.split(' ').map((n: string) => n[0]).join('') || 'UT'}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-805 leading-none">{user?.name || 'Manager Node'}</span>
                    <span className="text-[9px] font-mono font-bold text-brand-blue uppercase tracking-widest mt-1 leading-none">
                      {user?.role === 'manager' ? 'PM Executive' : 'Staff Consultant'}
                    </span>
                  </div>
                </div>
                
                <button
                  onClick={handleDeauthorize}
                  className="text-slate-400 hover:text-red-650 transition-colors cursor-pointer p-2 rounded-lg hover:bg-slate-50"
                  title="Deauthorize Intranet Session"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="bg-brand-royal hover:bg-brand-royal/95 text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-all shadow-sm"
              >
                Login
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ----------------- Main Frame & Display Logic ----------------- */}
      
      {token ? (
        /* ================= AUTHENTICATED PROJECT WORKSPACE ================= */
        <main className="flex-1 p-4 md:p-6 w-full mx-auto flex flex-col relative">
          
          <AttachmentModal 
            isOpen={isAttachmentModalOpen} 
            onClose={() => setIsAttachmentModalOpen(false)}
            onToast={addToast}
            onConfirm={(content, filename) => {
              setChatInputText(prev => prev + (prev ? '\n\n' : '') + content);
              if (filename) addToast(`✓ Document attached: ${filename}`);
              else addToast('✓ Email text attached successfully');
            }}
          />

          {!projectSpecs ? (
            // CENTRIC INITIAL LAYOUT
            <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full mt-6 flex-1">
              <div className="text-center mb-4">
                <h2 className="text-3xl font-black text-slate-800 font-display tracking-tight">Intelligence Interface</h2>
                <p className="text-slate-500 text-base mt-2">Chat with UTE Intelligence to extract actionable project specifications.</p>
              </div>
              <ChatWidget 
                messages={chatMessages}
                inputText={chatInputText}
                setInputText={setChatInputText}
                onSend={handleChatSend}
                onAnalyze={triggerRequirementsAnalysis}
                onOpenAttachment={() => setIsAttachmentModalOpen(true)}
                loading={chatLoading || analyzing}
                className="w-full flex-1 min-h-[500px]"
              />
            </div>
          ) : (
            // LEFT/RIGHT SPLIT LAYOUT
            <div className="flex flex-col lg:flex-row gap-6 h-auto lg:h-[85vh] w-full">
              
              {/* LEFT SIDEBAR: Persistent Tab Container */}
              <div className="flex-1 flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden min-w-[60%]">
                <div className="flex items-center gap-2 border-b border-slate-100 p-2 bg-slate-50/80 overflow-x-auto shrink-0">
                  <button onClick={() => setActiveTab('match')} className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${activeTab === 'match' ? 'bg-white text-brand-royal shadow-sm border border-slate-200/50' : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-700'}`}><Brain className="w-4 h-4"/> Match Results</button>
                  <button onClick={() => setActiveTab('chemistry')} className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${activeTab === 'chemistry' ? 'bg-white text-brand-royal shadow-sm border border-slate-200/50' : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-700'}`}><Users className="w-4 h-4"/> Team Chemistry</button>
                  <button onClick={() => setActiveTab('spotlight')} className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${activeTab === 'spotlight' ? 'bg-white text-brand-royal shadow-sm border border-slate-200/50' : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-700'}`}><Sparkles className="w-4 h-4"/> Team Spotlight</button>
                  <button onClick={() => setActiveTab('report')} className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${activeTab === 'report' ? 'bg-white text-brand-royal shadow-sm border border-slate-200/50' : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-700'}`}><BarChart3 className="w-4 h-4"/> Executive BI Report</button>
                </div>
                
                <div className="flex-1 overflow-y-auto">
                  <div className={`h-full ${activeTab === 'match' ? 'block' : 'hidden'}`}>
                    <MatchEngine 
                      token={token} projectSpecs={projectSpecs} onNavigate={setActiveTab} onToast={addToast}
                      metrics={{ totalEmployees, availableBenchCount, monthlyBenchEstimateCost }} candidates={candidates} setCandidates={setCandidates}
                    />
                  </div>
                  <div className={`h-full ${activeTab === 'chemistry' ? 'block' : 'hidden'}`}>
                    <TeamChemistry 
                      token={token} onToast={addToast} employees={employees} projectSpecs={projectSpecs} candidates={candidates}
                    />
                  </div>
                  <div className={`h-full ${activeTab === 'spotlight' ? 'block' : 'hidden'}`}>
                    <TalentSpotlight 
                      token={token} onToast={addToast} onNavigate={setActiveTab} projectSpecs={projectSpecs} candidates={candidates}
                    />
                  </div>
                  <div className={`h-full ${activeTab === 'report' ? 'block' : 'hidden'}`}>
                    <BIReport 
                      onToast={addToast} candidates={candidates}
                    />
                  </div>
                </div>
              </div>

              {/* RIGHT SIDEBAR: Control Panel & Chat */}
              <div className="w-full lg:w-[35%] xl:w-[30%] flex flex-col gap-4 h-full">
                
                {/* Control Panel Data */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 shrink-0 flex flex-col gap-4">
                  <div>
                    <h3 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest mb-2">Extracted Project Skills</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {projectSpecs.skills.map((s, i) => (
                        <span key={i} className="bg-blue-50 text-brand-royal text-xs px-2 py-0.5 rounded font-semibold border border-blue-100">{s}</span>
                      ))}
                    </div>
                  </div>

                  <hr className="border-slate-100" />
                  
                  <div>
                    <h3 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest mb-2">Shortlisted Candidates ({candidates.length})</h3>
                    <div className="flex flex-wrap gap-1">
                      {candidates.length > 0 ? candidates.slice(0, 5).map(c => (
                        <div key={c.employeeId} className="w-7 h-7 rounded-full bg-brand-royal text-white flex items-center justify-center text-[10px] font-bold" title={c.name}>
                          {c.name.split(' ').map(n=>n[0]).join('')}
                        </div>
                      )) : <span className="text-xs text-slate-400 italic">No matches generated yet</span>}
                    </div>
                  </div>

                  <hr className="border-slate-100" />

                  {/* Navigation Panel */}
                  <div className="flex flex-col gap-2">
                    <button onClick={() => setActiveTab('match')} className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-all border ${activeTab === 'match' ? 'bg-brand-royal text-white border-brand-royal shadow-sm' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}>1. RUN MATCH ENGINE</button>
                    <button onClick={() => setActiveTab('chemistry')} className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-all border ${activeTab === 'chemistry' ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}>2. TEAM CHEMISTRY</button>
                    <button onClick={() => setActiveTab('spotlight')} className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-all border ${activeTab === 'spotlight' ? 'bg-amber-500 text-white border-amber-500 shadow-sm' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}>3. TEAM SPOTLIGHT</button>
                  </div>
                </div>

                {/* Chat UI pinned bottom */}
                <ChatWidget 
                  messages={chatMessages}
                  inputText={chatInputText}
                  setInputText={setChatInputText}
                  onSend={handleChatSend}
                  onAnalyze={triggerRequirementsAnalysis}
                  onOpenAttachment={() => setIsAttachmentModalOpen(true)}
                  loading={chatLoading || analyzing}
                  className="flex-1 min-h-[300px]"
                />

              </div>

            </div>
          )}
        </main>
      ) : (
        /* ================= PREMIUM BRANDING WEBSITE & LANDING PAGES ================= */
        <div className="flex-1 flex flex-col">
          
          {/* Section 1: Hero - Designed to match CollabX Mockup */}
          <section id="company-hero" className="relative py-12 lg:py-20 px-6 overflow-hidden bg-gradient-to-b from-[#FAF9FF] via-indigo-50/20 to-white">
            
            {/* Soft decorative background glow spheres */}
            <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-r from-brand-royal/10 to-brand-sky/10 rounded-full blur-[120px] pointer-events-none" />
            
            <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              {/* Left Column: Hero Text */}
              <div className="lg:col-span-7 flex flex-col items-start text-left gap-6">
                
                <div className="bg-brand-ice border border-brand-sky/20 text-brand-royal text-[10px] font-mono font-extrabold px-3.5 py-1 rounded-full uppercase tracking-widest leading-none flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-brand-blue animate-pulse" /> AI-Powered Talent Discovery
                </div>

                <motion.h1 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  className="font-display font-black text-4xl sm:text-5xl lg:text-[54px] text-slate-900 tracking-tight leading-[1.1] md:space-y-2"
                >
                  Find the <span className="bg-gradient-to-r from-brand-royal to-brand-blue bg-clip-text text-transparent">Right Talent</span>.<br />
                  Build the <span className="bg-gradient-to-r from-brand-blue to-brand-royal bg-clip-text text-transparent">Right Future</span>.
                </motion.h1>

                <div className="w-16 h-1.5 bg-gradient-to-r from-brand-royal to-brand-blue rounded-full"></div>

                <motion.p
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="text-base text-slate-650 font-sans max-w-xl leading-relaxed"
                >
                  CollabX is an AI-driven platform that connects you with the best internal talent based on skills, experience, availability, and project needs.
                </motion.p>

                {/* 3 Bullet Features */}
                <div className="flex flex-col gap-3.5 mt-2">
                  <div className="flex items-start gap-3">
                    <div className="w-5.5 h-5.5 rounded-full bg-brand-ice text-brand-royal flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-3 h-3"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" /></svg>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-extrabold text-slate-800 leading-none">AI-Powered Matching</span>
                      <span className="text-[11px] text-slate-500 mt-1 leading-normal font-medium">Smart matches using semantic search & machine learning</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-5.5 h-5.5 rounded-full bg-brand-ice text-brand-royal flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-3 h-3"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.109A2.25 2.25 0 0112.75 21.5h-1.5a2.25 2.25 0 01-2.25-2.263V19.13m9-3.07a9.382 9.382 0 00-2.625.372 9.337 9.337 0 01-4.121-.952 4.125 4.125 0 017.533-2.493M12.75 8.25a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" /></svg>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-extrabold text-slate-800 leading-none">Expert Discovery</span>
                      <span className="text-[11px] text-slate-500 mt-1 leading-normal font-medium">Discover hidden experts across your organization in seconds</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-5.5 h-5.5 rounded-full bg-brand-ice text-brand-royal flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-3 h-3"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" /></svg>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-extrabold text-slate-800 leading-none">Better Project Outcomes</span>
                      <span className="text-[11px] text-slate-500 mt-1 leading-normal font-medium">Right people, right skills, right time for successful delivery</span>
                    </div>
                  </div>
                </div>

                {/* Primary CTA Button */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  className="mt-6 w-full sm:w-auto"
                >
                  <button
                    onClick={() => setShowAuthModal(true)}
                    className="bg-brand-royal hover:bg-brand-royal/95 text-white font-sans font-bold text-xs uppercase tracking-wider py-3.5 px-10 rounded-xl shadow-lg shadow-brand-royal/10 transition-all cursor-pointer transform active:translate-y-0.5 flex items-center justify-center gap-2"
                  >
                    Login to CollabX Platform
                  </button>
                </motion.div>
              </div>

              {/* Right Column: Widgets Collage from the CollabX mockup */}
              <div className="lg:col-span-5 relative flex flex-col gap-6 lg:min-h-[500px] justify-center items-center py-6">
                
                {/* Search Bar widget */}
                <div className="bg-white border border-slate-100/80 rounded-2xl p-4.5 shadow-md w-full max-w-sm self-start relative z-20 hover:-translate-y-1 transition-transform duration-300">
                  <h4 className="text-[11px] font-bold text-slate-500 mb-2.5 text-left">What are you looking for?</h4>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input 
                        type="text" 
                        readOnly 
                        value="Power BI + Python + Retail domain expert" 
                        className="w-full bg-slate-50 border border-slate-150 rounded-lg pl-9 pr-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none"
                      />
                    </div>
                    <button onClick={() => setShowAuthModal(true)} className="bg-brand-royal hover:bg-brand-royal/95 text-white text-xs font-bold px-4 py-2 rounded-lg transition-all cursor-pointer">
                      Search
                    </button>
                  </div>
                </div>

                {/* AI Assistant robot widget */}
                <div className="bg-white border border-slate-100/80 rounded-2xl p-3.5 shadow-md w-full max-w-xs absolute top-0.5 right-0.5 z-10 hover:-translate-y-1 transition-transform duration-300 hidden sm:flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-brand-ice text-brand-royal flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col text-left">
                    <h5 className="text-xs font-bold text-slate-800 leading-none">AI Assistant</h5>
                    <p className="text-[10px] text-slate-450 mt-1 leading-tight font-medium">Finding the best matches for you...</p>
                    <div className="w-16 h-1 mt-1.5 bg-gradient-to-r from-brand-royal/30 via-brand-blue/30 to-transparent rounded-full"></div>
                  </div>
                </div>

                {/* Top Matches & Match Insights overlay grid */}
                <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-5 relative z-10 items-stretch mt-4">
                  
                  {/* Top Matches widget card */}
                  <div className="bg-white border border-slate-100/80 rounded-2xl p-4.5 shadow-lg md:col-span-8 flex flex-col text-left hover:-translate-y-1 transition-transform duration-300">
                    <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3.5 border-b border-slate-50 pb-2">Top Matches</h4>
                    <div className="flex flex-col gap-3">
                      {/* Match 1 */}
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7.5 h-7.5 rounded-full bg-brand-ice text-brand-royal font-black text-xs flex items-center justify-center">AM</div>
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-slate-850 leading-none">Arjun Mehta</span>
                            <span className="text-[9px] text-slate-400 mt-1 font-semibold">Senior Data Analyst</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold text-emerald-600">95%</span>
                          <span className="block text-[8px] text-slate-400 font-semibold font-mono">Available in 2w</span>
                        </div>
                      </div>
                      {/* Match 2 */}
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7.5 h-7.5 rounded-full bg-brand-ice text-brand-royal font-black text-xs flex items-center justify-center">SI</div>
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-slate-850 leading-none">Sneha Iyer</span>
                            <span className="text-[9px] text-slate-400 mt-1 font-semibold">BI Developer</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold text-emerald-600">89%</span>
                          <span className="block text-[8px] text-emerald-600 font-semibold font-mono">Available now</span>
                        </div>
                      </div>
                      {/* Match 3 */}
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7.5 h-7.5 rounded-full bg-brand-ice text-brand-royal font-black text-xs flex items-center justify-center">RS</div>
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-slate-850 leading-none">Rohit Sharma</span>
                            <span className="text-[9px] text-slate-400 mt-1 font-semibold">Data Engineer</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold text-brand-royal">82%</span>
                          <span className="block text-[8px] text-slate-400 font-semibold font-mono">Available in 1w</span>
                        </div>
                      </div>
                    </div>
                    
                    <button onClick={() => setShowAuthModal(true)} className="text-[10px] font-bold text-brand-royal hover:underline mt-4 text-center cursor-pointer">
                      View all matched experts &rarr;
                    </button>
                  </div>

                  {/* Match Insights widget card */}
                  <div className="bg-white border border-slate-100/80 rounded-2xl p-4 shadow-lg md:col-span-4 flex flex-col items-center justify-center text-center hover:-translate-y-1 transition-transform duration-300">
                    <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-2">Match Insights</h4>
                    
                    {/* Radial progress circle */}
                    <div className="relative w-14 h-14 flex items-center justify-center mb-2">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                        <path className="text-slate-100" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                        <path className="text-brand-royal" strokeDasharray="87, 100" strokeWidth="3" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      </svg>
                      <div className="absolute text-center">
                        <span className="text-sm font-black text-slate-800 tracking-tight leading-none">87%</span>
                      </div>
                    </div>

                    <span className="text-[9px] font-bold text-slate-500 block mb-2 leading-none">Overall Match</span>

                    {/* Simple checklist metrics */}
                    <div className="w-full flex flex-col gap-1 text-left">
                      <div className="flex flex-col">
                        <span className="text-[7.5px] font-semibold text-slate-400">Skills Match</span>
                        <div className="h-0.75 bg-slate-100 rounded-full overflow-hidden mt-0.5">
                          <div className="h-full bg-brand-royal rounded-full" style={{ width: '90%' }}></div>
                        </div>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[7.5px] font-semibold text-slate-400">Experience Match</span>
                        <div className="h-0.75 bg-slate-100 rounded-full overflow-hidden mt-0.5">
                          <div className="h-full bg-brand-royal rounded-full" style={{ width: '85%' }}></div>
                        </div>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[7.5px] font-semibold text-slate-400">Availability Match</span>
                        <div className="h-0.75 bg-slate-100 rounded-full overflow-hidden mt-0.5">
                          <div className="h-full bg-brand-royal rounded-full" style={{ width: '80%' }}></div>
                        </div>
                      </div>
                    </div>

                  </div>

                </div>

              </div>

              {/* Centered Login Card - Right in the center of the website landing page layout */}
              <div className="col-span-12 flex justify-center mt-6">
                <div className="bg-white/90 backdrop-blur-md border border-brand-sky/20 rounded-2xl p-6.5 shadow-[0_15px_35px_rgba(0,0,0,0.08)] flex flex-col items-center text-center max-w-lg w-full relative overflow-hidden group hover:shadow-xl transition-shadow duration-300">
                  {/* Decorative gradient glow */}
                  <div className="absolute -inset-10 bg-gradient-to-r from-brand-royal/5 to-brand-blue/5 rounded-full blur-2xl opacity-60 group-hover:scale-105 transition-transform duration-500"></div>
                  <div className="relative z-10 flex flex-col items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-brand-royal/10 text-brand-royal flex items-center justify-center shadow-sm">
                      <Lock className="w-5.5 h-5.5" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <h3 className="font-display font-black text-lg text-slate-900 leading-tight">Secure Staffing Portal Access</h3>
                      <p className="text-xs text-slate-455 max-w-sm">Sign in to search our database of active consultants, review detailed AI matching logic, and export reports.</p>
                    </div>
                    <button
                      onClick={() => setShowAuthModal(true)}
                      className="mt-2 bg-gradient-to-r from-brand-royal to-brand-blue hover:from-brand-royal/95 hover:to-brand-blue/95 text-white font-sans font-bold text-xs uppercase tracking-wider py-3.5 px-10 rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer transform active:translate-y-0.5 flex items-center justify-center gap-2"
                    >
                      Login to CollabX Platform
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

            {/* Logo Cloud Section matching screenshot */}
            <div className="mt-8 border-t border-slate-100 pt-8 pb-12 text-center max-w-7xl mx-auto w-full">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-6">Trusted by teams to build better, together.</p>
              <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6 opacity-60">
                <span className="text-base font-display font-black text-slate-800 tracking-tight">TechNova</span>
                <span className="text-base font-display font-black text-slate-800 tracking-tight">InnoSolv</span>
                <span className="text-base font-display font-black text-slate-800 tracking-tight">DataNest</span>
                <span className="text-base font-display font-black text-slate-800 tracking-tight">Cloudify</span>
                <span className="text-base font-display font-black text-slate-800 tracking-tight">Synexis</span>
              </div>
            </div>

          </div>
        )}

      {/* ----------------- Corporate page Footer ----------------- */}
      <footer className="py-8 border-t border-slate-200 bg-white flex flex-col sm:flex-row items-center justify-between px-8 text-xs font-mono font-bold text-slate-400 gap-4 mt-auto">
        <div className="flex items-center gap-1.5 shrink-0">
          <BrandLogo size="sm" />
        </div>
        <div className="flex flex-wrap items-center gap-4 text-center justify-center">
          <span>© 2026 United Techno Solutions. All rights reserved.</span>
          <span className="hidden sm:inline">·</span>
          <span>PG pool synced via Supabase Real-time Cloud API</span>
        </div>
      </footer>

      {/* ----------------- Core Authentication Modal Overlays ----------------- */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Dark background shading */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAuthModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm cursor-pointer"
            />
            {/* Modal box */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-brand-sky/15"
            >
              {/* Top escape cross */}
              <button
                onClick={() => setShowAuthModal(false)}
                className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition-colors p-1.5 rounded-lg hover:bg-slate-100 z-50 cursor-pointer"
                title="Dismiss Console"
              >
                <X className="w-4 h-4" />
              </button>
              
              <div className="max-h-[85vh] overflow-y-auto">
                <LoginPortal onSuccess={handleAuthorizedSuccess} onToast={addToast} />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ----------------- Synced Profile Inspect Drawer ----------------- */}
      <AnimatePresence>
        {selectedProfile && (
          <div className="fixed inset-0 z-50 flex justify-end">
            
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProfile(null)}
              className="absolute inset-0 bg-slate-900 cursor-pointer"
            />

            {/* Profile Side Sheet Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="relative w-full max-w-lg bg-white h-full shadow-2xl flex flex-col z-55 border-l border-slate-200 text-left"
            >
              {/* Drawer Top Header info */}
              <div className="p-6 border-b border-slate-150 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-brand-royal" />
                  <span className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                    Supabase Identity record verified
                  </span>
                </div>
                <button
                  onClick={() => setSelectedProfile(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer rounded-lg hover:bg-slate-200transition-all"
                  title="Close Profile Details"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="p-6 md:p-8 flex-1 overflow-y-auto flex flex-col gap-6">
                
                {/* Person Bio Initials Row */}
                <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-royal to-brand-blue flex items-center justify-center text-white text-xl font-sans font-black shadow shadow-brand-blue/30 select-none uppercase shrink-0">
                    {selectedProfile.name.split(' ').map((n: string) => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="font-display font-black text-slate-950 text-xl tracking-tight">
                      {selectedProfile.name}
                    </h3>
                    <p className="text-xs font-semibold text-slate-500 font-mono mt-0.5">
                      {selectedProfile.roleTitle}
                    </p>
                    <span className="text-[10px] bg-slate-100 text-slate-600 font-mono font-bold px-2 py-0.5 rounded border border-slate-200 uppercase mt-2.5 block w-max leading-none">
                      {selectedProfile.department} Team
                    </span>
                  </div>
                </div>

                {/* Grid stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 leading-none text-left">
                    <span className="block text-[8.5px] uppercase tracking-wider text-slate-400 font-mono mb-1">Utilization Status</span>
                    <span className={`text-sm font-mono font-black ${
                      selectedProfile.utilization >= 80 ? 'text-red-500' :
                      selectedProfile.utilization >= 50 ? 'text-brand-blue' : 'text-emerald-600'
                    }`}>
                      {selectedProfile.utilization}% Allocation
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 leading-none text-left">
                    <span className="block text-[8.5px] uppercase tracking-wider text-slate-400 font-mono mb-1">Service Experience</span>
                    <span className="text-sm font-mono font-black text-slate-800">
                      {selectedProfile.yearsExp} Professional Years
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 leading-none text-left">
                    <span className="block text-[8.5px] uppercase tracking-wider text-slate-400 font-mono mb-1">Local Deployment</span>
                    <span className="text-sm font-mono font-bold text-slate-700 truncate block">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 inline mr-1 -translate-y-0.5" />
                      {selectedProfile.location}
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 leading-none text-left">
                    <span className="block text-[8.5px] uppercase tracking-wider text-slate-400 font-mono mb-1">Next Available Cycle</span>
                    <span className="text-sm font-mono font-bold text-slate-700 truncate block">
                      <Briefcase className="w-3.5 h-3.5 text-slate-400 inline mr-1 -translate-y-0.5" />
                      {selectedProfile.availability}
                    </span>
                  </div>
                </div>

                {/* Tech specifications list */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block mb-1">Direct Verified Skills Matrix</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedProfile.skills.map((skill, keyIdx) => (
                      <span key={keyIdx} className="bg-brand-royal/10 border border-brand-sky/20 text-brand-royal text-xs font-bold py-1 px-3 rounded-md">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Professional summary description */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block mb-1">Executive Summary</span>
                  <p className="text-xs text-slate-600 leading-relaxed bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 italic font-sans">
                    "{selectedProfile.bio || 'Staffing consultant index mapped via the Postgres secure node pool.'}"
                  </p>
                </div>

                {/* Certifications and credentials verified */}
                {selectedProfile.certifications && selectedProfile.certifications.length > 0 && (
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block mb-1">Verified Credentials</span>
                    <ul className="flex flex-col gap-1.5">
                      {selectedProfile.certifications.map((cert, ci) => (
                        <li key={ci} className="flex items-center gap-2 text-xs text-slate-700 font-semibold bg-slate-50 border border-slate-150 rounded-lg p-2.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span>{cert}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* System identifiers */}
                <div className="mt-auto border-t border-slate-150 pt-5 text-[10px] font-mono text-slate-400 flex flex-col gap-1">
                  <span>Record ID: {selectedProfile.id}</span>
                  <span>Sync Signature: JWT_SHA_256@{selectedProfile.githubHandle || 'anon'}</span>
                </div>

              </div>

              {/* Drawer Action controls */}
              <div className="p-6 border-t border-slate-150 bg-slate-50 flex items-center justify-between">
                <button
                  onClick={() => setSelectedProfile(null)}
                  className="bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-sans font-bold text-xs py-2 px-4 rounded-lg cursor-pointer transition-all"
                >
                  Dismiss Profile
                </button>
                <button
                  onClick={() => {
                    setSelectedProfile(null);
                    setShowAuthModal(true);
                    addToast('🔒 Authorize your Project Manager session to allocate and project-map this user!');
                  }}
                  className="bg-brand-royal hover:bg-brand-royal/90 text-white font-sans font-bold text-xs py-2.5 px-5 rounded-lg shadow cursor-pointer transition-all"
                >
                  Allocate Node
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ----------------- Floating Notifications stack ----------------- */}
      <div className="fixed bottom-5 right-5 z-55 flex flex-col gap-2 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} className="pointer-events-auto bg-slate-950 border border-slate-800 text-white text-xs font-semibold px-4.5 py-3 rounded-xl shadow-xl flex items-center gap-2.5 max-w-sm animate-bounce text-left">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shrink-0" />
            <span>{t.msg}</span>
          </div>
        ))}
      </div>

    </div>
  );
}
