// src/components/views/CharacterView.jsx
import React, { useState } from 'react';
import { User, Plus, ArrowRight, Zap, Trash2, RefreshCw, AlertTriangle } from 'lucide-react';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { generateRandomChar } from '../../utils';

const CharacterView = ({ activeWorld, updateWorld, characters, activeCharIndex, setActiveCharIndex, setActiveTab }) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  if (!activeWorld) return <div className="flex-1 flex flex-col items-center justify-center text-green-500">Please select a world first.</div>;
  const activeChar = activeWorld.characters[activeCharIndex];
  const updateActiveChar = (updates) => updateWorld(activeWorld.id, w => ({...w, characters: w.characters.map((c, i) => i === activeCharIndex ? { ...c, ...updates } : c)}));
  
  const randomiseActiveCharacter = () => {
    if (!activeChar) return;
    const randomChar = generateRandomChar(activeChar.id);
    randomChar.playerName = activeChar.playerName; 
    updateActiveChar(randomChar);
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    if (!activeChar) return;
    updateWorld(activeWorld.id, w => ({
        ...w, 
        characters: w.characters.filter((_, i) => i !== activeCharIndex)
    }));
    setActiveCharIndex(Math.max(0, activeCharIndex - 1));
    setShowDeleteConfirm(false);
  };

  // Safe accessor for legacy characters that only have 'name'
  const safeFirstName = activeChar?.firstName ?? (activeChar?.name ? activeChar.name.split(' ')[0] : "");
  const safeLastName = activeChar?.lastName ?? (activeChar?.name ? activeChar.name.split(' ').slice(1).join(' ') : "");

  const getStatDescription = (statName) => {
    const map = {
      "Strength": "Physicality, Durability, Resolve",
      "Skill": "Agility, Precision, Technique",
      "Brains": "Reasoning, Awareness, Persuasion"
    };
    return map[statName];
  };

  const renderSimpleSheet = () => (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
       
       <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1"><label className="text-xs font-bold text-[#16a34a] uppercase">Character First Name</label><input className="w-full bg-[#1d532a] border border-[#0a402d] rounded-[10px] p-2 text-white outline-none focus:border-[#16a34a]" value={safeFirstName} onChange={(e) => { const newFirst = e.target.value; const currentLast = activeChar.lastName ?? (activeChar.name ? activeChar.name.split(' ')[0] : ""); updateActiveChar({ firstName: newFirst, lastName: currentLast, name: `${newFirst} ${currentLast}`.trim() }); }} placeholder="First" autoComplete="off" spellCheck="false" /></div>
          <div className="space-y-1"><label className="text-xs font-bold text-[#16a34a] uppercase">Character Second Name</label><input className="w-full bg-[#1d532a] border border-[#0a402d] rounded-[10px] p-2 text-white outline-none focus:border-[#16a34a]" value={safeLastName} onChange={(e) => { const newLast = e.target.value; const currentFirst = activeChar.firstName ?? (activeChar.name ? activeChar.name.split(' ')[0] : ""); updateActiveChar({ firstName: currentFirst, lastName: newLast, name: `${currentFirst} ${newLast}`.trim() }); }} placeholder="Last" autoComplete="off" spellCheck="false" /></div>
          <div className="space-y-1 col-span-2">
              <label className="text-[10px] uppercase font-bold text-[#16a34a]">Character Concept</label>
              <input className="w-full bg-[#1d532a] border border-[#0a402d] rounded-[10px] p-2 text-white focus:border-[#16a34a] outline-none placeholder-[#ffffff]/50" value={activeChar.concept || ""} onChange={(e) => updateActiveChar({ concept: e.target.value })} autoComplete="off" spellCheck="false" />
          </div>
       </div>

       <div className="grid grid-cols-2 gap-4">
          <Card title="Stats" icon={Zap}>
              <div className="space-y-2">{Object.entries(activeChar.stats).map(([k, v]) => (
                <div key={k} className="bg-[#08271c]/50 p-2 rounded-[10px] flex flex-col gap-1">
                  <div className="flex justify-between items-center">
                      <input className="bg-transparent text-[#ffffff] font-bold w-1/2 outline-none" value={k} onChange={(e) => {const ns = {...activeChar.stats}; delete ns[k]; ns[e.target.value] = v; updateActiveChar({stats: ns})}} autoComplete="off" />
                      <input type="number" className="bg-[#1d532a] rounded-[10px] w-12 text-center text-white outline-none" value={v} onChange={(e) => updateActiveChar({stats: {...activeChar.stats, [k]: parseInt(e.target.value)}})} autoComplete="off" />
                  </div>
                  {getStatDescription(k) && <div className="text-[10px] text-[#ffffff]/50 italic">{getStatDescription(k)}</div>}
                </div>
              ))}</div>
          </Card>
          <div className="space-y-4">
              <div className="bg-[#0a402d] border border-[#0a402d] p-4 rounded-[10px] text-center">
                <div className="text-xs text-[#16a34a] uppercase mb-2">Health</div>
                <div className="flex items-center justify-center gap-2"><button onClick={() => updateActiveChar({ hp: Math.max(0, activeChar.hp - 1) })} className="w-8 h-8 rounded bg-red-900/50 hover:bg-red-800 text-red-200">-</button><div className="flex flex-col w-12"><span className="text-2xl font-bold text-white">{activeChar.hp}</span><span className="text-[10px] text-[#16a34a]">/{activeChar.maxHp}</span></div><button onClick={() => updateActiveChar({ hp: Math.min(activeChar.maxHp, activeChar.hp + 1) })} className="w-8 h-8 rounded bg-emerald-900/50 hover:bg-emerald-800 text-green-200">+</button></div>
              </div>
              <div className="bg-[#0a402d] p-2 rounded-[10px] border border-[#0a402d]">
                 <label className="text-[10px] uppercase font-bold text-[#16a34a] block mb-1">Inventory</label>
                 <div className="space-y-1">{(activeChar.inventory || []).map((item, i) => (<div key={i} className="flex gap-2"><input className="w-full bg-transparent text-green-200 text-sm border-b border-[#0a402d] outline-none" value={item} onChange={(e) => {const n = [...activeChar.inventory]; n[i] = e.target.value; updateActiveChar({inventory:n})}} autoComplete="off" /><button onClick={() => {const n = activeChar.inventory.filter((_,x)=>x!==i); updateActiveChar({inventory:n})}}><Trash2 className="w-3 h-3 text-[#16a34a] hover:text-red-400"/></button></div>))}</div>
                 <button className="text-xs text-[#16a34a] mt-2 flex items-center gap-1" onClick={() => updateActiveChar({ inventory: [...(activeChar.inventory || []), "New Item"] })}><Plus className="w-3 h-3" /> Add Item</button>
              </div>
          </div>
       </div>
       <div className="bg-[#0a402d] p-2 rounded-[10px] border border-[#0a402d]"><label className="text-[10px] uppercase font-bold text-[#16a34a] block mb-1">Notes</label><textarea className="w-full bg-transparent text-[#ffffff]/80 text-sm outline-none resize-none min-h-[100px]" value={activeChar.notes || ""} onChange={(e) => updateActiveChar({ notes: e.target.value })} spellCheck="false" data-gramm="false" /></div>
    </div>
  );

  return (
    <div className="h-full flex flex-col gap-4">
      <div>
        <h2 className="text-2xl font-bold text-white">Party Roster</h2>
        <p className="text-[#16a34a] text-sm">Add/Edit Characters</p>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-[#16a34a]/30 scrollbar-hide min-h-[50px] items-end">
        {characters.map((char, idx) => (
          <button key={char.id} onClick={() => setActiveCharIndex(idx)} className={`flex items-center gap-2 px-4 py-2 rounded-t-lg border-b-2 whitespace-nowrap transition-colors ${activeCharIndex === idx ? 'border-[#16a34a] bg-[#16a34a]/10 text-[#16a34a]' : 'border-transparent text-[#ffffff]/50 hover:text-white hover:bg-[#1d532a]'}`}>
            <User className="w-4 h-4" /> {char.name || "Unnamed"}
          </button>
        ))}
        {/* Automatically create SIMPLE characters */}
        <button onClick={() => { 
            const newChar = generateRandomChar(null);
            updateWorld(activeWorld.id, w => ({...w, characters: [...w.characters, newChar]}));
            setActiveCharIndex(characters.length);
        }} className="flex items-center gap-2 px-3 py-2 rounded-lg text-[#16a34a] hover:text-white hover:bg-[#1d532a] transition-colors ml-2"><Plus className="w-5 h-5" /></button>
        {characters.length > 0 && (
           <button onClick={() => setActiveTab('campaigns')} className="flex items-center gap-2 px-3 py-2 rounded-lg text-[#16a34a] hover:text-white hover:bg-[#1d532a] transition-colors ml-auto" title="Continue to Adventure"><ArrowRight className="w-5 h-5" /></button>
        )}
      </div>
      {activeChar ? (
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
           <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0a402d] p-3 rounded-[10px] border border-[#1d532a]">
             <div className="flex-1 min-w-[200px]">
                <label className="text-[10px] font-bold text-[#16a34a] uppercase block mb-1">Player Name</label>
                <input className="w-full bg-[#1d532a] border border-[#0a402d] rounded-[10px] p-2 text-white outline-none focus:border-[#16a34a]" value={activeChar.playerName || ""} onChange={(e) => updateActiveChar({ playerName: e.target.value })} placeholder="Player Name" autoComplete="off" spellCheck="false" />
             </div>
             <div className="flex items-center gap-2 mt-2 sm:mt-0">
               <Button onClick={randomiseActiveCharacter} variant="secondary" className="!py-1 !text-xs !px-3" title="Randomise Stats"><RefreshCw className="w-3 h-3" /> Randomise</Button>
               <button onClick={handleDeleteClick} className="p-2 text-slate-600 hover:text-red-400 bg-[#1d532a] rounded-[10px] border border-[#0a402d] hover:border-red-900 transition-colors"><Trash2 className="w-4 h-4 pointer-events-none" /></button>
             </div>
           </div>
           
           <div className="min-h-[300px]">
             {renderSimpleSheet()}
           </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-[#16a34a]">No characters. Click + to add one.</div>
      )}

      {showDeleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-[#0a402d] border border-red-500 p-6 rounded-[10px] shadow-2xl w-full max-w-md animate-in zoom-in duration-200">
              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-12 h-12 bg-red-900/30 rounded-full flex items-center justify-center mb-4"><AlertTriangle className="w-6 h-6 text-red-500"/></div>
                <h3 className="text-xl font-bold text-white">Retire Character?</h3>
                <p className="text-[#ffffff]/70 text-sm mt-2">Are you sure you want to delete <strong>{activeChar?.name}</strong>? This cannot be undone.</p>
              </div>
              <div className="flex gap-2 justify-center">
                <Button variant="ghost" onClick={() => setShowDeleteConfirm(false)}>Cancel</Button>
                <Button variant="danger" onClick={confirmDelete}>Delete Forever</Button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
};

export default CharacterView;
