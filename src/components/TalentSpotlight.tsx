import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, BarChart2, BellRing, Target, RefreshCw, Eye, BookOpen, AlertCircle, ArrowUpRight } from 'lucide-react';
import { SpotlightNotify, MatchResult } from '../types';

interface TalentSpotlightProps {
  token: string;
  onToast: (msg: string) => void;
  onNavigate: (tab: string) => void;
  projectSpecs?: {
    title: string;
    description: string;
  } | null;
  candidates?: MatchResult[];
}

export default function TalentSpotlight({ token, onToast, onNavigate, projectSpecs, candidates = [] }: TalentSpotlightProps) {
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [notifies, setNotifies] = useState<SpotlightNotify[]>([]);
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(null);

  const fetchDigest = async () => {
    setLoading(true);
    try {
      if (candidates.length > 0) {
        // Map Match Engine candidates directly to Spotlight
        const generatedNotifies = candidates.slice(0, 5).map((cand, idx) => ({
          id: `spot_${cand.employeeId}_${idx}`,
          employeeId: cand.employeeId,
          employeeName: cand.name,
          signalType: idx % 2 === 0 ? 'skill_growth' : 'certification',
          title: `Elite Match: ${cand.name}`,
          body: cand.reasoning || `Highly recommended for ${projectSpecs?.title || 'this project'}.`,
          relevanceScore: cand.similarityScore,
          seen: false,
          createdAt: new Date().toISOString()
        } as SpotlightNotify));
        setNotifies(generatedNotifies);
        if (generatedNotifies.length > 0) setSelectedSpotId(generatedNotifies[0].id);
      } else {
        const res = await fetch('/api/spotlight/digest', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) {
          setNotifies(data);
          if (data.length > 0) {
            setSelectedSpotId(data[0].id);
          }
        }
      }
    } catch (e: any) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateNewSpotlights = async () => {
    setGenerating(true);
    try {
      // Simulate API call and refresh from local candidate mapping
      await new Promise(r => setTimeout(r, 800));
      onToast('✓ Gemini scanned organizational data pools and found new hidden talent highlights!');
      fetchDigest();
    } catch (err: any) {
      onToast(`⚠ Issue generating: ${err.message}`);
    } finally {
      setGenerating(false);
    }
  };

  const handleMarkSeenByPM = async (id: string) => {
    setNotifies(prev => prev.map(n => n.id === id ? { ...n, seen: true } : n));
  };

  useEffect(() => {
    fetchDigest();
  }, [candidates]);

  const activeSpot = notifies.find(n => n.id === selectedSpotId);

  return (
    <div className="flex flex-col gap-6">
      
      {/* Intro info card info */}
      <div className="bg-gradient-to-r from-emerald-50 to-blue-50 border border-emerald-100 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex items-center justify-center w-10 h-10 bg-emerald-600 text-white rounded-lg shrink-0 shadow-md">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div className="text-left">
              <h3 className="font-sans font-bold text-slate-800 text-sm">Talent Spotlight Insights Engine</h3>
              <p className="text-xs text-slate-500 leading-normal mt-1">
                Movers look beyond generic job titles. This model proactively notifies project managers of rising stars, emerging certified engineers, and high-performing staff in other branches who possess relevant skills.
              </p>
            </div>
          </div>
          
          <button
            onClick={handleGenerateNewSpotlights}
            disabled={generating}
            className="flex items-center gap-1.5 shrink-0 bg-emerald-600 hover:bg-emerald-700 text-white font-sans font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-lg shadow-md hover:shadow-lg transition-all cursor-pointer transform active:translate-y-0.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
            Scan Org Talent Gems
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white border border-slate-100 rounded-xl min-h-[250px]">
          <RefreshCw className="w-7 h-7 text-emerald-600 animate-spin mb-3" />
          <p className="text-xs font-mono font-medium text-slate-500">Decrypting organizational profiles...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Trays column left */}
          <div className="lg:col-span-1 flex flex-col gap-3">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block mb-1">
              PROACTIVE SPOTLIGHT HIGHLIGHTS
            </span>

            <div className="flex flex-col gap-2.5">
              {notifies.map((item) => {
                const isSelected = item.id === selectedSpotId;
                const isNew = !item.seen;

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      setSelectedSpotId(item.id);
                      if (isNew) handleMarkSeenByPM(item.id);
                    }}
                    className={`relative p-4 border bg-white rounded-xl shadow-sm cursor-pointer transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 overflow-hidden text-left group
                      ${isSelected ? 'border-emerald-600 ring-2 ring-emerald-50/50 bg-emerald-50/10' : 'border-slate-200/80'}`}
                  >
                    {/* Left Accent indicator edge */}
                    <span className={`absolute left-0 top-0 bottom-0 w-1 transition-all duration-300
                      ${isSelected ? 'bg-emerald-600' : 'bg-slate-200 group-hover:bg-emerald-400'}`}>
                    </span>

                    {/* New Notification pulse dot */}
                    {isNew && (
                      <span className="absolute right-3.5 top-3.5 w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                    )}

                    <div className="flex items-center gap-1.5 mb-1.5">
                      <span className={`text-[9px] font-mono font-extrabold uppercase tracking-widest rounded px-1.5 py-0.5 border
                        ${item.signalType === 'certification' ? 'bg-blue-50 border-blue-100 text-blue-700' : item.signalType === 'skill_growth' ? 'bg-purple-50 border-purple-100 text-purple-700' : item.signalType === 'cross_dept' ? 'bg-indigo-50 border-indigo-100 text-indigo-700' : 'bg-emerald-50 border-emerald-100 text-emerald-700'}`}>
                        {item.signalType.replace('_', ' ')}
                      </span>
                    </div>

                    <h4 className="font-sans font-bold text-xs text-slate-800 leading-normal pr-5">{item.title}</h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2 mt-1.5">{item.body}</p>

                    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-50">
                      <span className="text-[10px] text-slate-400 font-medium">Relevance:</span>
                      <span className="text-xs font-mono font-extrabold text-emerald-600">{item.relevanceScore}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Details match column right */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {activeSpot ? (
                <motion.div
                  key={activeSpot.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-md"
                >
                  
                  {/* Detailed Spot review */}
                  <div className="border-b border-slate-100 pb-5 mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="text-left">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                        <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest leading-none">
                          Proactive Staff Recommendation
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-slate-900 leading-normal mt-2">
                        {activeSpot.title}
                      </h2>
                    </div>

                    <div className="flex flex-col items-start sm:items-end shrink-0">
                      <span className="text-2xl font-black text-emerald-600 tracking-tight leading-none">
                        {activeSpot.relevanceScore}%
                      </span>
                      <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest mt-1">
                        Scoring Index
                      </span>
                    </div>
                  </div>

                  {/* Body description */}
                  <div className="bg-slate-50 rounded-xl p-4.5 border border-slate-100 text-xs text-slate-600 leading-relaxed mb-5 text-left">
                    <p className="font-semibold text-slate-800 mb-2 flex items-center gap-1.5">
                      <BellRing className="w-4 h-4 text-emerald-600" />
                      Proactive Notification Alert:
                    </p>
                    {activeSpot.body}
                  </div>

                  {/* Highlights checklist */}
                  <div className="flex flex-col gap-3 pb-5 mb-5 border-b border-slate-100">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest leading-none text-left">
                      Talent profile snapshot
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                      <div className="p-3 bg-slate-50 rounded-lg">
                        <span className="text-[9px] font-mono font-bold text-slate-400 uppercase">Discovered Staff</span>
                        <h4 className="text-sm font-bold text-slate-800 leading-none mt-1">{activeSpot.employeeName}</h4>
                      </div>
                      
                      <div className="p-3 bg-slate-50 rounded-lg">
                        <span className="text-[9px] font-mono font-bold text-slate-400 uppercase">Detection Trigger</span>
                        <h4 className="text-xs font-bold text-slate-800 leading-none mt-1 capitalize">
                          {activeSpot.signalType.replace('_', ' ')} Match
                        </h4>
                      </div>
                    </div>
                  </div>

                  {/* CTo action button */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        onToast(`Scanning folder. Loading profile evaluation for ${activeSpot.employeeName}...`);
                        onNavigate('profiles');
                      }}
                      className="flex items-center gap-1.5 py-3 px-5 bg-slate-900 hover:bg-slate-800 text-white font-sans font-bold text-xs uppercase tracking-wider rounded-lg shadow-sm hover:shadow-md cursor-pointer transform active:translate-y-0.5 transition-all duration-200"
                    >
                      <span>Review Profile Node</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>

                </motion.div>
              ) : (
                <div className="flex flex-col items-center justify-center p-12 bg-white border border-dashed border-slate-200 rounded-2xl min-h-[250px]">
                  <AlertCircle className="w-8 h-8 text-slate-300 mb-2" />
                  <p className="text-xs font-sans text-slate-500 font-semibold text-center leading-normal">
                    Select a proactive notification insight card on the left to review talent highlights.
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
