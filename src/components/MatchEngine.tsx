import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, MapPin, CheckCircle2, TrendingUp, AlertCircle, FileSpreadsheet, UserCheck, RefreshCw } from 'lucide-react';
import { Employee, MatchResult } from '../types';

interface MatchEngineProps {
  token: string;
  projectSpecs: {
    title: string;
    description: string;
    skills: string[];
  } | null;
  onNavigate: (tab: string) => void;
  onToast: (msg: string) => void;
  metrics: {
    totalEmployees: number;
    availableBenchCount: number;
    monthlyBenchEstimateCost: number;
  };
  candidates: MatchResult[];
  setCandidates: React.Dispatch<React.SetStateAction<MatchResult[]>>;
}

export default function MatchEngine({
  token,
  projectSpecs,
  onNavigate,
  onToast,
  metrics,
  candidates,
  setCandidates
}: MatchEngineProps) {
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/match/evaluate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          projectTitle: projectSpecs?.title || "Fintech Payment Migration Gateway",
          projectDescription: projectSpecs?.description || "Migration process of legacy gateway services to structured secure cloud payments API.",
          requiredSkills: projectSpecs?.skills || ["React", "Node.js", "AWS", "PostgreSQL", "Docker"]
        })
      });

      const data = await res.json();
      if (res.ok) {
        setCandidates(data.matches);
        if (data.matches.length > 0) {
          setSelectedId(data.matches[0].employeeId);
        }
      } else {
        throw new Error(data.error);
      }
    } catch (e: any) {
      onToast(`⚠ Match engine verification failed: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, [projectSpecs]);

  // Selected candidate helper
  const activeCand = candidates.find(c => c.employeeId === selectedId);

  // Dynamic complement skills since we need simulated skill-radar levels:
  const getRadarAlignment = (cand: MatchResult) => {
    const required = projectSpecs?.skills || ["React", "Node.js", "AWS", "PostgreSQL", "Docker"];
    return required.map((reqSkill, idx) => {
      const hasSkill = cand.employee?.skills?.some(s => s.toLowerCase().includes(reqSkill.toLowerCase()));
      const isDirectMatch = cand.directMatches?.some(m => m.toLowerCase().includes(reqSkill.toLowerCase()));
      let val = 25 + (cand.similarityScore % 10); // Base value
      if (hasSkill || isDirectMatch) val = 80 + ((cand.similarityScore + idx) % 20); // 80-99
      else if (cand.similarityScore > 60) val = 40 + ((cand.similarityScore + idx) % 30); // 40-69
      return { name: reqSkill, val: val, req: 80 };
    });
  };

  const getAdjacentSkills = (cand: MatchResult) => {
    const required = projectSpecs?.skills || ["React", "Node.js", "AWS", "PostgreSQL", "Docker"];
    const employeeSkills = cand.employee?.skills || [];
    return employeeSkills.filter(s => !required.some(r => r.toLowerCase() === s.toLowerCase())).slice(0, 3);
  };

  const getAvailability = (cand: MatchResult) => {
    if (!cand.employee) return { avail: 'Unknown', utilization: 0, style: 'amber' };
    const util = cand.employee.utilization;
    const style = util <= 75 ? 'green' : util < 95 ? 'emerald' : 'amber';
    return { avail: cand.employee.availability, utilization: util, style };
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Dimension markers */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-brand-royal" />
          <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider">
            1,536-Dimensional Cosine Similarity Matrix Search
          </span>
        </div>
        <button 
          onClick={fetchMatches}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs text-brand-royal hover:text-brand-blue font-bold bg-brand-ice/30 hover:bg-brand-ice/50 rounded-lg px-3 py-1.5 border border-brand-sky/25 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Recalculate Scores
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white border border-slate-150 rounded-xl min-h-[300px]">
          <RefreshCw className="w-8 h-8 text-brand-royal animate-spin mb-4" />
          <p className="text-sm font-sans font-bold text-slate-800">Matching Vector Database...</p>
          <p className="text-xs text-slate-400 mt-1">Cross-referencing organizational roles with project specs</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Matches column left */}
          <div className="lg:col-span-1 flex flex-col gap-4">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest leading-none">
              Top Ranked Match Candidates
            </span>

            <div className="flex flex-col gap-3">
              {candidates.map((cand) => {
                const availInfo = getAvailability(cand);
                const isSelected = cand.employeeId === selectedId;

                return (
                  <div
                    key={cand.employeeId}
                    onClick={() => setSelectedId(cand.employeeId)}
                    className={`relative p-4 border bg-white rounded-xl shadow-sm cursor-pointer transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 overflow-hidden group
                      ${isSelected ? 'border-brand-royal ring-2 ring-brand-sky/15 bg-brand-ice/10' : 'border-slate-200/80'}`}
                  >
                    {/* Left Accent indicator edge */}
                    <span className={`absolute left-0 top-0 bottom-0 w-1 transition-all duration-300
                      ${isSelected ? 'bg-brand-royal' : 'bg-slate-200 group-hover:bg-brand-sky'}`}>
                    </span>

                    <div className="flex items-center justify-between gap-2.5 mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`flex items-center justify-center w-9 h-9 rounded-lg font-sans font-extrabold text-sm
                          ${isSelected ? 'bg-brand-royal text-white' : 'bg-slate-100 text-slate-700'}`}>
                          {cand.name.split(' ').map(n=>n[0]).join('')}
                        </div>
                        <div className="flex flex-col">
                          <h4 className="font-sans font-bold text-sm text-slate-800 leading-normal">{cand.name}</h4>
                          <span className="text-[10px] text-slate-400 font-mono tracking-wide leading-none mt-1">ID: {cand.employeeId}</span>
                        </div>
                      </div>

                      {/* Cosine Similarity Match percentage Badge */}
                      <div className="flex flex-col items-end">
                        <span className="text-xs font-mono font-extrabold text-brand-royal leading-none">
                          {cand.similarityScore}%
                        </span>
                        <span className="text-[9px] font-mono text-slate-400 uppercase mt-1">Match</span>
                      </div>
                    </div>

                    {/* Progress tracking Similarity scale */}
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden mb-3">
                      <div 
                        className="h-full bg-gradient-to-r from-brand-royal to-brand-blue" 
                        style={{ width: `${cand.similarityScore}%` }}
                      />
                    </div>

                    {/* Available info badge */}
                    <div className="flex items-center justify-between">
                      <span className={`inline-flex items-center gap-1.5 text-[10px] font-semibold font-mono rounded px-2 py-0.5 border
                        ${availInfo.style === 'green' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : availInfo.style === 'emerald' ? 'bg-teal-50 border-teal-100 text-teal-800' : 'bg-amber-50 border-amber-100 text-amber-800'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${availInfo.style === 'green' ? 'bg-emerald-600 animate-ping' : availInfo.style === 'emerald' ? 'bg-teal-600' : 'bg-amber-600'}`}></span>
                        {availInfo.avail}
                      </span>
                    </div>

                  </div>
                );
              })}
            </div>

            {/* Bench summary container block */}
            <div className="bg-slate-900 text-white rounded-xl p-5 mt-2 shadow-inner">
              <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                Resource Allocation Bench cost
              </span>
              <div className="grid grid-cols-2 gap-4 mt-3">
                <div className="flex flex-col">
                  <span className="text-lg font-black tracking-tight text-amber-400">
                    ${metrics.monthlyBenchEstimateCost.toLocaleString()}
                  </span>
                  <span className="text-[10px] font-sans font-medium text-slate-400">Monthly bench cost</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-lg font-black tracking-tight text-brand-sky">
                    {metrics.availableBenchCount} engineers
                  </span>
                  <span className="text-[10px] font-sans font-medium text-slate-400">Undeployed capacity</span>
                </div>
              </div>
            </div>

          </div>

          {/* Details column right */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {activeCand ? (
                <motion.div
                  key={activeCand.employeeId}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-md md:sticky md:top-20"
                >
                  {/* Top user summary details */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5 mb-5">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-12 h-12 bg-brand-ice/50 text-brand-royal font-sans font-black text-base rounded-xl shrink-0 shadow-sm">
                        {activeCand.name.split(' ').map(n=>n[0]).join('')}
                      </div>
                      <div className="flex flex-col">
                        <h2 className="text-lg font-bold text-slate-900 leading-normal">{activeCand.name}</h2>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span className="text-xs font-mono font-bold text-slate-500">Staff Match Candidate</span>
                          <span className="text-slate-300">|</span>
                          <span className="text-xs text-slate-400">{getAvailability(activeCand).avail}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-start sm:items-end">
                      <span className="text-2xl font-black text-brand-royal tracking-tight leading-none">
                        {activeCand.similarityScore}%
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest mt-1">
                        Alignment Confidence
                      </span>
                    </div>
                  </div>

                  {/* Rationale feedback */}
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 text-xs text-slate-600 leading-relaxed mb-5">
                    <p className="font-semibold text-slate-800 mb-1 flex items-center gap-1">
                      <UserCheck className="w-4 h-4 text-brand-royal" />
                      AI Match Reasoning Analysis:
                    </p>
                    {activeCand.reasoning}
                  </div>

                  {/* Skill level indicator list */}
                  <div className="flex flex-col gap-3.5 mb-5 pb-5 border-b border-slate-100">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest leading-none">
                      Technical Alignment Matrix
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {getRadarAlignment(activeCand).map((s, i) => {
                        const meets = s.val >= s.req;
                        const ok = s.val >= s.req * 0.8;
                        const fillCol = meets 
                          ? 'bg-brand-royal' 
                          : ok ? 'bg-amber-500' : 'bg-red-500';

                        return (
                          <div key={i} className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between text-xs font-medium">
                              <span className="text-slate-700">{s.name}</span>
                              <span className="font-mono text-[11px] text-slate-400 leading-none">
                                {s.val}% <span className="text-[9px] text-slate-300">/ Req: {s.req}%</span>
                              </span>
                            </div>
                            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden relative">
                              <div 
                                className={`h-full ${fillCol}`} 
                                style={{ width: `${s.val}%` }}
                              />
                              {/* Requirement marker pin */}
                              <span 
                                className="absolute top-0 bottom-0 w-0.5 bg-slate-900/40"
                                style={{ left: `${s.req}%` }}
                                title={`Requirement target: ${s.req}%`}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* GAP Analysis block */}
                  <div className="flex flex-col gap-3 mb-6">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest leading-none">
                      Staff Gap Analysis
                    </span>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                      
                      {/* Direct Matches */}
                      <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-3">
                        <span className="text-[9px] font-mono font-bold text-emerald-800 uppercase tracking-wider block mb-2">
                          ✓ Direct Matches
                        </span>
                        <div className="flex flex-col gap-1.5">
                          {activeCand.directMatches.map((m, idx) => (
                            <span key={idx} className="text-xs text-emerald-700 font-semibold">• {m}</span>
                          ))}
                        </div>
                      </div>

                      {/* Adjacent matches */}
                      <div className="bg-amber-50 border border-amber-100 rounded-lg p-3">
                        <span className="text-[9px] font-mono font-bold text-amber-800 uppercase tracking-wider block mb-2">
                          ~ Adjacent Skills
                        </span>
                        <div className="flex flex-col gap-1.5">
                          {getAdjacentSkills(activeCand).map((m, idx) => (
                            <span key={idx} className="text-xs text-amber-700 font-semibold">• {m}</span>
                          ))}
                        </div>
                      </div>

                      {/* Missing matches */}
                      <div className="bg-red-50 border border-red-100 rounded-lg p-3">
                        <span className="text-[9px] font-mono font-bold text-red-800 uppercase tracking-wider block mb-2">
                          ✗ Missing Stack
                        </span>
                        <div className="flex flex-col gap-1.5">
                          {activeCand.gaps.map((m, idx) => (
                            <span key={idx} className="text-xs text-red-700 font-semibold">• {m}</span>
                          ))}
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Bottom Action buttons */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        onToast('Generating Staff BI Report for the selected profile...');
                        onNavigate('report');
                      }}
                      className="flex items-center gap-2 py-3 px-5 bg-brand-royal text-white font-sans font-bold text-xs uppercase tracking-wider rounded-lg shadow-sm hover:bg-brand-royal/95 hover:shadow-md cursor-pointer transform active:translate-y-0.5 transition-all duration-200"
                    >
                      <FileSpreadsheet className="w-4 h-4" />
                      Compile BI Report
                    </button>
                  </div>

                </motion.div>
              ) : (
                <div className="flex flex-col items-center justify-center p-12 bg-white border border-dashed border-slate-200 rounded-2xl min-h-[300px]">
                  <AlertCircle className="w-8 h-8 text-slate-300 mb-2" />
                  <p className="text-xs font-sans text-slate-500 font-semibold text-center leading-normal">
                    Select a match candidate on the left to review their staffing gap profile.
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>

        </div>
      )}

    </div>
  );
}
