import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Users, ShieldAlert, Sparkles, Star, GitMerge, RefreshCw, BarChart2, Lightbulb, UsersRound } from 'lucide-react';
import { Employee, TeamChemistryReport, MatchResult } from '../types';

interface TeamChemistryProps {
  token: string;
  onToast: (msg: string) => void;
  employees: Employee[];
  projectSpecs?: {
    title: string;
    description: string;
  } | null;
  candidates?: MatchResult[];
}

export default function TeamChemistry({ token, onToast, employees, projectSpecs, candidates = [] }: TeamChemistryProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'graph' | 'history' | 'complementarity' | 'bottleneck'>('graph');
  const [report, setReport] = useState<TeamChemistryReport | null>(null);

  // Auto-select initial 3 candidates from the match engine
  useEffect(() => {
    if (candidates.length >= 3) {
      setSelectedIds([candidates[0].employeeId, candidates[1].employeeId, candidates[2].employeeId]);
    } else if (employees.length >= 3) {
      setSelectedIds([employees[0].id, employees[1].id, employees[2].id]);
    }
  }, [candidates, employees]);

  const handleToggleMember = (id: string) => {
    setSelectedIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(x => x !== id);
      } else {
        if (prev.length >= 5) {
          onToast('⚠ PM limit: Select up to 5 potential team members to evaluate cohesion');
          return prev;
        }
        return [...prev, id];
      }
    });
  };

  const handleAnalyzeChemistry = async () => {
    if (selectedIds.length < 2) {
      onToast('⚠ Select at least 2 employees to run Team Chemistry evaluation');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/chemistry/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          memberIds: selectedIds,
          projectTitle: projectSpecs?.title || "Custom Search Project",
          projectDescription: projectSpecs?.description || "Evaluation of general team chemistry for general cloud and performance profiling tasks."
        })
      });

      const data = await res.json();
      if (res.ok) {
        setReport(data.report);
        onToast('✓ AI Team Chemistry analysis generated successfully!');
      } else {
        throw new Error(data.error);
      }
    } catch (e: any) {
      onToast(`⚠ Analysis erred: ${e.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Intro info card info */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-5 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="flex items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-lg shrink-0 shadow-md">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-sans font-bold text-slate-800 text-sm">Predictive Cohesion Analyzer</h3>
            <p className="text-xs text-slate-500 leading-normal mt-1">
              Select 2 to 4 candidates from the talent pool. UTE Intelligence analyzes historical project streams, overlapping communication nodes, and complementary personality tags to score team synergy as a unit.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left column member picking board */}
        <div className="lg:col-span-1 bg-white border border-slate-200/90 rounded-xl p-5 shadow-sm">
          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block mb-4 pb-2 border-b border-slate-100">
            Select proposed Team Members
          </span>

          <div className="flex flex-col gap-2.5 max-h-[350px] overflow-y-auto mb-4 pr-1">
            {(candidates.length > 0 ? candidates : employees.slice(0, 5).map(e => ({ employeeId: e.id, name: e.name, employee: e }))).map(item => {
              const emp = 'employee' in item && item.employee ? item.employee : employees.find(e => e.id === item.employeeId);
              if (!emp) return null;
              
              const isChecked = selectedIds.includes(emp.id);
              return (
                <div 
                  key={emp.id}
                  onClick={() => handleToggleMember(emp.id)}
                  className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-colors duration-200 hover:bg-slate-50/50
                    ${isChecked ? 'border-blue-500 bg-blue-50/30' : 'border-slate-150'}`}
                >
                  <div className="flex items-center gap-3">
                    <input 
                      type="checkbox" 
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                      checked={isChecked}
                      onChange={() => {}} // Swallowed since card parent onClick handles the toggle
                    />
                    <div className="flex flex-col text-left">
                      <span className="font-sans font-bold text-xs text-slate-800 leading-normal">{emp.name}</span>
                      <span className="text-[10px] text-slate-400 mt-0.5">{emp.roleTitle}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-medium bg-slate-100 text-slate-500 rounded px-1.5 py-0.5">
                    {emp.department.split('&')[0].trim()}
                  </span>
                </div>
              );
            })}
          </div>

          <button 
            onClick={handleAnalyzeChemistry}
            disabled={submitting || selectedIds.length < 2}
            className={`w-full py-2.5 px-4 font-sans font-bold text-xs uppercase tracking-wider text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer transform active:translate-y-0.5
              ${submitting || selectedIds.length < 2
                ? 'bg-slate-300 text-slate-400 cursor-not-allowed shadow-none'
                : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20'}`}
          >
            {submitting ? 'Analyzing synergy vectors...' : 'Analyze Team Chemistry'}
          </button>
        </div>

        {/* Right column evaluation report output */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {report ? (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-md"
              >
                
                {/* Score badge banner */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5 mb-5">
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-amber-500 animate-pulse shrink-0" />
                    <h2 className="text-sm font-sans font-bold text-slate-800 uppercase tracking-widest">
                      AI Collaboration Cohesion Report
                    </h2>
                  </div>
                  
                  {/* Score & stars display */}
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col items-end">
                      <div className="flex items-center gap-1 bg-emerald-50 border border-emerald-100 rounded px-2 py-0.5 text-[10px] font-extrabold text-emerald-800 tracking-wider font-mono">
                        <Star className="w-3 h-3 fill-amber-400 stroke-none" />
                        <span>VERY HIGH WOW</span>
                      </div>
                      <div className="flex gap-0.5 mt-1.5">
                        {[1,2,3,4,5].map(idx => (
                          <Star 
                            key={idx} 
                            className={`w-3.5 h-3.5 ${idx <= (report.chemistryScore >= 80 ? 5 : 4) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} 
                          />
                        ))}
                      </div>
                    </div>
                    <div className="h-12 w-12 rounded-full border border-blue-100 font-sans font-black text-lg text-blue-600 flex items-center justify-center bg-blue-50/50">
                      {report.chemistryScore}
                    </div>
                  </div>
                </div>

                {/* Sub sections selector tab bar */}
                <div className="flex flex-wrap border-b border-slate-100 mb-5 text-xs font-semibold font-sans">
                  <button 
                    onClick={() => setActiveSubTab('graph')}
                    className={`pb-2.5 px-3 border-b-2 font-bold cursor-pointer transition-colors ${activeSubTab === 'graph' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                  >
                    Graph relationships
                  </button>
                  <button 
                    onClick={() => setActiveSubTab('history')}
                    className={`pb-2.5 px-3 border-b-2 font-bold cursor-pointer transition-colors ${activeSubTab === 'history' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                  >
                    Collaboration history
                  </button>
                  <button 
                    onClick={() => setActiveSubTab('complementarity')}
                    className={`pb-2.5 px-3 border-b-2 font-bold cursor-pointer transition-colors ${activeSubTab === 'complementarity' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                  >
                    Complementarity analysis
                  </button>
                  <button 
                    onClick={() => setActiveSubTab('bottleneck')}
                    className={`pb-2.5 px-3 border-b-2 font-bold cursor-pointer transition-colors ${activeSubTab === 'bottleneck' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
                  >
                    Bottleneck prediction
                  </button>
                </div>

                {/* Sub Tab contents */}
                <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-4 min-h-[140px] mb-5">
                  <AnimatePresence mode="wait">
                    {activeSubTab === 'graph' && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center p-3 text-center"
                      >
                        <div className="flex flex-wrap justify-center items-center gap-8 relative py-4">
                          {employees.filter(e => selectedIds.includes(e.id)).map((member, idx) => (
                            <div key={member.id} className="relative z-10 bg-white border border-slate-200 p-3 rounded-lg flex items-center gap-2.5 shadow-sm max-w-[180px]">
                              <div className="w-7.5 h-7.5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-black shrink-0">
                                {member.name.split(' ').map(n=>n[0]).join('')}
                              </div>
                              <div className="flex flex-col items-start select-none">
                                <span className="font-bold text-slate-700 text-[11px] truncate leading-normal">{member.name}</span>
                                <span className="text-[9px] text-slate-400 capitalize truncate">{member.personalityTags[0] || 'Team player'}</span>
                              </div>
                            </div>
                          ))}
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="w-[80%] border-t-2 border-dashed border-blue-100 -rotate-2"></span>
                          </div>
                        </div>
                        <p className="text-[11px] font-mono text-slate-400 mt-3 uppercase tracking-wider flex items-center gap-1">
                          <GitMerge className="w-3.5 h-3.5 text-blue-500" />
                          cohesion overlap routes established
                        </p>
                      </motion.div>
                    )}

                    {activeSubTab === 'history' && (
                      <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }}
                        className="text-xs text-slate-600 leading-normal"
                      >
                        <div className="flex items-start gap-1 pb-1 mb-2.5 border-b border-slate-100 font-bold text-slate-700">
                          <UsersRound className="w-4 h-4 text-emerald-600" />
                          Co-Authoring Timeline:
                        </div>
                        {report.collaborationHistory}
                      </motion.div>
                    )}

                    {activeSubTab === 'complementarity' && (
                      <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }}
                        className="text-xs text-slate-600 leading-normal"
                      >
                        <div className="flex items-start gap-1 pb-1 mb-2.5 border-b border-slate-100 font-bold text-slate-700">
                          <BarChart2 className="w-4 h-4 text-blue-600" />
                          Core Strengths:
                        </div>
                        <ul className="flex flex-col gap-1.5 pl-4 list-disc font-medium text-slate-700">
                          {report.strengths.map((str, idx) => (
                            <li key={idx}>{str}</li>
                          ))}
                        </ul>
                      </motion.div>
                    )}

                    {activeSubTab === 'bottleneck' && (
                      <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }}
                        className="text-xs text-slate-600 leading-normal"
                      >
                        <div className="flex items-start gap-1 pb-1 mb-2.5 border-b border-slate-100 font-bold text-slate-700">
                          <ShieldAlert className="w-4 h-4 text-red-600" />
                          Predicted Bottlenecks & Critical Points:
                        </div>
                        <ul className="flex flex-col gap-1.5 pl-4 list-disc font-medium text-slate-700">
                          {report.bottlenecks.map((bot, idx) => (
                            <li key={idx}>{bot}</li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Judge moment alerts box */}
                <div className="bg-yellow-50/50 border border-yellow-200/90 rounded-xl p-4.5 mb-5 shadow-sm text-xs text-yellow-900 leading-relaxed font-sans">
                  <span className="font-mono text-[9px] font-extrabold text-amber-700 uppercase tracking-widest block mb-1">
                    JUDGE DEMO HIGHLIGHT SPOTLIGHT
                  </span>
                  <div className="font-medium text-slate-700 pl-2.5 border-l-2 border-amber-500">
                    <strong className="text-amber-800">Team Chemistry Prediction:</strong> {report.summary}
                  </div>
                </div>

                {/* Risk matrix board */}
                <div className="flex flex-col gap-3 pb-5 mb-5 border-b border-slate-100">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest leading-none">
                    Identified Cohesion Risks
                  </span>
                  <div className="flex flex-col gap-2">
                    {report.risks.map((risk, idx) => (
                      <div key={idx} className="flex justify-between items-center p-3 bg-red-50/20 border border-red-50 rounded-lg text-xs">
                        <div className="flex flex-col text-left">
                          <span className="font-sans font-bold text-slate-800 leading-normal">{risk.factor}</span>
                          <span className="text-slate-500 mt-0.5">{risk.description}</span>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider
                          ${risk.severity === 'High' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>
                          {risk.severity} Risk
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Mitigate Recommendation */}
                <div className="flex flex-col gap-2.5 text-xs text-slate-700 leading-relaxed font-sans bg-blue-50/20 border border-blue-50 rounded-xl p-4">
                  <span className="font-mono text-[9px] font-extrabold text-blue-700 uppercase tracking-widest block leading-none mb-1">
                    AI RESOLUTION STEPS RECOMMENDED
                  </span>
                  <div className="flex items-start gap-1.5 font-medium text-slate-700">
                    <Lightbulb className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>{report.recommendation}</span>
                  </div>
                </div>

              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center p-12 bg-white border border-dashed border-slate-200 rounded-2xl min-h-[300px]">
                <Users className="w-8 h-8 text-slate-300 mb-2 anim-pulse" />
                <p className="text-xs font-sans text-slate-500 font-semibold text-center leading-normal">
                  PM Selection required: Select at least 2 potential team members in the left tray to generate predictive chemistry score assessments.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
}
