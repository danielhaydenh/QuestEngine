// src/components/views/CampaignGenView.jsx
import React from 'react';
import { ArrowLeft, GraduationCap, ChevronDown, RefreshCw, Sparkles } from 'lucide-react';
import Button from '../ui/Button';
import { CAMPAIGN_GENRES, CAMPAIGN_TONES, CAMPAIGN_SETTINGS, CAMPAIGN_THEMES } from '../../data';

const CampaignGenView = ({ activeWorld, setActiveTab, genParams, setGenParams, createCampaign }) => (
  <div className="h-full overflow-y-auto pr-2 flex flex-col items-center justify-center max-w-2xl mx-auto pb-24">
    <div className="w-full mb-6"><Button onClick={() => setActiveTab('campaigns')} variant="ghost" className="mb-4 pl-0"><ArrowLeft className="w-4 h-4" /> Back to List</Button><h2 className="text-3xl font-bold text-white mb-2">Campaign Architect</h2><p className="text-[#ffffff]/70">Design a new adventure for <strong>{activeWorld?.name}</strong></p></div>
    <div className="w-full bg-[#0a402d] p-6 rounded-[10px] border border-[#1d532a] space-y-6 shadow-xl">
      <div className="bg-[#1d532a] p-4 rounded-[10px] border border-[#16a34a]/30 mb-6"><label className="text-xs font-bold text-[#16a34a] uppercase mb-2 block flex items-center gap-2"><GraduationCap className="w-4 h-4" /> Player Experience</label><div className="flex gap-2">{["Beginner", "Veteran"].map(exp => (<button key={exp} onClick={() => setGenParams({...genParams, experience: exp})} className={`flex-1 py-3 px-4 rounded-[10px] border transition-all text-sm font-bold ${genParams.experience === exp ? "bg-[#16a34a] border-[#16a34a] text-white" : "bg-[#08271c] border-[#1d532a] text-[#ffffff]/70"}`}>{exp}</button>))}</div></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {Object.entries({ Genre: CAMPAIGN_GENRES, Tone: CAMPAIGN_TONES, Setting: CAMPAIGN_SETTINGS, Theme: CAMPAIGN_THEMES }).map(([label, options]) => (
            <div key={label} className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">{label}</label>
                <div className="relative group">
                    <input 
                        type="text"
                        className="w-full bg-[#08271c] border border-[#1d532a] rounded-[10px] p-3 pr-10 text-white outline-none focus:border-[#16a34a] placeholder-[#ffffff]/30 transition-all"
                        value={genParams[label.toLowerCase()]}
                        onChange={e => setGenParams({...genParams, [label.toLowerCase()]: e.target.value})}
                        placeholder={`Custom ${label}...`}
                        autoComplete="off"
                        spellCheck="false"
                    />
                    <div className="absolute right-0 top-0 bottom-0 w-10 flex items-center justify-center border-l border-[#1d532a] hover:bg-[#1d532a] cursor-pointer rounded-r-[10px] transition-colors">
                        <ChevronDown className="w-4 h-4 text-[#ffffff]/50" />
                        <select 
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            value="" 
                            onChange={e => setGenParams({...genParams, [label.toLowerCase()]: e.target.value})}
                        >
                            <option value="" disabled>Select Preset...</option>
                            {options.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                    </div>
                </div>
            </div>
        ))}
      </div>
      <div className="pt-4 flex gap-4 border-t border-[#1d532a] mt-4"><Button onClick={() => setGenParams({ genre: CAMPAIGN_GENRES[Math.floor(Math.random()*CAMPAIGN_GENRES.length)], tone: CAMPAIGN_TONES[Math.floor(Math.random()*CAMPAIGN_TONES.length)], theme: CAMPAIGN_THEMES[Math.floor(Math.random()*CAMPAIGN_THEMES.length)], setting: CAMPAIGN_SETTINGS[Math.floor(Math.random()*CAMPAIGN_SETTINGS.length)], experience: genParams.experience })} variant="secondary" className="flex-1"><RefreshCw className="w-4 h-4"/> Randomise</Button><Button onClick={createCampaign} className="flex-[2] text-lg font-bold"><Sparkles className="w-5 h-5"/> Start Campaign</Button></div>
    </div>
  </div>
);

export default CampaignGenView;
