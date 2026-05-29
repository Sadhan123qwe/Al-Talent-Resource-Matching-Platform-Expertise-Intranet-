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
  X,
  Zap,
  Cpu,
  Network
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
import NetworkCanvas from './components/NetworkCanvas';
import { Employee, MatchResult } from './types';
import { useChat } from './lib/ChatContext';

// ─── Aurora Styles ────────────────────────────────────────────────────────────
const AURORA = {
  violet: '#7c3aed',
  green:  '#10b981',
  teal:   '#14b8a6',
  pulse:  '#06ffa5',
  aurora: '#a78bfa',
  dark:   '#060b18',
  card:   'rgba(13, 20, 40, 0.85)',
};

const glassCard: React.CSSProperties = {
  background: 'rgba(13, 20, 40, 0.8)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(124, 58, 237, 0.18)',
  boxShadow: '0 4px 24px rgba(0,0,0,0.4), 0 0 0 1px rgba(124,58,237,0.06)',
};

const glassHeader: React.CSSProperties = {
  background: 'rgba(8, 14, 30, 0.92)',
  backdropFilter: 'blur(24px)',
  borderBottom: '1px solid rgba(124, 58, 237, 0.2)',
  boxShadow: '0 1px 30px rgba(0,0,0,0.5)',
};

