import React from 'react';
import { FileText, FileSpreadsheet, Slack, Award, CheckCircle2, TrendingUp, AlertTriangle, CalendarRange } from 'lucide-react';
import { MatchResult } from '../types';

interface BIReportProps {
  onToast: (msg: string) => void;
  candidates?: MatchResult[];
}

export default function BIReport({ onToast, candidates = [] }: BIReportProps) {
  // Grab top 5 candidates for the report as requested
  const topCandidates = candidates.slice(0, 5);
  
  if (topCandidates.length === 0) {
    return (
      <div className="flex flex-col gap-6 max-w-4xl mx-auto p-12 text-center bg-white border border-slate-200 rounded-xl shadow-sm">
        <h3 className="font-bold text-slate-800 text-lg">No Match Data Available</h3>
        <p className="text-sm text-slate-500">Please run the Match Engine to generate candidate analytics for this report.</p>
      </div>
    );
  }

  const getRankColor = (idx: number) => {
    if (idx === 0) return 'text-blue-600 border-blue-600 bg-blue-600';
    if (idx === 1) return 'text-emerald-600 border-emerald-600 bg-emerald-600';
    if (idx === 2) return 'text-amber-500 border-amber-500 bg-amber-500';
    return 'text-indigo-500 border-indigo-500 bg-indigo-500';
  };

  const getRankBg = (idx: number) => {
    if (idx === 0) return 'bg-blue-600';
    if (idx === 1) return 'bg-emerald-600';
    if (idx === 2) return 'bg-amber-500';
    return 'bg-indigo-500';
  };

  const getRankLabel = (idx: number) => {
    if (idx === 0) return '#1 — Best Match';
    if (idx === 1) return '#2 — Strong Match';
    if (idx === 2) return '#3 — Partial Match';
    return `#${idx + 1} — Backup Match`;
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto">
      
      {/* Report Header Card */}
      <div className="relative bg-white border border-slate-200 rounded-xl p-6 shadow-sm overflow-hidden text-left">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold font-sans text-slate-800 tracking-tight leading-normal">
              Staffing BI Analytical Report
            </h2>
            <p className="text-xs font-mono font-bold text-slate-400 mt-1 uppercase tracking-widest">
              Generated — Confidential · United Techno Employee Core v3.2
            </p>
          </div>
          <span className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-full px-3 py-1 text-[10px] font-bold text-slate-800 font-mono shrink-0 uppercase tracking-widest leading-none self-start">
            AI-OPTIMIZED
          </span>
        </div>
      </div>

      {/* Main categories */}
      <div className="flex flex-col gap-4">
        
        {/* Ranked matching lists */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm text-left">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
            <Award className="w-4.5 h-4.5 text-blue-600" />
            <h4 className="font-sans font-bold text-slate-800 text-xs uppercase tracking-wider">
              Talent Cosine Rank Comparisons
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {topCandidates.map((candidate, idx) => (
              <div key={candidate.employeeId} className="flex flex-col p-4 bg-slate-50 border border-slate-100 rounded-lg shadow-sm">
                <span className={`text-[9px] font-mono font-extrabold uppercase tracking-wider ${getRankColor(idx).split(' ')[0]}`}>
                  {getRankLabel(idx)}
                </span>
                
                <div className="flex items-center justify-between mt-1">
                  <h3 className="font-sans font-bold text-sm text-slate-800 truncate">{candidate.name}</h3>
                  <button 
                    onClick={() => window.open('https://chat.google.com/room/search?q=' + encodeURIComponent(candidate.name), '_blank')}
                    className="flex items-center gap-1 bg-white border border-slate-200 hover:bg-blue-50 hover:text-blue-600 text-slate-600 text-[9px] uppercase tracking-wider font-bold py-1 px-2 rounded cursor-pointer transition-colors"
                  >
                    <Slack className="w-3 h-3" />
                    Collaboration
                  </button>
                </div>

                <div className="flex items-baseline gap-1 mt-2.5">
                  <span className="text-3xl font-black text-slate-800 leading-none">{Math.round(candidate.similarityScore)}%</span>
                  <span className="text-[10px] font-mono text-slate-400">similarity</span>
                </div>
                <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden mt-3">
                  <div className={`h-full ${getRankBg(idx)}`} style={{ width: `${candidate.similarityScore}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Coverage percentages index */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm text-left">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
            <TrendingUp className="w-4.5 h-4.5 text-blue-600" />
            <h4 className="font-sans font-bold text-slate-800 text-xs uppercase tracking-wider">
              Candidate Alignment Breakdown
            </h4>
          </div>

          <div className="flex flex-col gap-3">
            {topCandidates.map((candidate, idx) => (
              <div key={`coverage-${candidate.employeeId}`} className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700 w-28 truncate">{candidate.name}</span>
                <div className="flex-1 h-3.5 bg-slate-100 rounded overflow-hidden mx-3 relative">
                  <div className={`h-full ${getRankBg(idx)} flex items-center justify-end px-2`} style={{ width: `${candidate.similarityScore}%` }}>
                    <span className="text-[9px] text-white font-mono leading-none">{Math.round(candidate.similarityScore)}%</span>
                  </div>
                </div>
                <span className="font-mono text-slate-600 w-10 text-right">{Math.round(candidate.similarityScore)}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Timelines row alignment */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm text-left">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
            <CalendarRange className="w-4.5 h-4.5 text-blue-600" />
            <h4 className="font-sans font-bold text-slate-800 text-xs uppercase tracking-wider">
              Talent Resource Availability Timelines
            </h4>
          </div>

          <div className="flex flex-col gap-3.5">
            {topCandidates.map((candidate, idx) => {
              const availability = candidate.employee?.availability || 'Immediate';
              let offset = '0%';
              let width = '80%';
              if (availability.toLowerCase().includes('week')) {
                offset = '10%';
                width = '70%';
              } else if (availability.toLowerCase().includes('month')) {
                offset = '30%';
                width = '50%';
              }
              
              return (
                <div key={`time-${candidate.employeeId}`} className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2">
                  <span className="font-bold text-slate-700 w-28 shrink-0 truncate">{candidate.name}</span>
                  <div className="flex-1 h-6 bg-slate-100 rounded overflow-hidden relative flex items-center">
                    <div style={{ width: offset, flexShrink: 0 }} className="h-full"></div>
                    <div className={`h-full ${getRankBg(idx)} text-white font-mono text-[10px] font-bold flex items-center px-3`} style={{ width: width }}>
                      {availability} → 6-month contract duration
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* High contrast exporters */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm text-left">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
            <CheckCircle2 className="w-4.5 h-4.5 text-blue-600" />
            <h4 className="font-sans font-bold text-slate-800 text-xs uppercase tracking-wider">
              Download & Export Staffing Report
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button 
              onClick={() => onToast('PDF compiling inside secure container... download start in 3s')}
              className="flex items-center gap-3.5 p-4 border border-slate-100 rounded-lg hover:border-blue-600 hover:bg-slate-50 text-left transition-all cursor-pointer transform active:translate-y-0.5"
            >
              <FileText className="w-7 h-7 text-blue-600 shrink-0" />
              <div className="flex flex-col">
                <span className="font-sans font-bold text-slate-800 text-sm">Download PDF</span>
                <span className="text-[10px] text-slate-400 font-mono tracking-wider">Multi-page BI Analytical doc</span>
              </div>
            </button>

            <button 
              onClick={() => onToast('Spreadsheet export initialized... 3 worksheets compiled successfully!')}
              className="flex items-center gap-3.5 p-4 border border-slate-100 rounded-lg hover:border-blue-600 hover:bg-slate-50 text-left transition-all cursor-pointer transform active:translate-y-0.5"
            >
              <FileSpreadsheet className="w-7 h-7 text-emerald-600 shrink-0" />
              <div className="flex flex-col">
                <span className="font-sans font-bold text-slate-800 text-sm">Export to Excel</span>
                <span className="text-[10px] text-slate-400 font-mono tracking-wider">Workload + Skills mapping</span>
              </div>
            </button>

            <button 
              onClick={() => onToast('Report dispatched securely of #staffing-matches channels')}
              className="flex items-center gap-3.5 p-4 border border-slate-100 rounded-lg hover:border-blue-600 hover:bg-slate-50 text-left transition-all cursor-pointer transform active:translate-y-0.5"
            >
              <Slack className="w-7 h-7 text-indigo-600 shrink-0" />
              <div className="flex flex-col">
                <span className="font-sans font-bold text-slate-800 text-sm">Dispatch to Slack</span>
                <span className="text-[10px] text-slate-400 font-mono tracking-wider">Slack webhook integration</span>
              </div>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
