// src/App.jsx
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from './supabaseClient';
import { Sparkles, LayoutDashboard, BookOpen, Users, Lock, ChevronRight, Settings, Save, Download, Upload, Trash2, CloudLightning, X, AlertTriangle, LogOut } from 'lucide-react';

// Data & Utils
import { ORACLE_ANSWERS, NPC_DESCRIPTORS, NPC_ROLES, TWIST_IDEAS, FIRST_NAMES } from './data';
import { randArr, generateRandomChar, createNewSession, createNewCampaign, createNewWorld } from './utils';

// UI Components
import Button from './components/ui/Button';
import Card from './components/ui/Card';

// View Components
import DashboardView from './components/views/DashboardView';
import OverviewView from './components/views/OverviewView';
import CampaignManagerView from './components/views/CampaignManagerView';
import CampaignGenView from './components/views/CampaignGenView';
import CharacterView from './components/views/CharacterView';
import AuthView from './components/views/AuthView'; // Ensure this path matches your file structure

export default function TTRPGApp() {
  const [session, setSession] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Initialize worlds as empty array first
  const [worlds, setWorlds] = useState([]);
  
  const [activeWorldId, setActiveWorldId] = useState(null);
  const [activeCampaignId, setActiveCampaignId] = useState(null);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [activeCharIndex, setActiveCharIndex] = useState(0);
  const [diceResult, setDiceResult] = useState(null);
  const [inputVal, setInputVal] = useState("");
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isWaitingForAI, setIsWaitingForAI] = useState(false);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('ttrpg_api_key') || "AIzaSyAGS1ujqCnG4mRb2zYMF4YGaDK5uf_A-T8");
  const [showWorldModal, setShowWorldModal] = useState(false);
  const [newWorldName, setNewWorldName] = useState("");
  const [genParams, setGenParams] = useState({ genre: "High Fantasy", tone: "Heroic", theme: "Ancient Evil", setting: "Enchanted Forest", experience: "Beginner" });
  
  const [showDeleteWorldModal, setShowDeleteWorldModal] = useState(false);
  const [worldToDeleteId, setWorldToDeleteId] = useState(null);
  const [showAISettingsModal, setShowAISettingsModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  const scrollRef = useRef(null);

  // --- 1. HANDLE AUTHENTICATION ---
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) loadDataFromCloud(session.user.id);
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session) loadDataFromCloud(session.user.id);
    })

    return () => subscription.unsubscribe()
  }, [])

  // --- 2. HANDLE CLOUD DATA ---
  
  // Load Data
  const loadDataFromCloud = async (userId) => {
    const { data, error } = await supabase
      .from('saved_games')
      .select('game_data')
      .eq('user_id', userId)
      .single();

    if (data && data.game_data) {
      setWorlds(data.game_data);
    } else {
      setWorlds([]); // No data found, start fresh
    }
  }

  // Save Data (We save automatically whenever 'worlds' changes)
  useEffect(() => {
    if (session && worlds.length > 0) {
      const saveData = async () => {
        // Upsert means: Insert if new, Update if exists
        await supabase
          .from('saved_games')
          .upsert({ user_id: session.user.id, game_data: worlds }, { onConflict: 'user_id' })
      };
      // Debounce saving (wait 1 second after last change to save)
      const timer = setTimeout(() => saveData(), 1000);
      return () => clearTimeout(timer);
    }
  }, [worlds, session]);

  const handleLogout = async () => {
    // 1. Force a final save before leaving
    if (session && worlds.length > 0) {
      await supabase
        .from('saved_games')
        .upsert({ user_id: session.user.id, game_data: worlds }, { onConflict: 'user_id' })
    }

    // 2. Now it is safe to sign out
    await supabase.auth.signOut();
    setWorlds([]); // Clear local data
    setSession(null);
    setActiveWorldId(null);
  }


  const activeWorld = worlds.find(w => w.id === activeWorldId) || null;
  const characters = activeWorld ? activeWorld.characters : [];
  const activeCampaign = activeWorld ? activeWorld.campaigns.find(c => c.id === activeCampaignId) : null;
  const activeSession = activeCampaign ? activeCampaign.sessions.find(s => s.id === activeSessionId) : null;

  useEffect(() => { localStorage.setItem('ttrpg_api_key', apiKey); }, [apiKey]);
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [activeSession?.logs, isWaitingForAI]);

  const updateWorld = (worldId, updater) => setWorlds(prev => prev.map(w => w.id === worldId ? updater(w) : w));

  const speak = (text) => { if (!ttsEnabled || !window.speechSynthesis) return; window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); const v = window.speechSynthesis.getVoices(); u.voice = v.find(x => x.name.includes('Google US')) || v[0]; window.speechSynthesis.speak(u); };

  const startListening = () => { const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) { alert("Speech not supported."); return; } const r = new SR(); r.lang = 'en-US'; r.onstart = () => setIsListening(true); r.onresult = (e) => setInputVal(e.results[0][0].transcript); r.onend = () => setIsListening(false); r.start(); };

  // --- AI LOGIC WITH MEMORY INJECTION ---
  const callAI = async (prompt, contextLogs) => {
     if (!apiKey) return null;
     setIsWaitingForAI(true);
     try {
       const worldContext = `World: ${activeWorld.name} (${activeWorld.system}). Campaign: ${activeCampaign.name}. Genre: ${activeCampaign.params.genre}. Tone: ${activeCampaign.params.tone}. Setting: ${activeCampaign.params.setting}.`;
       
       // Inject Memory Summary here
       const memory = activeCampaign.ai_summary || "The adventure begins.";
       
       const partyContext = activeWorld.characters.map(c => {
         let details = `${c.name} (${c.playerName || 'Player'}): ${c.concept || 'Unknown Character'}. Bio: ${c.notes || 'Unknown'}.`;
         if (c.stats) details += ` Stats: ${Object.entries(c.stats).map(([k,v]) => `${k}:${v}`).join(', ')}. HP: ${c.hp}/${c.maxHp}. Inventory: ${c.inventory.join(', ')}`;
         return details;
       }).join('\n');
       
       const chatHistory = contextLogs.filter(l => !l.hidden).slice(-8).map(l => `${l.type === 'user' ? 'Player' : 'GM'}: ${l.text}`).join("\n");
       
       const systemPrompt = `You are the Game Master (GM) for a TTRPG. 
       
       [STORY SO FAR]: "${memory}"
       
       [WORLD CONTEXT]: ${worldContext} 
       [THE PARTY]: ${partyContext} 
       
       INSTRUCTIONS: 
       1. Address players by their Character Name. 
       2. If a player takes damage or heals, append this command at the very end: [[HP:CharacterName:NewTotal]]. Example: [[HP:Garrett:10]]. 
       3. Keep responses concise and narrative. Use bold (**text**) for emphasis and italics (*text*) for thoughts/actions. 
       4. Ask for dice rolls when outcomes are uncertain. 
       5. If asked for a RECAP, summarize the session logs. 
       6. If asked for STATS or INVENTORY, list them based on the provided character context. 
       7. If the user input is a dice roll result (e.g., "Rolled D20: 15"), interpret the outcome based on the character's stats and the current situation. 
       8. NPC GENERATION: When asked for an NPC, weave them into the scene. Describe looks, mannerisms, and secret motivations. Make them feel alive. Don't just list stats. 
       9. TWIST GENERATION: When asked for a Twist, shift the narrative tone. Introduce urgent threats, environmental hazards, or shocking reveals. Describe the impact and sensory details. 
       
       CHAT HISTORY: ${chatHistory} 
       PLAYER INPUT: ${prompt}`;
       
       const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ contents: [{ parts: [{ text: systemPrompt }] }] })
       });
       if (!res.ok) throw new Error("API Call Failed");
       const data = await res.json();
       setIsWaitingForAI(false);
       return data?.candidates?.[0]?.content?.parts?.[0]?.text;
     } catch (e) { 
        console.error(e); 
        setIsWaitingForAI(false); 
        return "I seem to have lost the connection to the ether. (Check API Key)"; 
     }
  };

  const addLog = async (type, text, isHidden = false) => {
    if (!activeSession) return;
    let cleanText = text;
    if (type === 'ai') {
       const hpRegex = /\[\[HP:(.*?):(-?\d+)\]\]/g;
       let match;
       while ((match = hpRegex.exec(text)) !== null) {
         const charName = match[1];
         const newVal = parseInt(match[2]);
         const char = activeWorld.characters.find(c => c.name.toLowerCase().includes(charName.toLowerCase()));
         if (char) {
             updateWorld(activeWorld.id, w => ({
                ...w,
                characters: w.characters.map((c, i) => c.id === char.id ? { ...c, hp: newVal } : c)
             }));
         }
       }
       cleanText = text.replace(hpRegex, "");
    }
    const newLog = { type, text: cleanText, id: Date.now() + Math.random(), hidden: isHidden };
    updateWorld(activeWorld.id, w => ({ ...w, lastPlayed: Date.now(), campaigns: w.campaigns.map(c => c.id === activeCampaign.id ? { ...c, sessions: c.sessions.map(s => s.id === activeSession.id ? { ...s, logs: [...s.logs, newLog] } : s) } : c) }));
    if ((type === 'ai' || type === 'system') && !isHidden) speak(cleanText);
  };

  const askOracle = async (formattedMessage, autoReply, isHidden = false) => {
    await addLog('user', formattedMessage, isHidden);
    if (autoReply && apiKey) {
       const aiResponse = await callAI(formattedMessage, activeSession.logs);
       if (aiResponse) { await addLog('ai', aiResponse); return; }
    }
    if (autoReply && !apiKey) {
       setTimeout(() => { const answer = ORACLE_ANSWERS[Math.floor(Math.random() * ORACLE_ANSWERS.length)]; addLog('ai', answer); }, 600);
    }
  };
  
  const handleSystemAction = (actionType, payload) => {
    if (actionType === 'roll') {
        const { sides, speakers } = payload;
        let message = "";
        if (speakers && speakers.length > 0) {
            const results = speakers.map(id => {
                const charName = activeWorld.characters.find(c => c.id === id)?.name || "Unknown";
                const result = Math.floor(Math.random() * sides) + 1;
                return `${charName} rolled D${sides}: ${result}`;
            });
            message = results.join(". ");
        } else {
             const result = Math.floor(Math.random() * sides) + 1;
             message = `GM rolled D${sides}: ${result}`;
        }
        askOracle(message, true); 
    } else if (actionType === 'npc') {
        if (apiKey) {
            askOracle("System Request: Generate a new NPC entering the scene right now. They must fit the current location. Describe their appearance, their immediate action, and their hidden agenda. Do not just list stats.", true, true);
        } else {
            generateNPC();
        }
    } else if (actionType === 'twist') {
        if (apiKey) {
            // UPDATED PROMPT: Forces AI to read context first
            askOracle("System Request: Analyze the current scene and activity. unexpected event that logically fits the environment (e.g., if in a tavern, a brawl; if in a dungeon, a cave-in; if social, a betrayal). 1. Describe the event vividly. 2. Explain how the stakes have just raised. 3. End by asking: 'How do you react?'", true, true);
        } else {
            const twist = randArr(TWIST_IDEAS);
            addLog('system', `Twist: ${twist}`);
        }
    }
};

  const rollDice = (sides) => { const r = Math.floor(Math.random() * sides) + 1; setDiceResult({ value: r, sides }); setTimeout(() => setDiceResult(null), 3000); };
  const generateNPC = () => { const d = randArr(NPC_DESCRIPTORS); const r = randArr(NPC_ROLES); const n = randArr(FIRST_NAMES); addLog('system', `You encounter ${n}, a ${d} ${r} who seems to be watching you closely.`); };
  const openCreateWorldModal = () => { setNewWorldName(""); setShowWorldModal(true); };
  const confirmCreateWorld = () => { const newW = createNewWorld(newWorldName.trim() || `New World ${worlds.length + 1}`, 'simple'); setWorlds(prev => [...prev, newW]); setActiveWorldId(newW.id); setShowWorldModal(false); setActiveTab('character'); };
  const deleteWorld = () => { if (worldToDeleteId) { setWorlds(prev => prev.filter(w => w.id !== worldToDeleteId)); if (activeWorldId === worldToDeleteId) setActiveWorldId(null); setWorldToDeleteId(null); setShowDeleteWorldModal(false); } };
  const factoryReset = () => { if(window.confirm("This will clear your local data cache. Are you sure?")) { localStorage.clear(); window.location.reload(); }};
  const createCampaign = () => { if (!activeWorld) return; const newC = createNewCampaign(`${genParams.genre} Adventure`); newC.params = genParams; const characterIntros = activeWorld.characters.map(c => { const items = c.equipment || c.inventory || []; const itemStr = items.length > 0 ? `a ${items[0]}` : "nothing"; const details = `a ${c.concept}`; return `${c.name} (${c.playerName || 'Player'}), you are ${details}. You carry ${itemStr}. Bio: ${c.notes}`; }).join("\n"); const introText = `Welcome to the ${genParams.setting} (${genParams.genre}). The atmosphere is ${genParams.tone}.\n\n${characterIntros}\n\nDescribe your appearance to the table.`; newC.sessions.push({ id: crypto.randomUUID(), name: "Session 0: Prologue", date: Date.now(), logs: [{ type: 'ai', text: introText, id: Date.now() }] }); updateWorld(activeWorld.id, w => ({ ...w, campaigns: [...w.campaigns, newC] })); setActiveCampaignId(newC.id); setActiveSessionId(newC.sessions[0].id); setActiveTab('campaigns'); };
  const createSession = (cId) => updateWorld(activeWorld.id, w => ({ ...w, campaigns: w.campaigns.map(c => c.id === cId ? { ...c, sessions: [...c.sessions, createNewSession(`Session ${c.sessions.length + 1}`)] } : c) }));
  const deleteSession = (cId, sId) => { if(window.confirm("Delete log?")) updateWorld(activeWorld.id, w => ({ ...w, campaigns: w.campaigns.map(c => c.id === cId ? { ...c, sessions: c.sessions.filter(s => s.id !== sId) } : c) })); if(activeSessionId===sId) setActiveSessionId(null); };

  const playViewProps = { activeSession, activeCampaign, setActiveSessionId, ttsEnabled, setTtsEnabled, scrollRef, startListening, isListening, inputVal, setInputVal, askOracle, rollDice, generateNPC, addLog, handleSystemAction, isWaitingForAI };

  // --- IF NOT LOGGED IN, SHOW AUTH ---
  if (!session) {
    return <AuthView />
  }

  // --- MAIN APP (LOGGED IN) ---
  return (
    <div className="flex h-screen bg-[#08271c] text-[#ffffff] font-sans selection:bg-[#16a34a]/30">
      <div className="hidden md:flex flex-col w-64 bg-[#0a402d] border-r border-[#1d532a] p-4 gap-2">
        <div onClick={() => activeWorld ? setActiveTab('overview') : setActiveTab('dashboard')} className="flex items-center gap-3 px-2 mb-6 mt-2 cursor-pointer hover:opacity-80 transition-opacity"><div className="w-8 h-8 rounded-lg bg-[#16a34a] flex items-center justify-center shadow-lg"><Sparkles className="text-white w-5 h-5" /></div><h1 className="font-bold text-xl tracking-tight text-white">QuestEngine</h1></div>
        <div className="px-2 mb-4"><div className="text-xs font-bold text-[#16a34a] uppercase mb-2">Active World</div><button onClick={() => setActiveTab('dashboard')} className={`w-full border rounded-lg p-3 text-left transition-all group ${activeWorld ? 'bg-[#1d532a] hover:bg-[#1d532a]/80 border-[#0a402d]' : 'bg-red-900/10 border-red-900/30'}`}><div className={`font-bold truncate ${activeWorld ? 'text-[#16a34a]' : 'text-red-400'}`}>{activeWorld ? activeWorld.name : "No World Selected"}</div><div className="text-xs text-[#ffffff]/70 group-hover:text-[#16a34a]">{activeWorld ? "Switch World" : "Create One Now"}</div></button></div>
        <nav className="space-y-1 flex-1">
          {[{ id: 'overview', label: 'Overview', icon: LayoutDashboard }, { id: 'campaigns', label: 'Campaigns', icon: BookOpen }, { id: 'character', label: 'Party Roster', icon: Users }, { id: 'tools', label: 'World Tools', icon: Settings }].map(tab => (
            <button key={tab.id} onClick={() => activeWorld || tab.id==='tools' ? setActiveTab(tab.id) : null} disabled={!activeWorld && tab.id!=='tools'} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${activeTab === tab.id ? 'bg-[#16a34a]/10 text-[#16a34a] ring-1 ring-[#16a34a]/20' : (!activeWorld && tab.id!=='tools') ? 'opacity-50 cursor-not-allowed text-[#ffffff]/50' : 'text-[#ffffff]/70 hover:bg-[#1d532a] hover:text-white'}`}>{(!activeWorld && tab.id!=='tools') ? <Lock className="w-4 h-4"/> : <tab.icon className="w-5 h-5" />} <span className="font-medium">{tab.label}</span>{activeTab === tab.id && <ChevronRight className="ml-auto w-4 h-4 opacity-50" />}</button>
          ))}
        </nav>
        <div className="mt-auto border-t border-[#1d532a] pt-4">
            <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-[#ffffff]/50 hover:text-white w-full px-2 py-2 hover:bg-[#1d532a] rounded-lg transition-colors">
                <LogOut className="w-4 h-4" /> Sign Out
            </button>
        </div>
      </div>
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        <div className="md:hidden flex items-center justify-between p-4 bg-[#0a402d] border-b border-[#1d532a]"><div onClick={() => activeWorld ? setActiveTab('overview') : setActiveTab('dashboard')} className="flex items-center gap-2 cursor-pointer"><Sparkles className="text-[#16a34a] w-5 h-5" /><span className="font-bold text-lg text-white">QuestEngine</span></div><button onClick={() => setActiveTab('tools')} className="text-[#16a34a]"><Settings className="w-5 h-5" /></button></div>
        <main className="flex-1 p-4 md:p-6 overflow-hidden max-w-5xl mx-auto w-full">
           {activeTab === 'dashboard' && <DashboardView worlds={worlds} activeWorldId={activeWorldId} setActiveWorldId={setActiveWorldId} createWorld={openCreateWorldModal} setActiveTab={setActiveTab} openCreateWorldModal={openCreateWorldModal} setWorlds={setWorlds} setDeleteWorldId={setWorldToDeleteId} setShowDeleteWorldModal={setShowDeleteWorldModal} updateWorld={updateWorld} />}
           {activeTab === 'overview' && <OverviewView activeWorld={activeWorld} activeCampaign={activeCampaign} activeSession={activeSession} setActiveTab={setActiveTab} setActiveCampaignId={setActiveCampaignId} setActiveSessionId={setActiveSessionId} setActiveWorldId={setActiveWorldId} />}
           {activeTab === 'campaigns' && <CampaignManagerView activeWorld={activeWorld} activeSessionId={activeSessionId} activeSession={activeSession} activeCampaignId={activeCampaignId} activeCampaign={activeCampaign} setActiveCampaignId={setActiveCampaignId} setActiveSessionId={setActiveSessionId} createSession={createSession} deleteSession={deleteSession} setActiveTab={setActiveTab} playViewProps={playViewProps} updateWorld={updateWorld} />}
           {activeTab === 'campaign-gen' && <CampaignGenView activeWorld={activeWorld} setActiveTab={setActiveTab} genParams={genParams} setGenParams={setGenParams} createCampaign={createCampaign} />}
           {activeTab === 'character' && <CharacterView activeWorld={activeWorld} updateWorld={updateWorld} characters={characters} activeCharIndex={activeCharIndex} setActiveCharIndex={setActiveCharIndex} setActiveTab={setActiveTab} />}
           {activeTab === 'tools' && (
              <div className="flex flex-col h-full">
                <div className="space-y-4 flex-1 overflow-y-auto pr-1 pb-4">
                  <Card title="Dice Tray">
                    <div className="flex flex-wrap gap-2 justify-center">
                      {[4,6,8,10,12,20,100].map(d => (
                        <button key={d} onClick={() => rollDice(d)} className="w-12 h-12 rounded-[10px] bg-[#1d532a] border border-[#0a402d] text-[#16a34a] font-bold hover:bg-[#16a34a] hover:text-white transition-all">d{d}</button>
                      ))}
                    </div>
                  </Card>
                </div>
                
                <div className="pt-4 border-t border-[#1d532a] mt-2 mb-20 md:mb-0">
                  <button onClick={() => setShowAISettingsModal(true)} className="w-full flex items-center justify-between p-4 rounded-[10px] bg-[#0a402d] hover:bg-[#1d532a] border border-[#1d532a] hover:border-[#16a34a]/50 transition-all group">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg transition-colors ${!apiKey ? 'bg-amber-900/30 text-amber-500' : 'bg-[#1d532a] group-hover:bg-[#16a34a] text-[#16a34a] group-hover:text-white'}`}>
                        <Settings className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <div className="font-bold text-white text-sm">Application Settings</div>
                        <div className="text-xs text-[#ffffff]/50">{apiKey ? "AI Configuration Connected" : "Setup Cloud AI Key"}</div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#ffffff]/30 group-hover:text-white" />
                  </button>
                </div>
              </div>
           )}
        </main>
        
        {/* Dice Popover */}
        {diceResult && (
           <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none animate-in zoom-in duration-300">
              <div className="bg-[#0a402d] p-8 rounded-[10px] border-2 border-[#16a34a] shadow-2xl shadow-[#16a34a]/50 text-center">
                 <div className="text-[#16a34a] text-sm uppercase font-bold mb-2">d{diceResult.sides}</div>
                 <div className="text-6xl font-black text-white">{diceResult.value}</div>
              </div>
           </div>
        )}

        {showWorldModal && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-[#0a402d] border border-[#1d532a] p-6 rounded-[10px] shadow-2xl w-full max-w-md animate-in fade-in zoom-in duration-200">
              <div className="flex justify-between items-center mb-4"><h3 className="text-xl font-bold text-white">Create New World</h3><button onClick={() => setShowWorldModal(false)} className="text-[#ffffff]/50 hover:text-white"><X className="w-5 h-5"/></button></div>
              <div className="space-y-4">
                <div><label className="text-xs font-bold text-[#16a34a] uppercase block mb-1">World Name</label><input autoFocus type="text" value={newWorldName} onChange={(e) => setNewWorldName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && confirmCreateWorld()} placeholder="e.g. The Forgotten Realms" className="w-full bg-[#1d532a] border border-[#0a402d] rounded-[10px] p-3 text-white focus:ring-2 focus:ring-[#16a34a] outline-none" /></div>
                <div className="flex gap-2 justify-end mt-4"><Button variant="ghost" onClick={() => setShowWorldModal(false)}>Cancel</Button><Button onClick={confirmCreateWorld}>Create World</Button></div>
              </div>
            </div>
          </div>
        )}
        {showDeleteWorldModal && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-[#0a402d] border border-red-500 p-6 rounded-[10px] shadow-2xl w-full max-w-md animate-in zoom-in duration-200">
              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-12 h-12 bg-red-900/30 rounded-full flex items-center justify-center mb-4"><AlertTriangle className="w-6 h-6 text-red-500"/></div>
                <h3 className="text-xl font-bold text-white">Delete World?</h3>
                <p className="text-[#ffffff]/70 text-sm mt-2">This will permanently erase the world and all characters, campaigns, and logs inside it. This action cannot be undone.</p>
              </div>
              <div className="flex gap-2 justify-center">
                <Button variant="ghost" onClick={() => setShowDeleteWorldModal(false)}>Cancel</Button>
                <Button variant="danger" onClick={deleteWorld}>Delete Forever</Button>
              </div>
            </div>
          </div>
        )}
        {showResetModal && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-[#0a402d] border border-red-500 p-6 rounded-[10px] shadow-2xl w-full max-w-md animate-in zoom-in duration-200">
              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-16 h-16 bg-red-900/30 rounded-full flex items-center justify-center mb-4"><Trash2 className="w-8 h-8 text-red-500"/></div>
                <h3 className="text-2xl font-bold text-white">Factory Reset?</h3>
                <p className="text-red-300 text-sm mt-2 font-bold">WARNING: ALL DATA WILL BE LOST.</p>
                <p className="text-[#ffffff]/70 text-xs mt-2">This includes every world, character, and campaign you have created. The app will return to a clean state.</p>
              </div>
              <div className="flex gap-2 justify-center w-full">
                <Button variant="ghost" onClick={() => setShowResetModal(false)}>Cancel</Button>
                <Button variant="danger" onClick={factoryReset}>Wipe Everything</Button>
              </div>
            </div>
          </div>
        )}
        {showAISettingsModal && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
              <div className="bg-[#0a402d] border border-[#16a34a] p-6 rounded-[10px] shadow-2xl w-full max-w-md animate-in fade-in zoom-in duration-200">
                 <div className="flex justify-between items-center mb-4"><h3 className="text-xl font-bold text-white flex items-center gap-2"><CloudLightning className="w-5 h-5"/> Cloud AI</h3><button onClick={() => setShowAISettingsModal(false)}><X className="w-5 h-5 text-[#16a34a]"/></button></div>
                 <p className="text-xs text-[#ffffff]/70 mb-4">Connect Google Gemini for intelligent storytelling. Leave empty to use the random generator.</p>
                 <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Paste API Key Here" className="w-full bg-[#1d532a] border border-[#0a402d] rounded-[10px] p-3 text-white focus:border-[#16a34a] outline-none mb-4 font-mono text-sm" />
                 <Button onClick={() => setShowAISettingsModal(false)} className="w-full">Save Key</Button>
              </div>
          </div>
        )}
        <div className="md:hidden bg-[#0a402d] border-t border-[#1d532a] p-2 flex justify-around">{[{ id: 'dashboard', icon: LayoutDashboard }, { id: 'campaigns', icon: BookOpen }, { id: 'character', icon: Users }].map(tab => (<button key={tab.id} onClick={() => activeWorld && setActiveTab(tab.id)} disabled={!activeWorld} className={`p-3 rounded-[10px] transition-colors ${activeTab === tab.id ? 'bg-[#16a34a] text-white shadow-lg' : !activeWorld ? 'text-[#ffffff]/50' : 'text-[#ffffff]/70'}`}><tab.icon className="w-6 h-6" /></button>))}</div>
      </div>
    </div>
  );
}
