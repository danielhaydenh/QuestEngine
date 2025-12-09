// src/components/views/CampaignManagerView.jsx
import React, { useState } from 'react';
import { ArrowLeft, BookOpen, Plus, FileText, Calendar, Trash2, ChevronRight, Edit2, Check } from 'lucide-react';
import Button from '../ui/Button';
import PlayView from './PlayView';

const CampaignManagerView = ({ activeWorld, activeSessionId, activeSession, activeCampaignId, activeCampaign, setActiveCampaignId, setActiveSessionId, createSession, deleteSession, setActiveTab, playViewProps, updateWorld }) => {
  const [editingCampId, setEditingCampId] = useState(null);
  const [tempCampName, setTempCampName] = useState("");

  if (!activeWorld) return <div className="p-8 text-center text-[#ffffff]/50">Please select a world from the dashboard first.</div>;
  if (activeSessionId && activeSession) return <PlayView {...playViewProps} activeWorld={activeWorld} activeSession={activeSession} activeCampaignId={activeCampaignId} activeCampaign={activeCampaign} setActiveSessionId={setActiveSessionId} />;
  
  if (activeCampaignId && activeCampaign) return (
    <div className="h-full flex flex-col max-w-3xl mx-auto pb-24">
      <div className="mb-6"><Button variant="ghost" onClick={() => setActiveCampaignId(null)} className="pl-0 mb-2 text-[#ffffff]/70 hover:text-white"><ArrowLeft className="w-4 h-4" /> Back to Campaigns</Button><h2 className="text-3xl font-bold text-white flex items-center gap-3"><BookOpen className="w-8 h-8 text-[#16a34a]"/> {activeCampaign.name}</h2><div className="text-[#ffffff]/70 text-sm mt-1 flex gap-4"><span>{activeCampaign.params.genre}</span><span>•</span><span>{activeCampaign.params.tone}</span></div></div>
      <div className="flex justify-between items-center mb-4"><h3 className="text-lg font-bold text-white">Session Logs</h3><Button onClick={() => createSession(activeCampaign.id)} variant="secondary" className="text-sm"><Plus className="w-4 h-4" /> New Session</Button></div>
      <div className="space-y-3">{activeCampaign.sessions.map(s => (<div key={s.id} onClick={() => setActiveSessionId(s.id)} className="group bg-[#0a402d] hover:bg-[#1d532a] border border-[#1d532a] p-4 rounded-[10px] cursor-pointer transition-all flex justify-between items-center"><div className="flex items-center gap-4"><div className="w-10 h-10 rounded-full bg-[#16a34a]/20 text-[#16a34a] flex items-center justify-center"><FileText className="w-5 h-5" /></div><div><div className="font-bold text-white">{s.name}</div><div className="text-xs text-[#ffffff]/70 flex gap-3"><span className="flex items-center gap-1"><Calendar className="w-3 h-3"/> {new Date(s.date).toLocaleDateString()}</span><span>{s.logs.length} Log Entries</span></div></div></div><div className="flex items-center gap-2"><Button variant="ghost" className="opacity-0 group-hover:opacity-100" onClick={(e) => { e.stopPropagation(); deleteSession(activeCampaign.id, s.id); }}><Trash2 className="w-4 h-4 text-red-400" /></Button><ChevronRight className="text-[#16a34a]" /></div></div>))} {activeCampaign.sessions.length === 0 && (<div className="text-center p-8 border-2 border-dashed border-[#1d532a] rounded-[10px] text-[#ffffff]/50">No sessions yet. Start a new one!</div>)}</div>
    </div>
  );
  return (
    <div className="h-full flex flex-col max-w-4xl mx-auto pb-24">
      <div className="mb-6 flex justify-between items-end"><div><h2 className="text-3xl font-bold text-white mb-2">Campaigns</h2><p className="text-[#ffffff]/70">Adventures in <strong>{activeWorld.name}</strong></p></div><Button onClick={() => setActiveTab('campaign-gen')}><Plus className="w-4 h-4" /> New Campaign</Button></div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{activeWorld.campaigns.map(c => (
        <div key={c.id} onClick={() => setActiveCampaignId(c.id)} className="group bg-[#0a402d] hover:bg-[#1d532a] border border-[#1d532a] p-6 rounded-[10px] cursor-pointer transition-all hover:border-[#16a34a]/50">
           <div className="flex justify-between items-start mb-4">
             <BookOpen className="w-8 h-8 text-[#16a34a]" />
             <div className="flex items-center gap-2">
                <div className="bg-[#16a34a]/20 text-[#16a34a] text-xs px-2 py-1 rounded font-bold uppercase">{c.params.genre}</div>
                <button onClick={(e) => { e.stopPropagation(); setEditingCampId(c.id); setTempCampName(c.name); }} className="p-1 text-[#ffffff]/50 hover:text-white opacity-0 group-hover:opacity-100"><Edit2 className="w-4 h-4" /></button>
             </div>
           </div>
           {editingCampId === c.id ? (
             <div className="flex items-center gap-2 mb-2" onClick={e => e.stopPropagation()}>
               <input value={tempCampName} onChange={e => setTempCampName(e.target.value)} className="bg-[#1d532a] border border-[#16a34a] rounded-[10px] px-2 py-1 text-white w-full focus:outline-none" autoFocus autoComplete="off" spellCheck="false" />
               <button onClick={() => { updateWorld(activeWorld.id, w => ({ ...w, campaigns: w.campaigns.map(cam => cam.id === c.id ? { ...cam, name: tempCampName } : cam) })); setEditingCampId(null); }} className="text-[#16a34a] hover:text-[#16a34a]/80"><Check className="w-4 h-4" /></button>
             </div>
           ) : ( <h3 className="text-xl font-bold text-white mb-2">{c.name}</h3> )}
           <p className="text-sm text-[#ffffff]/70 line-clamp-2 mb-4">{c.params.theme} in {c.params.setting}</p>
           <div className="flex items-center justify-between text-xs text-[#ffffff]/50 pt-4 border-t border-[#1d532a]"><span>{c.sessions.length} Sessions</span><span className="group-hover:text-[#16a34a] transition-colors flex items-center gap-1">Open <ChevronRight className="w-3 h-3"/></span></div>
        </div>
      ))} {activeWorld.campaigns.length === 0 && (<div className="col-span-full text-center p-12 bg-[#0a402d]/30 rounded-[10px] border border-dashed border-[#1d532a]"><BookOpen className="w-12 h-12 text-[#1d532a] mx-auto mb-4" /><h3 className="text-lg font-bold text-[#ffffff]/70">No Campaigns Found</h3><p className="text-[#ffffff]/50 mb-6">This world is empty. Start your first adventure.</p><Button onClick={() => setActiveTab('campaign-gen')} variant="outline">Create Campaign</Button></div>)}</div>
    </div>
  );
};

export default CampaignManagerView;
