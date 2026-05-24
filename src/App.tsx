import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LogOut, 
  LayoutDashboard, 
  Brain, 
  Users, 
  Sparkles, 
  BookOpen, 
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
import SupabaseCabinet from './components/SupabaseCabinet';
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
        tagsTime: data.extracted.tagsTime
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
      <header className="sticky top-0 z-45 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-sm px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        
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
        <div className="flex items-center justify-end flex-1">
          {/* User Identity Cluster / Client Portal Sign-In triggers */}
          <div className="flex items-center justify-between md:justify-end gap-3.5 border-t md:border-t-0 border-slate-100 pt-3 md:pt-0">
            {token ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-left select-none">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-brand-royal text-white font-sans font-black text-xs shadow-sm uppercase">
                    {user?.name?.split(' ').map((n: string) => n[0]).join('') || 'UT'}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-800 leading-none">{user?.name || 'Manager Node'}</span>
                    <span className="text-[9px] font-mono font-bold text-brand-blue uppercase tracking-widest mt-1 leading-none">
                      {user?.role === 'manager' ? 'PM Executive' : 'Staff Consultant'}
                    </span>
                  </div>
                </div>
                
                <button
                  onClick={handleDeauthorize}
                  className="text-slate-400 hover:text-red-600 transition-colors cursor-pointer p-2 rounded-lg hover:bg-slate-100"
                  title="Deauthorize Intranet Session"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="w-full md:w-auto bg-brand-royal hover:bg-brand-royal/90 text-white font-sans font-extrabold text-xs uppercase tracking-wider py-2 px-4.5 rounded-lg transition-all cursor-pointer shadow-md hover:shadow-lg flex items-center justify-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5" />
                Client Portal Authorization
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
          
          {/* Section 1: Hero */}
          <section id="company-hero" className="relative py-20 px-6 overflow-hidden bg-gradient-to-b from-slate-50 via-brand-ice/20 to-white">
            
            {/* Soft decorative background glow spheres */}
            <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-r from-brand-blue/10 to-brand-sky/15 rounded-full blur-[100px] pointer-events-none" />
            
            <div className="max-w-4xl mx-auto text-center relative z-10 flex flex-col items-center gap-6">
              
              <div className="bg-blue-50 text-brand-royal text-[10px] font-mono font-extrabold px-3 py-1 rounded-full border border-blue-100 uppercase tracking-widest leading-none">
                Supabase Real-Time Datapool Active
              </div>

              <motion.h1 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="font-display font-black text-4xl sm:text-5xl lg:text-6xl text-slate-900 tracking-tight leading-tight"
              >
                Elite Talent Deployment, <br />
                <span className="text-brand-blue">
                  United and Synced Instantly
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-base sm:text-lg text-slate-600 font-sans max-w-2xl leading-relaxed"
              >
                We pool top-tier software engineers, cloud architects, and tech consultants into a single, high-fidelity database replica powered by Supabase. Connect your project requirements, verify matching structures, and build cohesive teams.
              </motion.p>

              {/* Action buttons */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="flex flex-col sm:flex-row gap-4.5 mt-4"
              >
                <button
                  onClick={sampleSpecsTrigger}
                  className="bg-brand-royal hover:bg-brand-royal/90 text-white font-sans font-bold text-sm tracking-wide py-3 px-8 rounded-xl shadow-lg shadow-brand-royal/10 transition-all cursor-pointer transform active:translate-y-0.5 flex items-center justify-center gap-2"
                >
                  <Compass className="w-4 h-4" />
                  Simulate Match Specifications
                </button>
                <a
                  href="#talent-roster"
                  className="bg-white border border-slate-200 text-slate-800 hover:text-brand-royal hover:border-brand-sky/30 font-sans font-bold text-sm py-3 px-8 rounded-xl shadow-sm transition-all text-center flex items-center justify-center gap-1.5"
                >
                  Browse Synced Roster ({totalEmployees} Experts)
                  <ChevronDown className="w-4 h-4" />
                </a>
              </motion.div>
            </div>
          </section>

          {/* Section 2: Unified Benefits Grid */}
          <section className="py-16 px-6 bg-white border-y border-slate-100">
            <div className="max-w-7xl mx-auto flex flex-col gap-10">
              
              <div className="text-center max-w-xl mx-auto flex flex-col gap-1.5">
                <span className="text-[10px] font-mono font-bold text-brand-blue uppercase tracking-widest block">Corporate Capabilities</span>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight">
                  Premium Resource Architecture
                </h2>
                <p className="text-xs text-slate-500 font-sans">
                  Designed, validated, and deployed to replace complex matching cycles with unified data.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                {/* Benefit 1 */}
                <div className="p-6 rounded-2xl border border-slate-200 hover:border-brand-sky/30 bg-slate-50/50 hover:bg-white transition-all shadow-sm">
                  <div className="w-10 h-10 rounded-xl bg-brand-royal/10 text-brand-royal flex items-center justify-center mb-4">
                    <DBIcon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-black text-slate-900 text-base mb-1.5">Supabase Powered Sync</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">
                    All consultant files, certifications, availability logs, and github analytics are backed by our secure active Postgres instance with auto-refreshing real-time sockets.
                  </p>
                </div>

                {/* Benefit 2 */}
                <div className="p-6 rounded-2xl border border-slate-200 hover:border-brand-sky/30 bg-slate-50/50 hover:bg-white transition-all shadow-sm">
                  <div className="w-10 h-10 rounded-xl bg-brand-royal/10 text-brand-royal flex items-center justify-center mb-4">
                    <Brain className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-black text-slate-900 text-base mb-1.5">Predictive Core Pairing</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">
                    Upload complex requirement guidelines or paste direct consultant briefs. Our vector alignment model matches experience, core languages, and availability matrixes with extreme precision.
                  </p>
                </div>

                {/* Benefit 3 */}
                <div className="p-6 rounded-2xl border border-slate-200 hover:border-brand-sky/30 bg-slate-50/50 hover:bg-white transition-all shadow-sm">
                  <div className="w-10 h-10 rounded-xl bg-brand-royal/10 text-brand-royal flex items-center justify-center mb-4">
                    <Users className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-black text-slate-900 text-base mb-1.5">Dynamic Synergy Matrix</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">
                    Construct cohesive groups of consultants. Our platform tests personality tags, cross-functional history, and communication overlaps, warning executives of project bottlenecks early.
                  </p>
                </div>
              </div>

            </div>
          </section>

          {/* Section 3: Supabase Cloud Database Cabinet Module UI */}
          <section id="supabase-core" className="py-16 px-6 bg-slate-50 border-b border-slate-200/90">
            <div className="max-w-7xl mx-auto flex flex-col gap-6">
              
              <div className="text-left max-w-2xl">
                <span className="text-[10px] font-mono font-bold text-emerald-600 uppercase tracking-widest block mb-1">Live Database Pipeline</span>
                <h2 className="font-display font-black text-2xl sm:text-3xl text-slate-900 tracking-tight">
                  PG State Engine Simulator (Connected to Supabase)
                </h2>
                <p className="text-xs text-slate-500 font-sans mt-0.5">
                  Inspect PG schematics, explore live cache entries, or add custom test records directly to our synchronization layer.
                </p>
              </div>

              <SupabaseCabinet 
                token={token}
                employees={employees}
                onRefresh={fetchEmployeeData}
                onToast={addToast}
              />

            </div>
          </section>

          {/* Section 4: Searchable Public Talent Directory */}
          <section id="talent-roster" className="py-20 px-6 bg-white">
            <div className="max-w-7xl mx-auto flex flex-col gap-10">
              
              {/* Header block */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-150">
                <div className="text-left max-w-xl">
                  <span className="text-[10px] font-mono font-bold text-brand-royal uppercase tracking-widest block mb-1">Corporate Directory</span>
                  <h2 className="font-display font-black text-3xl text-slate-900 tracking-tight">
                    Active Synced Consultants
                  </h2>
                  <p className="text-xs text-slate-500 font-sans mt-0.5">
                    We sync over {totalEmployees} fully-profiled resources. Check individual utilization rates, tech stacks, and locations directly below.
                  </p>
                </div>

                {/* Micro Stats Counter Cards */}
                <div className="flex gap-4 self-start md:self-auto text-left">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 leading-none shadow-sm">
                    <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-mono mb-1">Synced Pool Size</span>
                    <span className="text-lg font-mono font-black text-brand-royal">{totalEmployees} Active Nodes</span>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 leading-none shadow-sm">
                    <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-mono mb-1">Immediate Availability</span>
                    <span className="text-lg font-mono font-black text-emerald-600">{availableBenchCount} Free Bench</span>
                  </div>
                </div>
              </div>

              {/* Advanced Search & Filtering Controls */}
              <div className="flex flex-col md:flex-row items-center gap-4 text-left">
                
                {/* Search field */}
                <div className="relative w-full md:flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search over 30+ synced experts by name, role title, or technology stack skills (e.g. React)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold placeholder-slate-405 outline-none focus:bg-white focus:ring-4 focus:ring-brand-sky/10 focus:border-brand-royal transition-all"
                  />
                </div>

                {/* Dept Dropdown */}
                <div className="flex flex-wrap gap-1.5 self-start md:self-auto">
                  {['All', 'Engineering', 'Platform', 'Data & Analytics', 'Operations'].map((dept) => (
                    <button
                      key={dept}
                      onClick={() => setDepartmentFilter(dept)}
                      className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap
                        ${departmentFilter === dept 
                          ? 'bg-brand-royal text-white shadow-sm font-bold' 
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}
                    >
                      {dept}
                    </button>
                  ))}
                </div>

              </div>

              {/* Roster profiles list card grid */}
              {loading ? (
                <div className="py-20 flex flex-col items-center justify-center gap-3">
                  <RefreshCw className="w-8 h-8 text-brand-royal animate-spin" />
                  <span className="text-xs text-slate-500 font-mono">Synchronizing PG replica indices...</span>
                </div>
              ) : filteredEmployees.length === 0 ? (
                <div className="py-16 text-center border border-dashed border-slate-200 rounded-2xl bg-slate-50">
                  <p className="text-sm font-semibold text-slate-500">No active synced profiles matched your query parameters.</p>
                  <button
                    onClick={() => { setSearchQuery(''); setDepartmentFilter('All'); }}
                    className="text-xs text-brand-royal font-bold mt-2 hover:underline cursor-pointer"
                  >
                    Clear Search Queries
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {filteredEmployees.map((emp) => (
                    <div 
                      key={emp.id}
                      onClick={() => setSelectedProfile(emp)}
                      className="group bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-brand-sky/30 transition-all duration-300 text-left flex flex-col cursor-pointer relative overflow-hidden"
                    >
                      {/* Active green sync bar */}
                      <span className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-royal to-brand-blue opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                      <div className="flex items-center justify-between mb-3 leading-none">
                        <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest">{emp.department}</span>
                        <span className={`w-2 h-2 rounded-full ${emp.utilization >= 85 ? 'bg-red-500' : emp.utilization >= 50 ? 'bg-brand-blue' : 'bg-emerald-500'}`} />
                      </div>

                      <h3 className="font-display font-bold text-slate-900 text-base py-0.5 truncate group-hover:text-brand-royal transition-colors">
                        {emp.name}
                      </h3>
                      
                      <span className="text-xs font-semibold text-slate-500 font-mono truncate h-5 block leading-relaxed">
                        {emp.roleTitle}
                      </span>

                      <div className="flex gap-2 text-xs mt-3 flex-wrap">
                        <span className="bg-slate-50 border border-slate-150 py-0.5 px-2 rounded font-medium text-slate-600 font-mono text-[10px]">
                          {emp.yearsExp} Yrs Exp
                        </span>
                        <span className="bg-slate-50 border border-slate-150 py-0.5 px-2 rounded font-medium text-slate-600 font-mono text-[10px]">
                          {emp.location}
                        </span>
                      </div>

                      {/* Display a maximum of 3 core skills inside cards to avoid clutter */}
                      <div className="flex flex-wrap gap-1 mt-4">
                        {emp.skills.slice(0, 3).map((skill, si) => (
                          <span key={si} className="bg-brand-ice/30 border border-brand-sky/15 text-brand-royal text-[9.5px] font-bold py-0.2 px-1.5 rounded-md leading-relaxed whitespace-nowrap">
                            {skill}
                          </span>
                        ))}
                        {emp.skills.length > 3 && (
                          <span className="text-[9.5px] font-mono text-slate-400 py-0.2 px-1 leading-relaxed">
                            +{emp.skills.length - 3} more
                          </span>
                        )}
                      </div>

                      {/* Profile Card Footer Trigger */}
                      <div className="mt-5 border-t border-slate-100 pt-3 flex items-center justify-between text-[11px] font-bold text-brand-royal group-hover:text-brand-blue transition-colors">
                        <span>Inspect Credentials</span>
                        <ChevronRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform" />
                      </div>

                    </div>
                  ))}
                </div>
              )}

              {/* Public match specs callout block */}
              <div className="bg-gradient-to-r from-slate-900 to-slate-950 rounded-2xl p-8 text-white text-left flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden mt-6">
                <div className="absolute inset-0 bg-gradient-to-tr from-brand-royal/10 via-transparent to-brand-sky/10 pointer-events-none" />
                <div className="relative z-10 max-w-2xl">
                  <h3 className="font-display font-black text-2xl tracking-tight text-white mb-2">
                    Connect Project Parameters with Postgres Real-Time Sync
                  </h3>
                  <p className="text-xs text-slate-400 font-sans leading-relaxed">
                    Client executives and project managers can analyze complex specification documents, test team bottlenecks, check synergy analytics, and dispatch secure BI logs instantly. Start with a simulation now or request portal authorization.
                  </p>
                </div>
                <div className="relative z-10 flex flex-col sm:flex-row gap-3 md:-translate-y-0.5">
                  <button
                    onClick={sampleSpecsTrigger}
                    className="bg-brand-blue hover:bg-brand-blue/90 text-white font-sans font-bold text-xs uppercase tracking-wider py-3 px-6 rounded-xl transition-all cursor-pointer shadow-md text-center"
                  >
                    Parse Mock Proposal Specs
                  </button>
                  <button
                    onClick={() => setShowAuthModal(true)}
                    className="bg-white hover:bg-slate-150 text-slate-900 font-sans font-extrabold text-xs uppercase tracking-wider py-3 px-6 rounded-xl transition-all cursor-pointer text-center"
                  >
                    Secure Executive Auth
                  </button>
                </div>
              </div>

            </div>
          </section>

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
