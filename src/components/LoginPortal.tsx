import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, KeyRound, Mail, IdCard, Building, Eye, EyeOff, ClipboardList, Briefcase, Activity, Cpu, Zap } from 'lucide-react';
import BrandLogo from './BrandLogo';
import NetworkCanvas from './NetworkCanvas';
import { supabase } from '../lib/supabaseClient';

interface LoginPortalProps {
  onSuccess: (token: string, user: any) => void;
  onToast: (msg: string) => void;
}

export default function LoginPortal({ onSuccess, onToast }: LoginPortalProps) {
  const [activeTab, setActiveTab] = useState<'employee' | 'manager'>('employee');
  const [isRegister, setIsRegister] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [department, setDepartment] = useState('');
  const [loading, setLoading] = useState(false);
  const [shakeField, setShakeField] = useState<string | null>(null);

  const validateEmail = (val: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(val);
  };

  const isCompanyEmail = (val: string) => {
    const personalDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com', 'icloud.com', 'aol.com'];
    const domain = val.split('@')[1]?.toLowerCase();
    return domain && !personalDomains.includes(domain);
  };

  const triggerShake = (field: string, msg: string) => {
    setShakeField(field);
    onToast(`⚠ ${msg}`);
    setTimeout(() => setShakeField(null), 800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (isRegister && !name.trim()) return triggerShake('name', 'Please enter your full name');
    if (!validateEmail(email)) return triggerShake('email', 'Please enter a valid email address');
    if (!isCompanyEmail(email)) return triggerShake('email', 'Please use a professional email (not Gmail/Yahoo)');
    if (activeTab === 'employee' && isRegister && !employeeId.trim()) return triggerShake('employeeId', 'Employee ID is required');
    if (activeTab === 'manager' && isRegister && !department.trim()) return triggerShake('department', 'Department is required');
    if (password.length < 6) return triggerShake('password', 'Password must be at least 6 characters');

    setLoading(true);

    // Demo login shortcut
    if (!isRegister && email === 'demo@neuralhire.ai' && password === '123456') {
      const mockUser = {
        name: 'Demo User',
        email: 'demo@neuralhire.ai',
        role: activeTab === 'manager' ? 'manager' : 'employee'
      };
      onToast('⚡ Neural session initialized. Welcome back!');
      onSuccess('mock_token_meen', mockUser);
      setLoading(false);
      return;
    }

    try {
      if (isRegister) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
              role: activeTab,
              employeeId: activeTab === 'employee' ? employeeId : undefined,
              department: activeTab === 'manager' ? department : undefined
            }
          }
        });
        if (error) throw error;
        const metadata = data.user?.user_metadata || {};
        onToast(`🧠 Neural node activated, ${metadata.name || 'User'}! Welcome to NeuralHire.`);
        onSuccess(data.session?.access_token || 'supabase_token', metadata);
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        const metadata = data.user?.user_metadata || {};
        onToast(`⚡ Signal acquired, ${metadata.name || 'User'}! Neural systems online.`);
        onSuccess(data.session?.access_token || 'supabase_token', metadata);
      }
    } catch (err: any) {
      triggerShake('all', err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `w-full pl-10 pr-4 py-3 rounded-xl text-sm font-medium placeholder-slate-500 transition-all outline-none
    bg-slate-900/60 border border-slate-700/60 text-slate-100
    focus:bg-slate-900 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20 focus:shadow-[0_0_15px_rgba(124,58,237,0.15)]`;

  return (
    <div id="login-portal" className="relative flex min-h-screen w-full items-center justify-center p-4 overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #060b18 0%, #0d1b35 50%, #060b18 100%)' }}>

      {/* Neural background canvas */}
      <NetworkCanvas id="login-particles" opacity={0.5} connectionDistance={140} />

      {/* Ambient glows */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[400px] pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, rgba(124,58,237,0.12) 0%, transparent 70%)' }} />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[350px] pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, rgba(16,185,129,0.10) 0%, transparent 70%)' }} />

      <div className="relative z-10 w-full max-w-md flex flex-col items-center gap-6 py-8">

        {/* Brand Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="flex flex-col items-center gap-3"
        >
          <BrandLogo size="lg" />
          <div className="flex items-center gap-2 mt-1">
            <span className="w-12 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(124,58,237,0.6))' }} />
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest"
              style={{ color: '#10b981', textShadow: '0 0 10px rgba(16,185,129,0.5)' }}>
              AI Recruitment Engine
            </span>
            <span className="w-12 h-px" style={{ background: 'linear-gradient(90deg, rgba(124,58,237,0.6), transparent)' }} />
          </div>
        </motion.div>

        {/* Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.15, ease: 'easeOut' }}
          className="w-full rounded-2xl overflow-hidden"
          style={{
            background: 'rgba(13, 20, 40, 0.85)',
            backdropFilter: 'blur(24px)',
            border: '1px solid rgba(124, 58, 237, 0.25)',
            boxShadow: '0 0 40px rgba(124,58,237,0.1), 0 25px 50px rgba(0,0,0,0.5)'
          }}
        >
          {/* Tab Bar */}
          <div className="grid grid-cols-2 border-b border-slate-800/80">
            {(['employee', 'manager'] as const).map(tab => (
              <button key={tab}
                onClick={() => { setActiveTab(tab); setName(''); setEmployeeId(''); setDepartment(''); }}
                className={`flex items-center justify-center gap-2 py-4 text-xs font-bold tracking-wider uppercase transition-all duration-300 relative
                  ${activeTab === tab ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}
              >
                {activeTab === tab && (
                  <motion.div layoutId="tab-indicator" className="absolute inset-0 opacity-100"
                    style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(16,185,129,0.08))' }}
                    transition={{ type: 'spring', damping: 25 }} />
                )}
                {tab === 'employee' ? <ClipboardList className="w-4 h-4 relative z-10" /> : <Briefcase className="w-4 h-4 relative z-10" />}
                <span className="relative z-10">{tab === 'employee' ? 'Talent' : 'Manager'}</span>
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5"
                    style={{ background: 'linear-gradient(90deg, #7c3aed, #10b981)' }} />
                )}
              </button>
            ))}
          </div>

          <div className="p-7">
            {/* Status banner */}
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl mb-6"
              style={{
                background: 'linear-gradient(135deg, rgba(16,185,129,0.08), rgba(124,58,237,0.08))',
                border: '1px solid rgba(16,185,129,0.2)'
              }}>
              <Cpu className="w-4 h-4 shrink-0" style={{ color: '#10b981' }} />
              <div>
                <span className="text-xs font-bold block" style={{ color: '#10b981' }}>
                  Neural Systems Active
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {isRegister ? 'Creating new neural node' : `Sign in as ${activeTab}`} · Gemini AI v2.5
                </span>
              </div>
              <motion.div className="w-2 h-2 rounded-full ml-auto shrink-0"
                style={{ background: '#10b981', boxShadow: '0 0 8px #10b981' }}
                animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.5, repeat: Infinity }} />
            </div>

            {/* Title */}
            <div className="mb-6">
              <h2 className="text-xl font-display font-bold text-white tracking-tight">
                {isRegister ? 'Initialize Neural Node' : 'Access Neural Core'}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {isRegister
                  ? `Register your ${activeTab} profile on the NeuralHire network`
                  : `Authenticate to enter the AI matching workspace`}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {isRegister && (
                <div className={shakeField === 'name' ? 'animate-bounce' : ''}>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input type="text" className={inputClass} placeholder="Your full name" value={name} onChange={e => setName(e.target.value)} />
                  </div>
                </div>
              )}

              <div className={shakeField === 'email' ? 'animate-bounce' : ''}>
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input type="email" className={inputClass} placeholder="you@yourcompany.com" value={email} onChange={e => setEmail(e.target.value)} />
                </div>
              </div>

              {activeTab === 'employee' && isRegister && (
                <div className={shakeField === 'employeeId' ? 'animate-bounce' : ''}>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-1.5">Employee ID</label>
                  <div className="relative">
                    <IdCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input type="text" className={inputClass} placeholder="EMP-XXXX" value={employeeId} onChange={e => setEmployeeId(e.target.value)} />
                  </div>
                </div>
              )}

              {activeTab === 'manager' && isRegister && (
                <div className={shakeField === 'department' ? 'animate-bounce' : ''}>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-1.5">Department</label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input type="text" className={inputClass} placeholder="e.g. Engineering, FinTech" value={department} onChange={e => setDepartment(e.target.value)} />
                  </div>
                </div>
              )}

              <div className={shakeField === 'password' ? 'animate-bounce' : ''}>
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-1.5">Password</label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input type={showPassword ? 'text' : 'password'} className={inputClass} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <motion.button
                type="submit" disabled={loading}
                className="relative w-full py-3.5 px-4 font-bold text-sm tracking-wide text-white rounded-xl mt-2 overflow-hidden cursor-pointer"
                style={{
                  background: loading ? 'rgba(30,30,50,0.8)' : 'linear-gradient(135deg, #7c3aed, #10b981)',
                  boxShadow: loading ? 'none' : '0 0 25px rgba(124,58,237,0.4), 0 4px 15px rgba(0,0,0,0.3)'
                }}
                whileHover={!loading ? { scale: 1.02, boxShadow: '0 0 35px rgba(16,185,129,0.5)' } : {}}
                whileTap={!loading ? { scale: 0.98 } : {}}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <motion.div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                      animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} />
                    Initializing Neural Link...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Zap className="w-4 h-4" />
                    {isRegister ? 'Activate Neural Node' : 'Enter NeuralHire'}
                  </span>
                )}
              </motion.button>
            </form>

            <div className="flex justify-center text-xs mt-5 text-slate-500">
              <span>{isRegister ? 'Already have a node?' : 'No neural node yet?'}</span>
              <button onClick={() => setIsRegister(!isRegister)}
                className="ml-1.5 font-bold hover:underline transition-colors cursor-pointer"
                style={{ color: '#10b981' }}>
                {isRegister ? 'Sign In' : 'Create Account'}
              </button>
            </div>

            {/* Demo hint */}
            {!isRegister && (
              <div className="mt-4 px-3 py-2 rounded-lg text-center"
                style={{ background: 'rgba(6,255,165,0.05)', border: '1px solid rgba(6,255,165,0.1)' }}>
                <span className="text-[10px] font-mono text-slate-500">
                  Demo: <span style={{ color: '#06ffa5' }}>demo@neuralhire.ai</span> / <span style={{ color: '#06ffa5' }}>123456</span>
                </span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex items-center gap-2 text-[10px] font-mono text-slate-600"
        >
          <span>© 2026 NeuralHire</span>
          <span>·</span>
          <span style={{ color: '#10b981' }}>AI-Powered</span>
          <span>·</span>
          <span>Personal Project</span>
        </motion.div>
      </div>
    </div>
  );
}
