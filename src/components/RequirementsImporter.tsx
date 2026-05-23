import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, Mail, Send, CheckCircle2, ChevronRight, RefreshCw, X, HelpCircle, Activity } from 'lucide-react';

interface RequirementsImporterProps {
  token: string;
  onAnalysisResult: (specs: { title: string; description: string; skills: string[]; tagsTech: string[]; tagsExp: string[]; tagsTime: string[] }) => void;
  onNavigate: (tab: string) => void;
  onToast: (msg: string) => void;
  metrics: {
    totalEmployees: number;
    availableBenchCount: number;
    monthlyBenchEstimateCost: number;
  };
}

export default function RequirementsImporter({
  token,
  onAnalysisResult,
  onNavigate,
  onToast,
  metrics
}: RequirementsImporterProps) {
  const [file, setFile] = useState<File | null>(null);
  const [fileContent, setFileContent] = useState<string>('');
  const [inputText, setInputText] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStageName, setAnalysisStageName] = useState('');
  
  // Chat state
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'system' | 'assistant'; text: string }>>([
    {
      role: 'system',
      text: 'Welcome to UTE Intelligence! Drag/upload a project spec document or paste your corporate recruitment email to trigger active vector analysis.'
    }
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  // Extracted output state
  const [extractedSpecs, setExtractedSpecs] = useState<{
    summary: string;
    tagsTech: string[];
    tagsExp: string[];
    tagsTime: string[];
    extractedTitle: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Handle file selections
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      processSelectedFile(selected);
    }
  };

  const processSelectedFile = (selected: File) => {
    setFile(selected);
    onToast(`✓ File "${selected.name}" uploaded successfully!`);
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setFileContent(text || '');
      addChatMessage('user', `Uploaded Project Abstract: "${selected.name}"`);
      addChatMessage('system', `Ready to analyze "${selected.name}". Click the "Analyze Uploaded Credentials" button below to parse tech vectors.`);
    };
    reader.readAsText(selected);
  };

  const triggerClickFileInput = () => {
    fileInputRef.current?.click();
  };

  const removeFile = () => {
    setFile(null);
    setFileContent('');
    onToast('File removed');
  };

  // Drag and Drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const selected = e.dataTransfer.files?.[0];
    if (selected) {
      processSelectedFile(selected);
    }
  };

  const addChatMessage = (role: 'user' | 'system' | 'assistant', text: string) => {
    setChatMessages(prev => [...prev, { role, text }]);
  };

  // Routine requirements analyzer triggered
  const triggerRequirementsAnalysis = async () => {
    const rawInput = fileContent || inputText;
    if (!rawInput.trim()) {
      onToast('Please type a requirement brief or upload a document to analyze');
      return;
    }

    setAnalyzing(true);
    setAnalysisProgress(0);
    setExtractedSpecs(null);

    const stages = [
      { pct: 20, label: 'Connecting secure vector socket...' },
      { pct: 50, label: 'Scanning text tokens & entities...' },
      { pct: 75, label: 'Invoking Gemini AI parser...' },
      { pct: 100, label: 'Success' }
    ];

    try {
      // Simulate microtimeline progress visual loader
      for (const stage of stages) {
        setAnalysisStageName(stage.label);
        setAnalysisProgress(stage.pct);
        await new Promise(r => setTimeout(r, 450));
      }

      const res = await fetch('/api/match/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          content: rawInput,
          isEmail: !fileContent && inputText.length > 30 && inputText.includes('@')
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Vector parsing failed');

      setExtractedSpecs(data.extracted);
      addChatMessage('assistant', `✅ **Vector Extraction Complete** for "${data.extracted.extractedTitle}":\n\n- **Objective**: ${data.extracted.summary}\n- **Skills**: ${data.extracted.tagsTech.join(', ')}\n- **Timeline**: ${data.extracted.tagsTime.join(', ')}`);
      onToast('✓ Multi-dimension requirements analyzed successfully!');

      // Submit extracted details back up to App parent state
      onAnalysisResult({
        title: data.extracted.extractedTitle,
        description: data.extracted.summary,
        skills: data.extracted.tagsTech,
        tagsTech: data.extracted.tagsTech,
        tagsExp: data.extracted.tagsExp,
        tagsTime: data.extracted.tagsTime
      });

    } catch (e: any) {
      onToast(`⚠ Verification anomaly during parse: ${e.message}`);
    } finally {
      setAnalyzing(false);
    }
  };

  // General chat questions
  const handleChatSend = async () => {
    if (!inputText.trim()) return;
    const userText = inputText;
    setInputText('');
    addChatMessage('user', userText);

    // If text looks like a pasted email or spec, offer auto-parsing
    if (userText.length > 50 && (userText.toLowerCase().includes('job') || userText.toLowerCase().includes('requirement') || userText.toLowerCase().includes('dear') || userText.toLowerCase().includes('looking for'))) {
      addChatMessage('system', "Detected project specs in your text. Would you like to run full vector analysis to extract parameters? (Click 'Analyze Credentials' below).");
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
          context: extractedSpecs ? `Extracted spec tags: ${JSON.stringify(extractedSpecs)}` : 'Platform is UTH-2 core matching portal.'
        })
      });

      const data = await res.json();
      if (res.ok) {
        addChatMessage('assistant', data.response);
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      addChatMessage('system', `API issue: ${err.message || 'Gemini server offline'}`);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6">
      
      {/* Importer Form Left Col */}
      <div className="flex flex-col gap-6">
        
        {/* Upload grids */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* File abstract zone */}
          <div 
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={triggerClickFileInput}
            className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200/90 hover:border-blue-500 hover:bg-blue-50/50 bg-white rounded-xl p-6 text-center cursor-pointer transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-0.5 group"
          >
            <input 
              ref={fileInputRef}
              type="file" 
              accept=".txt,.pdf,.doc,.docx,.md"
              onChange={handleFileChange}
              className="hidden" 
            />
            <div className="flex items-center justify-center w-12 h-12 bg-blue-100 text-blue-600 rounded-lg mb-4 group-hover:scale-105 transition-transform duration-300">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="font-sans font-bold text-slate-800 text-sm">Project Abstract</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-[200px]">Drag & drop pdf, txt, or markdown specs file</p>
            <span className="text-[10px] font-mono tracking-widest text-slate-400 mt-3 uppercase">PDF · TXT · MD · DOC</span>
          </div>

          {/* Email paste zone */}
          <div 
            onClick={() => {
              const el = document.getElementById('chat-writer');
              if (el) {
                el.focus();
                onToast('Pasted email ready; enter content inside chat context box');
              }
            }}
            className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200/90 hover:border-emerald-500 hover:bg-emerald-50/50 bg-white rounded-xl p-6 text-center cursor-pointer transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-0.5 group"
          >
            <div className="flex items-center justify-center w-12 h-12 bg-emerald-100 text-emerald-600 rounded-lg mb-4 group-hover:scale-105 transition-transform duration-300">
              <Mail className="w-6 h-6" />
            </div>
            <h3 className="font-sans font-bold text-slate-800 text-sm">Client Recruitment Email</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-[190px]">Paste customer requirements directly into chat below</p>
            <span className="text-[10px] font-mono tracking-widest text-slate-400 mt-3 uppercase">Copy-paste plain text</span>
          </div>

        </div>

        {/* Upload banner tracker */}
        <AnimatePresence>
          {file && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="flex items-center justify-between p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="truncate">File Loaded: "{file.name}" ({(file.size / 1024).toFixed(1)} KB)</span>
              </div>
              <button 
                onClick={removeFile}
                className="text-emerald-700 hover:text-emerald-900 cursor-pointer p-1"
                title="Remove File"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Analysis Chat box */}
        <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-md flex flex-col">
          
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 bg-slate-50 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-sans font-semibold text-slate-800 text-xs">UTE Intelligence AI Chat</span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono tracking-wider">SECURE ENDPOINT</p>
          </div>

          {/* Messages block */}
          <div className="p-4 flex flex-col gap-3 min-h-[190px] max-h-[300px] overflow-y-auto">
            {chatMessages.map((msg, i) => (
              <div 
                key={i} 
                className={`flex gap-3 text-xs leading-relaxed max-w-[85%]
                  ${msg.role === 'user' ? 'self-end bg-blue-50 text-blue-900 border border-blue-100/50 rounded-2xl rounded-tr-none px-4 py-3' : 'bg-slate-50 text-slate-800 border border-slate-100 rounded-2xl rounded-tl-none px-4 py-3'}`}
              >
                <div className="flex flex-col gap-1.5 w-full">
                  <span className="font-mono text-[9px] font-bold text-slate-400 capitalize">
                    {msg.role === 'user' ? 'You' : 'UTE Intelligence Bot'}
                  </span>
                  <div className="whitespace-pre-wrap">{msg.text}</div>
                </div>
              </div>
            ))}
            
            {chatLoading && (
              <div className="flex gap-3 text-xs self-start bg-slate-50 text-slate-800 border border-slate-100 rounded-2xl rounded-tl-none px-4 py-3 max-w-[85%]">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-600 animate-bounce"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-600 animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-600 animate-bounce [animation-delay:0.4s]"></span>
                  <span className="text-slate-500 font-medium italic">Gemini is structuring feedback...</span>
                </div>
              </div>
            )}
          </div>

          {/* Submit Row */}
          <div className="flex border-t border-slate-100">
            <textarea 
              id="chat-writer"
              className="flex-1 placeholder-slate-400 text-slate-800 font-medium text-xs p-4 resize-none outline-none focus:bg-slate-50/50 min-h-[50px] max-h-[100px] leading-relaxed"
              placeholder="Paste email content here, or message general talent queries..."
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleChatSend();
                }
              }}
            />
            <button 
              onClick={handleChatSend}
              className="px-5 bg-blue-600 text-white shrink-0 hover:bg-blue-700 font-sans font-bold flex items-center justify-center transition-all duration-200 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Dynamic Analyze Controls & Analysis stage loading display */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex gap-3">
              <button
                onClick={triggerRequirementsAnalysis}
                disabled={analyzing || (!fileContent && !inputText.trim())}
                className={`flex items-center gap-2 py-3 px-5 text-xs font-bold uppercase tracking-wider rounded-lg shadow-sm transition-all cursor-pointer transform active:translate-y-0.5
                  ${analyzing || (!fileContent && !inputText.trim())
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none border border-slate-200'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-md hover:from-blue-700 hover:to-indigo-700'}`}
              >
                {analyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
                Analyze Credentials
              </button>
            </div>
            
            <AnimatePresence>
              {extractedSpecs && (
                <motion.button 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onClick={() => onNavigate('match')}
                  className="flex items-center gap-1 bg-slate-900 border border-slate-800 text-white font-sans font-bold text-xs uppercase tracking-wider py-3 px-5 rounded-lg hover:bg-slate-800 transition-all cursor-pointer"
                >
                  Configure Matches
                  <ChevronRight className="w-4 h-4" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* Core progress meter */}
          <AnimatePresence>
            {analyzing && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="flex flex-col gap-2 mt-2"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                  <span className="font-semibold italic">{analysisStageName}</span>
                  <span>{analysisProgress}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-500" 
                    initial={{ width: '0%' }}
                    animate={{ width: `${analysisProgress}%` }}
                    transition={{ ease: 'easeInOut' }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Parsed Panel Results view */}
        <AnimatePresence>
          {extractedSpecs && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-blue-100 rounded-xl p-5 shadow-lg shadow-blue-50/40"
            >
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0"></span>
                <h4 className="font-sans font-bold text-slate-800 text-xs uppercase tracking-wider">
                  Extracted Requirements: "{extractedSpecs.extractedTitle}"
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Tech stacks */}
                <div className="flex flex-col gap-2 p-3 bg-slate-50 border border-slate-100 rounded-lg">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">Technologies</span>
                  <div className="flex flex-wrap gap-1.5">
                    {extractedSpecs.tagsTech.map((t, idx) => (
                      <span key={idx} className="bg-blue-50 border border-blue-100 text-blue-700 text-[11px] font-semibold font-mono rounded px-2 py-0.5">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Seniorities */}
                <div className="flex flex-col gap-2 p-3 bg-slate-50 border border-slate-100 rounded-lg">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">Seniority Markers</span>
                  <div className="flex flex-wrap gap-1.5">
                    {extractedSpecs.tagsExp.map((t, idx) => (
                      <span key={idx} className="bg-amber-50 border border-amber-100 text-amber-700 text-[11px] font-semibold font-mono rounded px-2 py-0.5">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Timelines */}
                <div className="flex flex-col gap-2 p-3 bg-slate-50 border border-slate-100 rounded-lg">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">Timelines & Scopes</span>
                  <div className="flex flex-wrap gap-1.5">
                    {extractedSpecs.tagsTime.map((t, idx) => (
                      <span key={idx} className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-[11px] font-semibold font-mono rounded px-2 py-0.5">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