// ─── Main App ────────────────────────────────────────────────────────────────
export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('uth_token'));
  const [user, setUser] = useState<any | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<string>('importer');
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [selectedProfile, setSelectedProfile] = useState<Employee | null>(null);

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [candidates, setCandidates] = useState<MatchResult[]>([]);

  const [projectSpecs, setProjectSpecs] = useState<{
    title: string;
    description: string;
    skills: string[];
    tagsTech: string[];
    tagsExp: string[];
    tagsTime: string[];
    rawInput?: string;
  } | null>(null);

  const {
    chatMessages, chatLoading, setChatLoading,
    chatInputText, setChatInputText,
    analyzing, setAnalyzing, addChatMessage
  } = useChat();

  // ─── Chat Handler ────────────────────────────────────────────────────────
  const handleChatSend = async () => {
    if (!chatInputText.trim()) return;
    const userText = chatInputText;
    setChatInputText('');

    const conversationHistory = [...chatMessages, { role: 'user' as const, text: userText }];
    addChatMessage('user', userText);

    if (userText.length > 50 && (
      userText.toLowerCase().includes('job') ||
      userText.toLowerCase().includes('requirement') ||
      userText.toLowerCase().includes('dear') ||
      userText.toLowerCase().includes('looking for')
    )) {
      addChatMessage('system', "🧠 NeuralHire detected project specs. Click 'Analyze' to run neural matching.");
    }

    setChatLoading(true);
    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          message: userText,
          history: conversationHistory,
          context: projectSpecs
            ? `Extracted spec tags: ${JSON.stringify(projectSpecs)}`
            : 'Platform is NeuralHire AI talent matching engine.'
        })
      });
      const chatText = await res.text();
      let data: any;
      try { data = JSON.parse(chatText); } catch { throw new Error('Server returned invalid response'); }
      if (res.ok) addChatMessage('assistant', data.response);
      else throw new Error(data?.error || 'Server error');
    } catch (err: any) {
      addChatMessage('system', `⚡ Neural link issue: ${err.message || 'AI offline'}`);
    } finally {
      setChatLoading(false);
    }
  };

  const [isAttachmentModalOpen, setIsAttachmentModalOpen] = useState(false);

  // ─── Requirements Analysis ────────────────────────────────────────────────
  const triggerRequirementsAnalysis = async () => {
    if (!chatInputText.trim()) { addToast('Paste a requirement brief to analyze'); return; }
    const currentInput = chatInputText;
    setAnalyzing(true);

    const conversationHistory = [...chatMessages, { role: 'user' as const, text: currentInput }];
    addChatMessage('user', currentInput);

    try {
      const res = await fetch('/api/match/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          content: currentInput,
          history: conversationHistory,
          isEmail: currentInput.length > 30 && currentInput.includes('@')
        })
      });

      const text = await res.text();
      let data: any;
      try { data = JSON.parse(text); } catch { throw new Error('Server returned invalid response: ' + text.substring(0, 200)); }
      if (!res.ok) throw new Error(data?.error || 'Neural parse failed');

      addChatMessage('assistant',
        `⚡ **Neural Extraction Complete** — "${data.extracted.extractedTitle}"\n\n` +
        `- **Objective**: ${data.extracted.summary}\n` +
        `- **Skills**: ${data.extracted.tagsTech.join(', ')}\n` +
        `- **Timeline**: ${data.extracted.tagsTime.join(', ')}`
      );
      addToast('✓ Neural analysis complete — talent matching ready!');

      const conversationText = conversationHistory
        .filter(h => h.role !== 'system')
        .map(h => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.text}`)
        .join('\n\n');

      setProjectSpecs({
        title: data.extracted.extractedTitle,
        description: data.extracted.summary,
        skills: data.extracted.tagsTech,
        tagsTech: data.extracted.tagsTech,
        tagsExp: data.extracted.tagsExp,
        tagsTime: data.extracted.tagsTime,
        rawInput: conversationText
      });

      if (activeTab === 'importer') setActiveTab('match');
    } catch (e: any) {
      addToast(`⚠ Neural parse error: ${e.message}`);
      addChatMessage('system', `Analysis failed: ${e.message}`);
    } finally {
      setAnalyzing(false);
      setChatInputText('');
    }
  };

  // ─── Toast Notifications ──────────────────────────────────────────────────
  const [toasts, setToasts] = useState<Array<{ id: string; msg: string }>>([]);
  const addToast = (msg: string) => {
    const id = `${Date.now()}-${Math.floor(Math.random() * 1000000)}`;
    setToasts(prev => [...prev, { id, msg }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4500);
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('uth_user');
    if (storedUser) {
      try { setUser(JSON.parse(storedUser)); } catch (e) { console.error(e); }
    }
  }, []);

  const fetchEmployeeData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/employees');
      const data = await res.json();
      if (res.ok) setEmployees(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchEmployeeData(); }, []);

  const handleAuthorizedSuccess = (receivedToken: string, receivedUser: any) => {
    localStorage.setItem('uth_token', receivedToken);
    localStorage.setItem('uth_user', JSON.stringify(receivedUser));
    setToken(receivedToken);
    setUser(receivedUser);
    setShowAuthModal(false);
    addToast('⚡ Neural session established.');
    fetchEmployeeData();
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

  const totalEmployees = employees.length || 32;
  const availableBenchCount = employees.filter(e => e.utilization < 70).length || 8;
  const monthlyBenchEstimateCost = employees.filter(e => e.utilization < 70).reduce((sum, e) => sum + ((100 - e.utilization) / 100) * 12500, 0) || 75000;

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch =
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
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
      addToast('⚡ Neural specs loaded. Entering Match Engine.');
    } else {
      setShowAuthModal(true);
      addToast('🔒 Neural access requires authentication.');
    }
  };

  // ─── TAB CONFIG ──────────────────────────────────────────────────────────
  const workspaceTabs = [
    { id: 'match',     icon: Brain,     label: 'AI Match',       color: AURORA.violet },
    { id: 'chemistry', icon: Users,     label: 'Team Fit',        color: AURORA.teal },
    { id: 'spotlight', icon: Sparkles,  label: 'Spotlight',       color: AURORA.aurora },
    { id: 'report',    icon: BarChart3, label: 'BI Report',       color: AURORA.green },
  ];

  // ─── Landing Page Stats ───────────────────────────────────────────────────
  const heroStats = [
    { label: 'AI Models', value: '4+', icon: Cpu },
    { label: 'Match Accuracy', value: '97%', icon: Zap },
    { label: 'Time Saved', value: '85%', icon: Activity },
  ];

  return (
    <div className="min-h-screen flex flex-col font-sans" style={{ background: AURORA.dark, color: '#e2e8f0' }}>

      {/* ──────── STICKY HEADER ──────── */}
      <header className="sticky top-0 z-45 px-5 py-3 flex items-center justify-between" style={glassHeader}>

        {/* Logo */}
        <BrandLogo size="md" />

        {/* Right Controls */}
        <div className="flex items-center gap-4">
          {/* Refresh */}
          <button
            onClick={fetchEmployeeData}
            title="Sync talent database"
            className="p-2 rounded-xl transition-all cursor-pointer"
            style={{ color: '#a78bfa', background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.15)' }}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {/* Notification Bell */}
          <button onClick={() => setShowAuthModal(true)} className="relative p-2 rounded-xl transition-all cursor-pointer"
            style={{ color: '#10b981', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
            </svg>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
              style={{ background: '#10b981', boxShadow: '0 0 6px #10b981' }} />
          </button>

          {/* User / Login */}
          {token ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5 pl-3 border-l border-slate-800">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-black uppercase"
                  style={{ background: 'linear-gradient(135deg, #7c3aed, #10b981)', boxShadow: '0 0 12px rgba(124,58,237,0.4)' }}>
                  {user?.name?.split(' ').map((n: string) => n[0]).join('') || 'NH'}
                </div>
                <div>
                  <p className="text-xs font-bold text-white leading-none">{user?.name || 'Neural User'}</p>
                  <p className="text-[9px] font-mono font-bold mt-0.5 leading-none"
                    style={{ color: '#10b981' }}>
                    {user?.role === 'manager' ? 'PM NEURAL' : 'TALENT NODE'}
                  </p>
                </div>
              </div>
              <button onClick={handleDeauthorize}
                className="p-2 rounded-xl transition-all cursor-pointer"
                style={{ color: '#f87171', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)' }}>
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <motion.button
              onClick={() => setShowAuthModal(true)}
              className="px-5 py-2.5 text-xs font-bold text-white rounded-xl cursor-pointer"
              style={{
                background: 'linear-gradient(135deg, #7c3aed, #10b981)',
                boxShadow: '0 0 20px rgba(124,58,237,0.35)'
              }}
              whileHover={{ scale: 1.04, boxShadow: '0 0 30px rgba(16,185,129,0.4)' }}
              whileTap={{ scale: 0.97 }}
            >
              <span className="flex items-center gap-2">
                <Zap className="w-3.5 h-3.5" />
                Launch NeuralHire
              </span>
            </motion.button>
          )}
        </div>
      </header>

      {/* ──────── MAIN CONTENT ──────── */}
      {token ? (

        /* ════ AUTHENTICATED WORKSPACE ════ */
        <main className="flex-1 p-4 md:p-5 w-full mx-auto flex flex-col relative">

          <AttachmentModal
            isOpen={isAttachmentModalOpen}
            onClose={() => setIsAttachmentModalOpen(false)}
            onToast={addToast}
            onConfirm={(content, filename) => {
              setChatInputText(prev => prev + (prev ? '\n\n' : '') + content);
              if (filename) addToast(`✓ Document attached: ${filename}`);
              else addToast('✓ Content attached successfully');
            }}
          />

          {!projectSpecs ? (
            /* Initial Chat Interface */
            <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full mt-6 flex-1">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-2">
                {/* Animated Neural Header */}
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4"
                  style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.25)' }}>
                  <motion.div className="w-2 h-2 rounded-full"
                    style={{ background: '#10b981', boxShadow: '0 0 8px #10b981' }}
                    animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.5, repeat: Infinity }} />
                  <span className="text-xs font-mono font-bold" style={{ color: '#10b981' }}>
                    NEURAL SYSTEMS ONLINE · Gemini AI v2.5 Flash
                  </span>
                </div>
                <h2 className="text-3xl font-black tracking-tight mb-2"
                  style={{
                    background: 'linear-gradient(135deg, #a78bfa 0%, #10b981 60%, #06ffa5 100%)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text'
                  }}>
                  Neural Intelligence Interface
                </h2>
                <p className="text-slate-400 text-sm">
                  Paste a job description, project spec, or recruitment brief to activate AI talent matching.
                </p>
              </motion.div>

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
            /* Split Workspace */
            <div className="flex flex-col lg:flex-row gap-5 h-auto lg:h-[85vh] w-full">

              {/* LEFT: Tab Workspace */}
              <div className="flex-1 flex flex-col rounded-2xl overflow-hidden min-w-[60%]" style={glassCard}>

                {/* Tab bar */}
                <div className="flex items-center gap-1 p-2 border-b border-slate-800/80"
                  style={{ background: 'rgba(8, 14, 30, 0.6)' }}>
                  {workspaceTabs.map(tab => (
                    <button key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className="px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 relative cursor-pointer"
                      style={{
                        color: activeTab === tab.id ? 'white' : '#64748b',
                        background: activeTab === tab.id
                          ? `linear-gradient(135deg, ${tab.color}30, ${tab.color}15)`
                          : 'transparent',
                        border: activeTab === tab.id ? `1px solid ${tab.color}40` : '1px solid transparent',
                        boxShadow: activeTab === tab.id ? `0 0 15px ${tab.color}20` : 'none'
                      }}
                    >
                      <tab.icon className="w-3.5 h-3.5" style={{ color: activeTab === tab.id ? tab.color : undefined }} />
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto">
                  <div className={`h-full ${activeTab === 'match' ? 'block' : 'hidden'}`}>
                    <MatchEngine token={token} projectSpecs={projectSpecs} onNavigate={setActiveTab} onToast={addToast}
                      metrics={{ totalEmployees, availableBenchCount, monthlyBenchEstimateCost }} candidates={candidates} setCandidates={setCandidates} />
                  </div>
                  <div className={`h-full ${activeTab === 'chemistry' ? 'block' : 'hidden'}`}>
                    <TeamChemistry token={token} onToast={addToast} employees={employees} projectSpecs={projectSpecs} candidates={candidates} />
                  </div>
                  <div className={`h-full ${activeTab === 'spotlight' ? 'block' : 'hidden'}`}>
                    <TalentSpotlight token={token} onToast={addToast} onNavigate={setActiveTab} projectSpecs={projectSpecs} candidates={candidates} />
                  </div>
                  <div className={`h-full ${activeTab === 'report' ? 'block' : 'hidden'}`}>
                    <BIReport onToast={addToast} candidates={candidates} />
                  </div>
                </div>
              </div>

              {/* RIGHT: Control Panel + Chat */}
              <div className="w-full lg:w-[35%] xl:w-[30%] flex flex-col gap-4 h-full">

                {/* Project Specs Card */}
                <div className="rounded-2xl p-4 flex flex-col gap-4" style={glassCard}>
                  <div>
                    <h3 className="text-[10px] font-mono font-bold uppercase tracking-widest mb-2"
                      style={{ color: '#10b981' }}>Neural Extracted Skills</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {projectSpecs.skills.map((s, i) => (
                        <span key={i} className="text-xs px-2.5 py-1 rounded-lg font-bold"
                          style={{
                            background: 'rgba(124,58,237,0.12)',
                            border: '1px solid rgba(124,58,237,0.3)',
                            color: '#a78bfa'
                          }}>{s}</span>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-800/80" />

                  <div>
                    <h3 className="text-[10px] font-mono font-bold uppercase tracking-widest mb-2"
                      style={{ color: '#10b981' }}>Shortlisted ({candidates.length})</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {candidates.length > 0
                        ? candidates.slice(0, 5).map(c => (
                          <div key={c.employeeId}
                            className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black text-white cursor-default"
                            style={{ background: 'linear-gradient(135deg, #7c3aed, #10b981)', boxShadow: '0 0 8px rgba(124,58,237,0.4)' }}
                            title={c.name}>
                            {c.name.split(' ').map(n => n[0]).join('')}
                          </div>
                        ))
                        : <span className="text-xs text-slate-500 italic">Run match engine first</span>
                      }
                    </div>
                  </div>

                  <div className="border-t border-slate-800/80" />

                  {/* Navigation */}
                  <div className="flex flex-col gap-2">
                    {workspaceTabs.map((tab, i) => (
                      <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                        className="w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-all text-left flex items-center gap-2 cursor-pointer"
                        style={{
                          background: activeTab === tab.id ? `${tab.color}20` : 'rgba(255,255,255,0.03)',
                          border: `1px solid ${activeTab === tab.id ? tab.color + '40' : 'rgba(255,255,255,0.05)'}`,
                          color: activeTab === tab.id ? tab.color : '#64748b',
                        }}>
                        <tab.icon className="w-3.5 h-3.5" />
                        {i + 1}. {tab.label.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Chat pinned */}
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

        /* ════ LANDING PAGE ════ */
        <div className="flex-1 flex flex-col">

          {/* ── Hero Section ── */}
          <section id="hero" className="relative py-16 lg:py-24 px-6 overflow-hidden">
            
            {/* Neural canvas background */}
            <div className="absolute inset-0">
              <NetworkCanvas id="hero-particles" opacity={0.4} connectionDistance={120} />
            </div>

            {/* Aurora glow orbs */}
            <div className="absolute top-0 left-1/3 w-[700px] h-[500px] pointer-events-none"
              style={{ background: 'radial-gradient(ellipse, rgba(124,58,237,0.15) 0%, transparent 65%)' }} />
            <div className="absolute bottom-0 right-1/4 w-[500px] h-[400px] pointer-events-none"
              style={{ background: 'radial-gradient(ellipse, rgba(16,185,129,0.12) 0%, transparent 65%)' }} />

            {/* Neural grid overlay */}
            <div className="absolute inset-0 neural-grid opacity-50 pointer-events-none" />

            <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

              {/* Left: Hero Text */}
              <div className="lg:col-span-7 flex flex-col items-start text-left gap-7">

                {/* Badge */}
                <motion.div
                  initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 px-4 py-2 rounded-full"
                  style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)' }}
                >
                  <motion.div className="w-2 h-2 rounded-full"
                    style={{ background: '#10b981', boxShadow: '0 0 8px #10b981' }}
                    animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1.5, repeat: Infinity }} />
                  <span className="text-xs font-mono font-bold" style={{ color: '#10b981' }}>
                    NEURALHIRE v2.0 · Powered by Gemini AI
                  </span>
                </motion.div>

                {/* Main Heading */}
                <motion.h1
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.1 }}
                  className="font-display font-black text-5xl sm:text-6xl lg:text-[64px] tracking-tight leading-[1.05]"
                >
                  <span className="text-white">Find Talent</span>
                  <br />
                  <span style={{
                    background: 'linear-gradient(135deg, #7c3aed 0%, #a78bfa 40%, #10b981 80%, #06ffa5 100%)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text'
                  }}>
                    With Neural Precision
                  </span>
                </motion.h1>

                {/* Divider */}
                <div className="h-1 w-24 rounded-full" style={{ background: 'linear-gradient(90deg, #7c3aed, #10b981)' }} />

                {/* Subtitle */}
                <motion.p
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.2 }}
                  className="text-slate-400 text-lg max-w-lg leading-relaxed"
                >
                  NeuralHire uses <span style={{ color: '#a78bfa' }}>Google Gemini AI</span> to analyze project specs and
                  instantly surface the best-matched talent — ranked, scored, and explained.
                </motion.p>

                {/* Feature Pills */}
                <div className="flex flex-col gap-3 mt-1">
                  {[
                    { icon: Brain,    color: '#7c3aed', title: 'Neural Matching',       desc: 'Semantic AI ranking with Gemini 2.5 Flash' },
                    { icon: Network,  color: '#10b981', title: 'Team Chemistry AI',      desc: 'Predict team synergy before committing' },
                    { icon: Sparkles, color: '#a78bfa', title: 'Talent Spotlight',       desc: 'Proactive alerts for hidden talent gems' },
                  ].map(f => (
                    <div key={f.title} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                        style={{ background: `${f.color}20`, border: `1px solid ${f.color}40` }}>
                        <f.icon className="w-4 h-4" style={{ color: f.color }} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white leading-none">{f.title}</p>
                        <p className="text-[11px] text-slate-500 mt-1">{f.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.35 }}
                  className="flex flex-wrap gap-3 mt-2"
                >
                  <motion.button
                    onClick={() => setShowAuthModal(true)}
                    className="px-8 py-4 font-bold text-sm text-white rounded-xl cursor-pointer relative overflow-hidden"
                    style={{
                      background: 'linear-gradient(135deg, #7c3aed, #10b981)',
                      boxShadow: '0 0 30px rgba(124,58,237,0.4), 0 4px 20px rgba(0,0,0,0.3)'
                    }}
                    whileHover={{ scale: 1.04, boxShadow: '0 0 45px rgba(16,185,129,0.5)' }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <span className="flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      Launch NeuralHire
                    </span>
                  </motion.button>

                  <motion.button
                    onClick={sampleSpecsTrigger}
                    className="px-8 py-4 font-bold text-sm rounded-xl cursor-pointer"
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      color: '#e2e8f0'
                    }}
                    whileHover={{ background: 'rgba(255,255,255,0.08)', scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <span className="flex items-center gap-2">
                      <Brain className="w-4 h-4" style={{ color: '#a78bfa' }} />
                      Try Demo Mode
                    </span>
                  </motion.button>
                </motion.div>

                {/* Stats row */}
                <div className="flex gap-6 mt-3">
                  {heroStats.map((s, i) => (
                    <motion.div key={s.label}
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + i * 0.1 }}
                      className="flex flex-col"
                    >
                      <span className="text-2xl font-display font-black"
                        style={{
                          background: 'linear-gradient(135deg, #a78bfa, #10b981)',
                          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text'
                        }}>
                        {s.value}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">{s.label}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Right: Preview Widgets */}
              <div className="lg:col-span-5 flex flex-col gap-5 relative z-10">

                {/* Search Widget */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="rounded-2xl p-5"
                  style={{
                    ...glassCard,
                    boxShadow: '0 0 30px rgba(124,58,237,0.15), 0 20px 40px rgba(0,0,0,0.4)'
                  }}
                >
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Neural Talent Search</p>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input type="text" readOnly value="React + AWS + ML Engineer · 5yr+"
                        className="w-full bg-slate-900/60 border border-slate-700/60 rounded-xl pl-9 pr-3 py-2.5 text-xs font-semibold text-slate-300 focus:outline-none" />
                    </div>
                    <button onClick={() => setShowAuthModal(true)}
                      className="px-4 py-2.5 text-xs font-bold text-white rounded-xl cursor-pointer"
                      style={{ background: 'linear-gradient(135deg, #7c3aed, #10b981)', boxShadow: '0 0 15px rgba(124,58,237,0.3)' }}>
                      <Zap className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>

                {/* Top Matches + Insights */}
                <div className="grid grid-cols-12 gap-4">

                  {/* Top Matches */}
                  <motion.div
                    initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="col-span-8 rounded-2xl p-5"
                    style={{ ...glassCard }}
                  >
                    <p className="text-[10px] font-bold uppercase tracking-widest mb-4"
                      style={{ color: '#10b981' }}>Top Neural Matches</p>
                    <div className="flex flex-col gap-3">
                      {[
                        { init: 'AM', name: 'Arjun Mehta',  role: 'Sr. Data Analyst',  score: '97%',  avail: 'Available now',   scoreColor: '#10b981' },
                        { init: 'SI', name: 'Sneha Iyer',   role: 'ML Engineer',        score: '91%',  avail: 'In 2 weeks',      scoreColor: '#10b981' },
                        { init: 'RS', name: 'Rohit Sharma', role: 'Data Engineer',      score: '84%',  avail: 'In 1 week',       scoreColor: '#a78bfa' },
                      ].map(m => (
                        <div key={m.name} className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-black"
                              style={{ background: 'linear-gradient(135deg, #7c3aed, #10b981)', boxShadow: '0 0 8px rgba(124,58,237,0.3)' }}>
                              {m.init}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-white leading-none">{m.name}</p>
                              <p className="text-[9px] text-slate-500 mt-0.5">{m.role}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-black" style={{ color: m.scoreColor }}>{m.score}</p>
                            <p className="text-[8px] text-slate-500 mt-0.5">{m.avail}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button onClick={() => setShowAuthModal(true)}
                      className="text-[10px] font-bold mt-4 cursor-pointer hover:underline"
                      style={{ color: '#7c3aed' }}>
                      View all matches →
                    </button>
                  </motion.div>

                  {/* Match Insight */}
                  <motion.div
                    initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="col-span-4 rounded-2xl p-4 flex flex-col items-center justify-center"
                    style={{ ...glassCard }}
                  >
                    <p className="text-[9px] font-bold uppercase tracking-wider mb-3"
                      style={{ color: '#a78bfa' }}>Neural Score</p>

                    {/* Radial progress */}
                    <div className="relative w-16 h-16 mb-2">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                        <path stroke="rgba(124,58,237,0.15)" strokeWidth="3" fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                        <path strokeDasharray="91, 100" strokeWidth="3" strokeLinecap="round" fill="none"
                          stroke="url(#scoreGrad)" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831">
                          <defs>
                            <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#7c3aed" />
                              <stop offset="100%" stopColor="#10b981" />
                            </linearGradient>
                          </defs>
                        </path>
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-base font-black text-white">91%</span>
                      </div>
                    </div>

                    <p className="text-[9px] font-bold text-slate-500 mb-2">Overall Match</p>

                    {['Skills', 'Experience', 'Availability'].map((label, i) => (
                      <div key={label} className="w-full mb-1">
                        <p className="text-[7px] text-slate-500 mb-0.5">{label}</p>
                        <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                          <div className="h-full rounded-full"
                            style={{
                              width: `${[90, 85, 80][i]}%`,
                              background: 'linear-gradient(90deg, #7c3aed, #10b981)'
                            }} />
                        </div>
                      </div>
                    ))}
                  </motion.div>
                </div>

                {/* Floating AI Activity Badge */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="rounded-2xl p-4 flex items-center gap-4"
                  style={{
                    background: 'linear-gradient(135deg, rgba(16,185,129,0.08), rgba(124,58,237,0.08))',
                    border: '1px solid rgba(16,185,129,0.2)'
                  }}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)' }}>
                    <Cpu className="w-5 h-5" style={{ color: '#10b981' }} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Gemini AI Active</p>
                    <p className="text-[10px] text-slate-400">Neural ranking with semantic vector analysis</p>
                  </div>
                  <motion.div className="ml-auto flex gap-1">
                    {[0, 1, 2].map(i => (
                      <motion.div key={i} className="w-1 rounded-full"
                        style={{ background: '#10b981', height: 12 }}
                        animate={{ scaleY: [0.4, 1, 0.4] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }} />
                    ))}
                  </motion.div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* ── Logo Band ── */}
          <div className="py-10 px-6" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <p className="text-[10px] font-mono font-bold text-slate-600 uppercase tracking-widest text-center mb-6">
              Built with cutting-edge AI · For talent-driven teams
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 opacity-40">
              {['TechNova', 'InnoSolv', 'DataNest', 'Cloudify', 'Synexis'].map(name => (
                <span key={name} className="text-sm font-display font-black text-slate-300 tracking-tight">{name}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ──────── FOOTER ──────── */}
      <footer className="py-6 px-8 flex flex-col sm:flex-row items-center justify-between text-xs font-mono gap-3"
        style={{ borderTop: '1px solid rgba(124,58,237,0.15)', background: 'rgba(8,14,30,0.8)' }}>
        <BrandLogo size="sm" />
        <div className="flex flex-wrap items-center gap-3 text-slate-600 text-center justify-center">
          <span>© 2026 NeuralHire</span>
          <span>·</span>
          <span style={{ color: '#10b981' }}>Personal Project</span>
          <span>·</span>
          <span>AI Talent Matching Platform</span>
        </div>
      </footer>

      {/* ──────── AUTH MODAL ──────── */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowAuthModal(false)}
              className="absolute inset-0 cursor-pointer"
              style={{ background: 'rgba(6,11,24,0.85)', backdropFilter: 'blur(8px)' }}
            />
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="relative w-full max-w-lg rounded-2xl overflow-hidden"
              style={{ boxShadow: '0 0 60px rgba(124,58,237,0.2), 0 30px 60px rgba(0,0,0,0.6)' }}
            >
              <button onClick={() => setShowAuthModal(false)}
                className="absolute right-4 top-4 z-50 p-2 rounded-lg cursor-pointer transition-all"
                style={{ color: '#64748b', background: 'rgba(255,255,255,0.05)' }}>
                <X className="w-4 h-4" />
              </button>
              <div className="max-h-[90vh] overflow-y-auto">
                <LoginPortal onSuccess={handleAuthorizedSuccess} onToast={addToast} />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ──────── PROFILE DRAWER ──────── */}
      <AnimatePresence>
        {selectedProfile && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedProfile(null)}
              className="absolute inset-0 cursor-pointer"
              style={{ background: '#060b18' }}
            />
            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="relative w-full max-w-lg h-full flex flex-col z-55 text-left"
              style={{
                background: 'rgba(13, 20, 40, 0.98)',
                borderLeft: '1px solid rgba(124,58,237,0.25)',
                boxShadow: '-20px 0 60px rgba(0,0,0,0.5)'
              }}
            >
              {/* Header */}
              <div className="p-5 border-b flex items-center justify-between"
                style={{ borderColor: 'rgba(124,58,237,0.15)', background: 'rgba(8,14,30,0.6)' }}>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" style={{ color: '#10b981' }} />
                  <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-500">
                    Neural Profile · Verified Node
                  </span>
                </div>
                <button onClick={() => setSelectedProfile(null)}
                  className="p-1.5 rounded-lg cursor-pointer" style={{ color: '#64748b' }}>
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 flex-1 overflow-y-auto flex flex-col gap-6">
                {/* Profile header */}
                <div className="flex items-center gap-4 pb-4 border-b border-slate-800">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-xl font-black select-none uppercase shrink-0"
                    style={{ background: 'linear-gradient(135deg, #7c3aed, #10b981)', boxShadow: '0 0 20px rgba(124,58,237,0.3)' }}>
                    {selectedProfile.name.split(' ').map((n: string) => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="font-display font-black text-white text-xl tracking-tight">{selectedProfile.name}</h3>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">{selectedProfile.roleTitle}</p>
                    <span className="text-[9px] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider mt-2 block w-max"
                      style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)', color: '#a78bfa' }}>
                      {selectedProfile.department}
                    </span>
                  </div>
                </div>

                {/* Stats grid */}
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Utilization', value: `${selectedProfile.utilization}%`, color: selectedProfile.utilization >= 80 ? '#f87171' : selectedProfile.utilization >= 50 ? '#a78bfa' : '#10b981' },
                    { label: 'Experience', value: `${selectedProfile.yearsExp} Years` },
                    { label: 'Location', value: selectedProfile.location },
                    { label: 'Available', value: selectedProfile.availability },
                  ].map(stat => (
                    <div key={stat.label} className="p-3 rounded-xl"
                      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <p className="text-[8px] uppercase tracking-wider text-slate-500 font-mono mb-1">{stat.label}</p>
                      <p className="text-sm font-mono font-black" style={{ color: stat.color || '#e2e8f0' }}>
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Skills */}
                <div>
                  <p className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-2">Neural Skills Matrix</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedProfile.skills.map((skill, i) => (
                      <span key={i} className="text-xs font-bold px-3 py-1 rounded-lg"
                        style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)', color: '#a78bfa' }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bio */}
                <div>
                  <p className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-2">Profile Summary</p>
                  <p className="text-xs text-slate-400 leading-relaxed p-4 rounded-xl italic"
                    style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                    "{selectedProfile.bio || 'Talent node registered in the NeuralHire network.'}"
                  </p>
                </div>

                {/* Certs */}
                {selectedProfile.certifications?.length > 0 && (
                  <div>
                    <p className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-2">Certifications</p>
                    <ul className="flex flex-col gap-1.5">
                      {selectedProfile.certifications.map((cert, ci) => (
                        <li key={ci} className="flex items-center gap-2 text-xs text-slate-300 font-semibold p-2.5 rounded-lg"
                          style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)' }}>
                          <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: '#10b981' }} />
                          {cert}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* System */}
                <div className="mt-auto pt-4 border-t border-slate-800 text-[9px] font-mono text-slate-600">
                  <span>Node ID: {selectedProfile.id}</span>
                  <br />
                  <span>Neural Sig: NH_{selectedProfile.githubHandle || 'anon'}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="p-5 border-t flex gap-3"
                style={{ borderColor: 'rgba(255,255,255,0.06)', background: 'rgba(8,14,30,0.6)' }}>
                <button onClick={() => setSelectedProfile(null)}
                  className="flex-1 py-2.5 text-xs font-bold rounded-xl cursor-pointer transition-all text-slate-400"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  Close
                </button>
                <button
                  onClick={() => { setSelectedProfile(null); setShowAuthModal(true); addToast('⚡ Authenticate to allocate this talent node!'); }}
                  className="flex-1 py-2.5 text-xs font-bold text-white rounded-xl cursor-pointer"
                  style={{ background: 'linear-gradient(135deg, #7c3aed, #10b981)', boxShadow: '0 0 20px rgba(124,58,237,0.3)' }}>
                  Allocate Talent
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ──────── TOAST STACK ──────── */}
      <div className="fixed bottom-5 right-5 z-55 flex flex-col gap-2 pointer-events-none">
        {toasts.map(t => (
          <motion.div key={t.id}
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: 0.9 }}
            className="pointer-events-auto text-xs font-semibold px-4 py-3 rounded-xl flex items-center gap-2.5 max-w-sm"
            style={{
              background: 'rgba(13, 20, 40, 0.95)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(16,185,129,0.3)',
              boxShadow: '0 0 20px rgba(16,185,129,0.15), 0 10px 30px rgba(0,0,0,0.5)',
              color: '#e2e8f0'
            }}
          >
            <motion.span className="w-2 h-2 rounded-full shrink-0"
              style={{ background: '#10b981', boxShadow: '0 0 6px #10b981' }}
              animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity }} />
            <span>{t.msg}</span>
          </motion.div>
        ))}
      </div>

    </div>
  );
}
