// src/components/views/PlayView.jsx
import React, { useState } from 'react';
import { ArrowLeft, Volume2, VolumeX, Dices, User, Brain, Mic, Send, Zap } from 'lucide-react';
import Button from '../ui/Button';
import { formatMarkdown } from '../../utils';

const PlayView = ({ activeSession, activeCampaign, activeWorld, setActiveSessionId, ttsEnabled, setTtsEnabled, scrollRef, startListening, isListening, inputVal, setInputVal, askOracle, rollDice, generateNPC, addLog, handleSystemAction, isWaitingForAI }) => {
  const [activeSpeakerIds, setActiveSpeakerIds] = useState([]);
  const [autoReply, setAutoReply] = useState(true);

  const toggleSpeaker = (id) => {
    setActiveSpeakerIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleSend = () => {
    if (!inputVal.trim()) return;
    let speakers = "Unknown";
    if (activeSpeakerIds.length > 0) {
        speakers = activeSpeakerIds.map(id => {
            const char = activeWorld.characters.find(c => c.id === id);
            return char ? `${char.name} (${char.playerName})` : "Unknown";
        }).join(" & ");
    }
    
    const formattedMessage = `${speakers}: ${inputVal}`;
    askOracle(formattedMessage, autoReply); 
    setInputVal(""); 
  };

  const lastLog = activeSession.logs[activeSession.logs.length - 1];
  const suggestedRoll = lastLog?.text?.match(/(?:roll|check|save|attack|initiative).*?(?:d(\d+)|melee|ranged)/i);
  let suggestDieSize = 20; 
  if (suggestedRoll) {
      if (suggestedRoll[1]) suggestDieSize = parseInt(suggestedRoll[1]);
  } else if (/(?:roll|check|save|attack|initiative)/i.test(lastLog?.text || "")) {
      suggestDieSize = 20; 
  }
  const showSuggestion = /(?:roll|check|save|attack|initiative)/i.test(lastLog?.text || "");

  return (
    <div className="flex flex-col h-full gap-4">
      <div className="flex justify-between items-center bg-[#0a402d] p-3 rounded-[10px] border border-[#1d532a]">
        <div className="flex items-center gap-3"><Button variant="ghost" onClick={() => setActiveSessionId(null)} className="!p-1 h-8 w-8"><ArrowLeft className="w-5 h-5"/></Button><div><div className="font-bold text-white">{activeSession.name}</div><div className="text-xs text-[#ffffff]/70">{activeCampaign.name}</div></div></div>
        <button onClick={() => setTtsEnabled(!ttsEnabled)} className={`p-2 rounded-[10px] ${ttsEnabled ? 'bg-[#16a34a] text-white' : 'text-[#ffffff]/70'}`}>{ttsEnabled ? <Volume2 className="w-4 h-4"/> : <VolumeX className="w-4 h-4"/>}</button>
      </div>
      <div ref={scrollRef} className="flex-1 bg-[#0a402d] rounded-[10px] border border-[#1d532a] p-4 overflow-y-auto space-y-4 shadow-inner">
        {activeSession.logs.filter(log => !log.hidden).map((log) => {
           // Mapping system messages to Game Master for immersion
           let displayName = log.type === 'ai' ? 'Game Master' : log.type === 'system' ? 'Game Master' : 'Unknown';
           let displayMsg = log.text;
           if (log.type === 'user') {
               const colonIdx = log.text.indexOf(':');
               if (colonIdx > -1) {
                   displayName = log.text.substring(0, colonIdx);
                   displayMsg = log.text.substring(colonIdx + 1).trim();
               }
           }
           return (
             <div key={log.id} className={`flex flex-col ${log.type === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm sm:text-base ${log.type === 'user' ? 'bg-[#16a34a] text-white rounded-br-none shadow-md' : log.type === 'system' ? 'bg-[#1d532a] border border-[#16a34a]/30 text-[#ffffff]/90 whitespace-pre-wrap' : log.type === 'dice' ? 'bg-[#08271c] border border-[#16a34a]/50 text-[#16a34a] text-center w-full font-mono py-2' : 'bg-[#1d532a] text-[#e2e8f0] rounded-bl-none shadow-md'}`}>
                   <div className="flex justify-between items-center mb-1 gap-4 opacity-50 text-xs uppercase font-bold tracking-wider"><span>{displayName}</span></div>
                   <div className="whitespace-pre-wrap leading-relaxed">{formatMarkdown(displayMsg)}</div>
                </div>
             </div>
           );
        })}
        {isWaitingForAI && (
            <div className="flex items-start">
                 <div className="bg-[#1d532a] text-white rounded-2xl rounded-bl-none px-4 py-3 text-sm flex gap-1 items-center">
                    <div className="w-2 h-2 bg-[#16a34a] rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                    <div className="w-2 h-2 bg-[#16a34a] rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                    <div className="w-2 h-2 bg-[#16a34a] rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                 </div>
            </div>
        )}
      </div>
      {showSuggestion && (
        <div className="flex justify-center -mt-2 mb-2 z-10">
           <button onClick={() => handleSystemAction("roll", { sides: suggestDieSize, speakers: activeSpeakerIds })} className="bg-[#16a34a] hover:bg-[#15803d] transition-colors text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-lg animate-bounce flex items-center gap-2 border border-white/20"><Dices className="w-4 h-4" /> Roll D{suggestDieSize}</button>
        </div>
      )}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {activeWorld.characters.map(char => (
          <button key={char.id} onClick={() => toggleSpeaker(char.id)} className={`px-3 py-1 rounded-full text-xs font-bold border transition-all whitespace-nowrap flex items-center gap-1 ${activeSpeakerIds.includes(char.id) ? 'bg-[#16a34a] text-white border-[#16a34a] shadow-md shadow-green-900/40' : 'bg-[#1d532a] text-[#ffffff]/70 border-[#0a402d] hover:border-[#16a34a]'}`}><User className="w-3 h-3" />{char.name}</button>
        ))}
      </div>
      <div className="bg-[#0a402d] p-2 rounded-[10px] border border-[#1d532a] flex gap-2 items-center shadow-lg">
        <button onClick={() => setAutoReply(!autoReply)} className={`p-2 rounded-[10px] transition-colors ${autoReply ? 'bg-[#16a34a]/20 text-[#16a34a]' : 'text-[#ffffff]/30 hover:text-white'}`} title={autoReply ? "GM Auto-Reply ON" : "GM Auto-Reply OFF (Set Scene)"}><Brain className="w-5 h-5" /></button>
        <button onClick={startListening} className={`p-2 rounded-[10px] transition-all ${isListening ? 'bg-red-500 animate-pulse text-white shadow-lg shadow-red-500/50' : 'text-[#ffffff]/70 hover:bg-[#1d532a] hover:text-white'}`}><Mic className="w-5 h-5" /></button>
        <input type="text" value={inputVal} autoComplete="off" spellCheck="false" data-gramm="false" onChange={(e) => setInputVal(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder={activeSpeakerIds.length > 0 ? "What do they do?" : "Select characters first..."} className="flex-1 bg-transparent border-none text-white focus:ring-0 focus:outline-none placeholder:text-slate-500" />
        <Button onClick={handleSend} disabled={activeSpeakerIds.length === 0} className="!px-3 !py-1.5"><Send className="w-5 h-5"/></Button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <Button onClick={() => handleSystemAction("roll", { sides: 20, speakers: activeSpeakerIds })} variant="secondary" className="text-sm"><Dices className="w-4 h-4"/> D20</Button>
        <Button onClick={() => handleSystemAction("roll", { sides: 6, speakers: activeSpeakerIds })} variant="secondary" className="text-sm"><Dices className="w-4 h-4"/> D6</Button>
        <Button onClick={() => handleSystemAction("npc")} variant="outline" className="text-sm"><User className="w-4 h-4"/> NPC</Button>
        <Button onClick={() => handleSystemAction("twist")} variant="outline" className="text-sm"><Zap className="w-4 h-4"/> Twist</Button>
      </div>
    </div>
  );
};

export default PlayView;
