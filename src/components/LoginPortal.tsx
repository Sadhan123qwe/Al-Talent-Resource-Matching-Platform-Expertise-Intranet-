import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, KeyRound, Mail, IdCard, Building, Eye, EyeOff, ClipboardList, Briefcase, Activity } from 'lucide-react';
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
  
  // Fields state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('meen@unitedtechno.com');
  const [password, setPassword] = useState('123456');
  const [employeeId, setEmployeeId] = useState('');
  const [department, setDepartment] = useState('');
  const [loading, setLoading] = useState(false);
  const [shakeField, setShakeField] = useState<string | null>(null);

  // Email check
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

    // Front-end validations
    if (isRegister && !name.trim()) {
      return triggerShake('name', 'Please submit your full name');
    }
    if (!validateEmail(email)) {
      return triggerShake('email', 'Please supply a valid working email address');
    }
    if (!isCompanyEmail(email)) {
      return triggerShake('email', 'Platform security requires an official business/company email address (e.g. yourname@company.com)');
    }
    if (activeTab === 'employee' && isRegister && !employeeId.trim()) {
      return triggerShake('employeeId', 'Your issued Employee ID is required for cataloging');
    }
    if (activeTab === 'manager' && isRegister && !department.trim()) {
      return triggerShake('department', 'Please state your department/division');
    }
    if (password.length < 6) {
      return triggerShake('password', 'Password must be at least 6 characters');
    }

    setLoading(true);

    if (!isRegister && email === 'meen@unitedtechno.com' && password === '123456') {
      const mockUser = {
        name: 'Meen',
        email: 'meen@unitedtechno.com',
        role: activeTab === 'manager' ? 'manager' : 'employee'
      };
      onToast(`Welcome back, Meen! Setting up secure session...`);
      onSuccess('mock_token_meen', mockUser);
      setLoading(false);
      return;
    }

    const endpoint = isRegister ? '/api/api/auth/register' : '/api/api/auth/login';
    // Note: since our app serves both Vite/Express together, calling relative '/api/auth/register' resolves properly!
    
    try {
      if (isRegister) {
        // APPROACH A: Direct Supabase Registration
        const { data, error } = await supabase.auth.signUp({
          email: email,
          password: password,
          options: {
            data: {
              name: name,
              role: activeTab,
              employeeId: activeTab === 'employee' ? employeeId : undefined,
              department: activeTab === 'manager' ? department : undefined
            }
          }
        });

        if (error) throw error;
        
        const metadata = data.user?.user_metadata || {};
        onToast(`Welcome, ${metadata.name || 'User'}! Registration successful.`);
        onSuccess(data.session?.access_token || 'supabase_token', metadata);

      } else {
        // Direct Supabase Login
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email,
          password: password,
        });

        if (error) throw error;
        
        const metadata = data.user?.user_metadata || {};
        onToast(`Welcome back, ${metadata.name || 'User'}! Setting up secure session...`);
        onSuccess(data.session?.access_token || 'supabase_token', metadata);
      }

    } catch (err: any) {
      triggerShake('all', err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="login-portal" className="relative flex min-center min-h-screen w-full items-center justify-center p-4 bg-gradient-to-tr from-slate-50 via-brand-ice/20 to-brand-sky/10 overflow-hidden">
      
      {/* Background Animated Networking nodes */}
      <NetworkCanvas id="login-particles" opacity={0.35} connectionDistance={125} />

      <div className="relative z-10 w-full max-w-lg flex flex-col items-center gap-6 py-8">
        
        {/* Brand Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="flex flex-col items-center gap-2"
        >
          <BrandLogo size="lg" />
          <p className="text-xs font-mono font-bold tracking-widest text-brand-royal/70 uppercase mt-2">
            AI-Driven Staffing Intelligence Core v3.2
          </p>
        </motion.div>

        {/* Form Container Wrapper */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1, ease: 'easeOut' }}
          className="w-full bg-white border border-brand-sky/20 rounded-2xl shadow-2xl shadow-brand-royal/5 overflow-hidden"
        >
          {/* Top Tabs */}
          <div className="grid grid-cols-2 bg-slate-50/50 border-b border-slate-100">
            <button
              onClick={() => { setActiveTab('employee'); setName(''); setEmployeeId(''); setDepartment(''); }}
              className={`flex items-center justify-center gap-2 py-4 text-xs font-semibold tracking-wider uppercase border-b-2 transition-all duration-300
                ${activeTab === 'employee' 
                  ? 'bg-white border-brand-royal text-brand-royal font-bold' 
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}
            >
              <ClipboardList className="w-4 h-4" />
              Employee Onboarding
            </button>
            <button
              onClick={() => { setActiveTab('manager'); setName(''); setEmployeeId(''); setDepartment(''); }}
              className={`flex items-center justify-center gap-2 py-4 text-xs font-semibold tracking-wider uppercase border-b-2 transition-all duration-300
                ${activeTab === 'manager' 
                  ? 'bg-white border-brand-royal text-brand-royal font-bold' 
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'}`}
            >
              <Briefcase className="w-4 h-4" />
              Project Manager
            </button>
          </div>

          <div className="p-8">
            <div className="flex flex-col items-start gap-1 pb-5 mb-5 border-b border-slate-100">
              <h2 className="text-xl font-display font-bold tracking-tight text-slate-900">
                {isRegister ? 'Create Credentials' : 'Secure Core Access'}
              </h2>
              <p className="text-xs text-slate-500">
                {isRegister 
                  ? `Enter registry details to deploy your corporate ${activeTab} node` 
                  : `Please authorize using your official credentials for ${activeTab === 'employee' ? 'Employee profile sync' : 'PM controls'}`}
              </p>
            </div>

            {/* Validation Notice Banner */}
            <div className={`flex items-center gap-2.5 p-3 rounded-lg text-xs font-medium mb-5 border transition-all duration-300
              ${activeTab === 'employee' 
                ? 'bg-brand-ice/30 border-brand-sky/20 text-brand-royal' 
                : 'bg-emerald-50/50 border-emerald-100 text-emerald-700'}`}
            >
              <Activity className="w-4 h-4 animate-pulse shrink-0" />
              <span>Use company domains only to trigger auto-fill from Github / Jira webhooks</span>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {/* Name field (Registry only) */}
              {isRegister && (
                <div className={`flex flex-col gap-1.5 ${shakeField === 'name' ? 'animate-bounce' : ''}`}>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-widest leading-none">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 font-medium placeholder-slate-400 transition-all focus:bg-white focus:ring-4 focus:ring-brand-sky/10 focus:border-brand-royal outline-none"
                      placeholder="e.g. Jean Dupont"
                      value={name}
                      onChange={e => setName(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* Email field */}
              <div className={`flex flex-col gap-1.5 ${shakeField === 'email' ? 'animate-bounce' : ''}`}>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-widest leading-none">Company Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 font-medium placeholder-slate-400 transition-all focus:bg-white focus:ring-4 focus:ring-brand-sky/10 focus:border-brand-royal outline-none"
                    placeholder="name@unitedtechno.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </div>
              </div>

              {/* Employee ID (Employee tab and Registry only) */}
              {activeTab === 'employee' && isRegister && (
                <div className={`flex flex-col gap-1.5 ${shakeField === 'employeeId' ? 'animate-bounce' : ''}`}>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-widest leading-none">Employee ID</label>
                  <div className="relative">
                    <IdCard className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 font-medium placeholder-slate-400 transition-all focus:bg-white focus:ring-4 focus:ring-brand-sky/10 focus:border-brand-royal outline-none"
                      placeholder="EMP-XXXX"
                      value={employeeId}
                      onChange={e => setEmployeeId(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* Department field (Manager tab and Registry only) */}
              {activeTab === 'manager' && isRegister && (
                <div className={`flex flex-col gap-1.5 ${shakeField === 'department' ? 'animate-bounce' : ''}`}>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-widest leading-none">Division / Department</label>
                  <div className="relative">
                    <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 font-medium placeholder-slate-400 transition-all focus:bg-white focus:ring-4 focus:ring-brand-sky/10 focus:border-brand-royal outline-none"
                      placeholder="e.g. Fintech Division"
                      value={department}
                      onChange={e => setDepartment(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* Password field */}
              <div className={`flex flex-col gap-1.5 ${shakeField === 'password' ? 'animate-bounce' : ''}`}>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-widest leading-none">Password</label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="w-full pl-10 pr-12 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 font-medium placeholder-slate-400 transition-all focus:bg-white focus:ring-4 focus:ring-brand-sky/10 focus:border-brand-royal outline-none"
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Action Button */}
              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3 px-4 font-sans font-bold text-sm tracking-wide text-white uppercase rounded-lg shadow-lg cursor-pointer transition-all duration-300 transform active:translate-y-0.5 mt-2
                  ${loading 
                    ? 'bg-slate-400 cursor-not-allowed' 
                    : activeTab === 'employee' 
                      ? 'bg-brand-royal hover:bg-brand-royal/90 shadow-brand-royal/20 hover:shadow-brand-royal/30' 
                      : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20 hover:shadow-emerald-500/30'}`}
              >
                {loading ? 'Validating Core node...' : isRegister ? 'Deconstruct & Onboard' : 'Secure Authorization'}
              </button>
            </form>

            <div className="flex justify-center text-xs mt-6 text-slate-400 font-semibold font-sans">
              <span>{isRegister ? 'Already registered to the hub?' : 'New corporate deployment?'}</span>
              <button
                onClick={() => setIsRegister(!isRegister)}
                className="text-brand-blue font-bold hover:text-brand-royal transition-colors hover:underline ml-1.5 cursor-pointer"
              >
                {isRegister ? 'Authorize Sign In' : 'Create Access Nodes'}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Footer Info */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex items-center gap-2 text-[11px] font-mono font-medium text-slate-400"
        >
          <span>© 2026 United Techno Inc.</span>
          <span>·</span>
          <span>Distributed Secure Layer</span>
          <span>·</span>
          <span>AES-256 Intranet</span>
        </motion.div>

      </div>
    </div>
  );
}
