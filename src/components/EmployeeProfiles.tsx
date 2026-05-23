import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, ShieldAlert, Sparkles, Check, FileCheck2, GitBranch, Terminal, RefreshCw, PenTool, Save } from 'lucide-react';
import { Employee } from '../types';

interface EmployeeProfilesProps {
  token: string;
  employees: Employee[];
  currentUser: {
    id: string;
    name: string;
    email: string;
    role: 'employee' | 'manager';
  } | null;
  onRefresh: () => void;
  onToast: (msg: string) => void;
}

export default function EmployeeProfiles({
  token,
  employees,
  currentUser,
  onRefresh,
  onToast
}: EmployeeProfilesProps) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load current employee profile details for edit mode
  const currentEmpProfile = employees.find(e => e.email.toLowerCase() === currentUser?.email?.toLowerCase());

  // Edit fields
  const [editRoleTitle, setEditRoleTitle] = useState(currentEmpProfile?.roleTitle || 'Full-Stack Developer');
  const [editYearsExp, setEditYearsExp] = useState(currentEmpProfile?.yearsExp || 2);
  const [editLocation, setEditLocation] = useState(currentEmpProfile?.location || 'Bengaluru, IN');
  const [editAvailability, setEditAvailability] = useState(currentEmpProfile?.availability || 'Immediately available');
  const [editSkills, setEditSkills] = useState(currentEmpProfile?.skills.join(', ') || 'React, SQL, REST APIs');
  const [editCerts, setEditCerts] = useState(currentEmpProfile?.certifications.join(', ') || '');
  const [editTags, setEditTags] = useState(currentEmpProfile?.personalityTags.join(', ') || 'Collaborative, Fast learner');
  const [editBio, setEditBio] = useState(currentEmpProfile?.bio || '');

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const parsedSkills = editSkills.split(',').map(s=>s.trim()).filter(Boolean);
      const parsedCerts = editCerts.split(',').map(c=>c.trim()).filter(Boolean);
      const parsedTags = editTags.split(',').map(t=>t.trim()).filter(Boolean);

      const res = await fetch('/api/employees/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          roleTitle: editRoleTitle,
          yearsExp: Number(editYearsExp),
          location: editLocation,
          availability: editAvailability,
          skills: parsedSkills,
          certifications: parsedCerts,
          personalityTags: parsedTags,
          bio: editBio,
          utilization: currentEmpProfile?.utilization || 0
        })
      });

      const data = await res.json();
      if (res.ok) {
        onToast('✓ Your Talent profile has been successfully re-indexed in the vectors!');
        setEditing(false);
        onRefresh();
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      onToast(`⚠ Profile update erred: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">

      {/* If Employee, show profile management card */}
      {currentUser?.role === 'employee' && (
        <div className="bg-white border border-blue-200/90 rounded-2xl p-5 shadow-sm text-left">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex items-center justify-center w-10 h-10 bg-blue-100 text-blue-600 rounded-lg shrink-0">
                <PenTool className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-sans font-bold text-slate-800 text-sm">Empower Your AI Skill Profile</h3>
                <p className="text-xs text-slate-500 leading-normal mt-1">
                  Re-align, upskill, or change availability constraints. UTE Matching Engines dynamically index edits automatically.
                </p>
              </div>
            </div>
            <button
              onClick={() => setEditing(!editing)}
              className="flex items-center gap-1.5 self-start sm:self-center bg-blue-600 hover:bg-blue-700 text-white font-sans font-bold text-xs uppercase tracking-wider py-2 px-3.5 rounded-lg transition-transform cursor-pointer transform active:translate-y-0.5 shrink-0 shadow-sm"
            >
              {editing ? 'Collapse Updates' : 'Revise Skill Index'}
            </button>
          </div>

          <AnimatePresence>
            {editing && (
              <motion.form
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                onSubmit={handleUpdateProfile}
                className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-5 mt-5"
              >
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-widest leading-none">Job Title</label>
                  <input 
                    type="text" 
                    className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-800 font-medium p-2.5 rounded-lg outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                    value={editRoleTitle}
                    onChange={e => setEditRoleTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-widest leading-none">Years of Experience</label>
                  <input 
                    type="number" 
                    className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-800 font-medium p-2.5 rounded-lg outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                    value={editYearsExp}
                    onChange={e => setEditYearsExp(Number(e.target.value))}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-widest leading-none">Office Location</label>
                  <input 
                    type="text" 
                    className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-800 font-medium p-2.5 rounded-lg outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                    value={editLocation}
                    onChange={e => setEditLocation(e.target.value)}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-widest leading-none">Current Availability</label>
                  <input 
                    type="text" 
                    className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-800 font-medium p-2.5 rounded-lg outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                    value={editAvailability}
                    onChange={e => setEditAvailability(e.target.value)}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-widest leading-none">Skills (Comma-separated)</label>
                  <input 
                    type="text" 
                    className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-800 font-medium p-2.5 rounded-lg outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                    placeholder="React, Node.js, postgres, AWS"
                    value={editSkills}
                    onChange={e => setEditSkills(e.target.value)}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-widest leading-none">Certifications (Comma-separated)</label>
                  <input 
                    type="text" 
                    className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-800 font-medium p-2.5 rounded-lg outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                    placeholder="AWS Solutions Associate, Terraform Certification, GCP Expert"
                    value={editCerts}
                    onChange={e => setEditCerts(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-widest leading-none">Personality Traits (Comma-separated)</label>
                  <input 
                    type="text" 
                    className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-800 font-medium p-2.5 rounded-lg outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all"
                    placeholder="Fast learner, Collaborative, Detail-oriented"
                    value={editTags}
                    onChange={e => setEditTags(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-[10px] font-bold text-slate-700 uppercase tracking-widest leading-none">Professional Bio Summary</label>
                  <textarea 
                    className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-800 font-medium p-2.5 rounded-lg outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all h-[55px] resize-none"
                    placeholder="Tell matching engines your core programming priorities..."
                    value={editBio}
                    onChange={e => setEditBio(e.target.value)}
                  />
                </div>

                <div className="md:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-sans font-bold text-xs uppercase tracking-wider py-2.5 px-5 rounded-lg transition-all cursor-pointer transform active:translate-y-0.5"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? 'Index recalculating...' : 'Commit profile updates'}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

        </div>
      )}

      {/* Profiles list grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {employees.map((emp) => {
          
          return (
            <div 
              key={emp.id}
              className="bg-white border border-slate-200/90 rounded-xl p-5 hover:border-blue-500 shadow-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden flex flex-col text-left group"
            >
              {/* Profile Top bar accent */}
              <span className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>

              <div className="flex items-center gap-3.5 mb-4">
                <div className="flex items-center justify-center w-11 h-11 bg-slate-100 border border-slate-150 text-slate-700 font-sans font-extrabold text-sm rounded-lg shrink-0">
                  {emp.name.split(' ').map(n=>n[0]).join('')}
                </div>
                <div className="flex flex-col truncate min-w-0">
                  <h4 className="font-sans font-bold text-sm text-slate-800 truncate leading-normal">{emp.name}</h4>
                  <span className="text-[10px] text-slate-400 capitalize truncate">{emp.roleTitle}</span>
                </div>
              </div>

              {/* Commits / Sync tags indicators */}
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 mb-3.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
                <span>
                  {emp.commitsThisQuarter 
                    ? `GitHub Synced: ${emp.commitsThisQuarter} commits this quarter` 
                    : emp.ticketsClosed 
                      ? `Jira Synced: ${emp.ticketsClosed} tickets closed` 
                      : 'Sync Synced: Live organization graph active'}
                </span>
              </div>

              {/* Skills wrapper chips */}
              <div className="flex flex-wrap gap-1 mb-4 flex-1">
                {emp.skills.slice(0, 7).map((skill, i) => (
                  <span key={i} className="bg-slate-50 border border-slate-150 text-slate-600 text-[10px] font-mono font-medium rounded p-1 leading-none">
                    {skill}
                  </span>
                ))}
              </div>

              {/* Certifications wrap */}
              {emp.certifications.length > 0 && (
                <div className="flex items-center gap-1 mb-3.5 text-xs">
                  <FileCheck2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-[10px] truncate text-slate-500 font-medium italic">{emp.certifications[0]}</span>
                </div>
              )}

              {/* Utilization progress */}
              <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1.5 leading-none">
                <span>Utilization Rate</span>
                <span className={emp.utilization >= 80 ? 'text-red-500 font-semibold' : emp.utilization >= 50 ? 'text-blue-600 font-semibold' : 'text-emerald-600 font-semibold'}>
                  {emp.utilization}%
                </span>
              </div>
              <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${emp.utilization >= 80 ? 'bg-red-500' : emp.utilization >= 50 ? 'bg-blue-600' : 'bg-emerald-600'}`} 
                  style={{ width: `${emp.utilization}%` }} 
                />
              </div>

            </div>
          );
        })}

        {/* HRMS bulk import mock card */}
        <div 
          onClick={() => onToast('Secure handshaking initialized with main HR portal...')}
          className="flex flex-col items-center justify-center p-6 border border-dashed border-slate-300 rounded-xl bg-slate-50/50 hover:bg-slate-50 hover:border-slate-400 transition-colors cursor-pointer text-center min-h-[180px] group"
        >
          <span className="text-xl text-slate-400 group-hover:scale-110 duration-300 font-bold shrink-0 mb-2">+</span>
          <h4 className="font-sans font-bold text-xs text-slate-600">Import from ERP Portal</h4>
          <span className="text-[10px] text-slate-400 font-medium mt-1">Acquire whole division profiles bulk</span>
        </div>
      </div>

      {/* Bigger event log timeline */}
      <div className="bg-slate-950 text-white rounded-xl p-5 text-left border border-slate-900 shadow-md flex flex-col font-mono text-xs">
        <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-3 mb-3.5 flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-500 shrink-0" />
          Always-on Organization Webhook Feed
        </span>

        <div className="flex flex-col gap-3 max-h-[160px] overflow-y-auto">
          <div className="flex items-baseline gap-2 pb-2.5 border-b border-slate-900 leading-normal">
            <span className="text-[10px] text-emerald-500 shrink-0">[14:52:01]</span>
            <span className="text-slate-200">GitHub push hook: Arjun Kumar finished 'auth-node' branch. React proficiency upscaled to 0.94.</span>
          </div>
          <div className="flex items-baseline gap-2 pb-2.5 border-b border-slate-900 leading-normal">
            <span className="text-[10px] text-emerald-500 shrink-0">[14:15:32]</span>
            <span className="text-slate-200">Jira resolving hook: Shruti Pillai closed AWS billing migration task. Re-weighting cloud vectors...</span>
          </div>
          <div className="flex items-baseline gap-2 pb-2.5 border-b border-slate-900 leading-normal">
            <span className="text-[10px] text-emerald-500 shrink-0">[12:02:11]</span>
            <span className="text-slate-200">Confluence update: Priya Nair documented advanced dbt routines. Re-indexing data expertise matrices...</span>
          </div>
        </div>
      </div>

    </div>
  );
}
