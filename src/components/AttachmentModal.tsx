import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, Mail, X, CheckCircle2 } from 'lucide-react';

interface AttachmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (content: string, filename?: string) => void;
  onToast: (msg: string) => void;
}

export default function AttachmentModal({ isOpen, onClose, onConfirm, onToast }: AttachmentModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [fileContent, setFileContent] = useState<string>('');
  const [emailContent, setEmailContent] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'file' | 'email'>('file');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Handle file selections
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) processSelectedFile(selected);
  };

  const processSelectedFile = (selected: File) => {
    setFile(selected);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setFileContent(text || '');
      onToast(`✓ File "${selected.name}" processed successfully!`);
    };
    reader.readAsText(selected);
  };

  const triggerClickFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const selected = e.dataTransfer.files?.[0];
    if (selected) processSelectedFile(selected);
  };

  const handleConfirm = () => {
    if (activeTab === 'file' && fileContent) {
      onConfirm(`[Uploaded Document: ${file?.name}]\n\n${fileContent}`, file?.name);
    } else if (activeTab === 'email' && emailContent) {
      onConfirm(`[Pasted Email Requirements]\n\n${emailContent}`);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-white rounded-2xl shadow-xl w-full max-w-xl overflow-hidden flex flex-col"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <h2 className="text-lg font-bold text-slate-800 font-sans tracking-tight">Attach Requirements</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-6">
          
          {/* Tab Selector */}
          <div className="flex items-center gap-2 border border-slate-200 rounded-lg p-1 bg-slate-50">
            <button 
              onClick={() => setActiveTab('file')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-md transition-colors ${activeTab === 'file' ? 'bg-white text-brand-royal shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <FileText className="w-4 h-4" />
              Project Abstract (File)
            </button>
            <button 
              onClick={() => setActiveTab('email')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-md transition-colors ${activeTab === 'email' ? 'bg-white text-emerald-600 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Mail className="w-4 h-4" />
              Recruitment Email (Text)
            </button>
          </div>

          {/* Content Area */}
          <div className="min-h-[200px]">
            {activeTab === 'file' ? (
              <div 
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={triggerClickFileInput}
                className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 h-full
                  ${file ? 'border-blue-500 bg-blue-50/30' : 'border-slate-200 hover:border-blue-400 hover:bg-blue-50/50'}`}
              >
                <input 
                  ref={fileInputRef}
                  type="file" 
                  accept=".txt,.pdf,.doc,.docx,.md"
                  onChange={handleFileChange}
                  className="hidden" 
                />
                
                {file ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="flex items-center justify-center w-12 h-12 bg-blue-600 text-white rounded-full shadow-md">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-sans font-bold text-slate-800 text-sm">{file.name}</h3>
                      <p className="text-xs text-slate-500 mt-1">{(file.size / 1024).toFixed(1)} KB loaded successfully</p>
                    </div>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setFile(null); setFileContent(''); }}
                      className="text-xs text-blue-600 hover:text-blue-800 font-bold mt-2 underline"
                    >
                      Choose a different file
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-center w-14 h-14 bg-blue-100 text-blue-600 rounded-xl mb-4">
                      <FileText className="w-7 h-7" />
                    </div>
                    <h3 className="font-sans font-bold text-slate-800 text-base">Upload Project Abstract</h3>
                    <p className="text-sm text-slate-500 mt-2 max-w-[250px]">Drag & drop pdf, txt, or markdown specs file here, or click to browse</p>
                  </>
                )}
              </div>
            ) : (
              <div className="h-full flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-700">Paste Email Content</label>
                <textarea 
                  value={emailContent}
                  onChange={(e) => setEmailContent(e.target.value)}
                  placeholder="Paste the raw text of the client requirement email here..."
                  className="flex-1 w-full p-4 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none"
                />
              </div>
            )}
          </div>

        </div>

        <div className="border-t border-slate-100 p-4 bg-slate-50 flex justify-end gap-3 rounded-b-2xl">
          <button 
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleConfirm}
            disabled={(activeTab === 'file' && !file) || (activeTab === 'email' && !emailContent.trim())}
            className="px-6 py-2.5 text-sm font-bold text-white bg-brand-royal hover:bg-brand-royal/90 rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Attach & Continue
          </button>
        </div>
      </motion.div>
    </div>
  );
}
