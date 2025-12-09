// src/components/views/DashboardView.jsx
import React, { useState } from 'react';
import { Globe, Edit2, Trash2, Check } from 'lucide-react';
import Button from '../ui/Button';

const DashboardView = ({ worlds, activeWorldId, setActiveWorldId, createWorld, setActiveTab, openCreateWorldModal, setWorlds, setDeleteWorldId, setShowDeleteWorldModal, updateWorld }) => {
  const [editingWorldId, setEditingWorldId] = useState(null);
  const [tempWorldName, setTempWorldName] = useState("");

  return (
    <div className="h-full overflow-y-auto pr-2 pb-24">
      <div className="mb-8 flex justify-between items-center">
        <div><h2 className="text-3xl font-bold text-white mb-2">Universe Manager</h2><p className="text-[#ffffff]/70">Select a World to manage its campaigns and characters.</p></div>
        <Button onClick={openCreateWorldModal}><Globe className="w-4 h-4"/> Create World</Button>
      </div>
      {worlds.length === 0 && (
        <div className="flex flex-col items-center justify-center p-12 bg-[#0a402d]/50 border-2 border-dashed border-[#1d532a] rounded-[10px] text-center animate-in fade-in zoom-in duration-500">
           <div className="w-20 h-20 bg-[#1d532a] rounded-full flex items-center justify-center mb-6"><Globe className="w-10 h-10 text-[#16a34a]" /></div>
           <h3 className="text-2xl font-bold text-white mb-2">No Worlds Found</h3>
           <p className="text-[#ffffff]/70 max-w-md mb-8">You haven't created any worlds yet. Start by creating a universe to hold your campaigns, characters, and maps.</p>
           <Button onClick={openCreateWorldModal} className="px-8 py-3 text-lg">Create Your First World</Button>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {worlds.map(w => (
          <div key={w.id} onClick={() => setActiveWorldId(w.id)} className={`p-6 rounded-[10px] border transition-all cursor-pointer relative group ${w.id === activeWorldId ? 'bg-[#0a402d] border-[#16a34a] ring-1 ring-[#16a34a]/50 shadow-lg shadow-green-900/40' : 'bg-[#0a402d]/50 border-[#1d532a] hover:bg-[#0a402d]'}`}>
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-[10px] ${w.id === activeWorldId ? 'bg-[#16a34a] text-white' : 'bg-[#1d532a] text-[#16a34a]'}`}><Globe className="w-6 h-6" /></div>
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                <button onClick={() => { setEditingWorldId(w.id); setTempWorldName(w.name); }} className="text-[#ffffff]/70 hover:text-white p-1"><Edit2 className="w-4 h-4"/></button>
                <button onClick={() => { setDeleteWorldId(w.id); setShowDeleteWorldModal(true); }} className="text-[#ffffff]/50 hover:text-red-400 p-1"><Trash2 className="w-4 h-4"/></button>
              </div>
            </div>
            
            {editingWorldId === w.id ? (
              <div className="flex items-center gap-2 mb-2" onClick={e => e.stopPropagation()}>
                  <input autoFocus autoComplete="off" spellCheck="false" value={tempWorldName} onChange={e => setTempWorldName(e.target.value)} className="bg-[#1d532a] border border-[#16a34a] rounded-[10px] px-2 py-1 text-white w-full focus:outline-none" onKeyDown={e => { if(e.key === 'Enter') { updateWorld(w.id, world => ({...world, name: tempWorldName})); setEditingWorldId(null); }}}/>
                  <button onClick={() => { updateWorld(w.id, world => ({...world, name: tempWorldName})); setEditingWorldId(null); }} className="text-[#16a34a] hover:text-[#16a34a]/80"><Check className="w-4 h-4"/></button>
              </div>
            ) : (
              <h3 className="text-xl font-bold text-white mb-1 truncate">{w.name}</h3>
            )}

            <div className="text-sm text-[#ffffff]/70 space-y-1"><p>{w.campaigns.length} Campaigns</p><p>{w.characters.length} Global Characters</p><div className="flex justify-between"><span>{new Date(w.lastPlayed).toLocaleDateString()}</span><span className="uppercase text-[10px] bg-[#1d532a] px-1 rounded">QuestEngine</span></div></div>
            {w.id === activeWorldId && (<div className="mt-4 pt-4 border-t border-indigo-500/20 flex gap-2"><Button onClick={(e) => { e.stopPropagation(); setActiveTab('overview'); }} className="flex-1 text-sm !py-1">Enter World</Button></div>)}
            
            {/* Active Indicator */}
            {w.id === activeWorldId && <span className="absolute top-4 right-4 text-xs font-bold bg-[#16a34a]/20 text-[#16a34a] px-2 py-1 rounded pointer-events-none">Active</span>}
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardView;
