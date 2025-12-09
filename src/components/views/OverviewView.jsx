// src/components/views/OverviewView.jsx
import React from 'react';
import { Globe, BookOpen, PlayCircle, Plus, Users, ArrowRight, FileText, Settings, Dices, Save, Sparkles } from 'lucide-react';
import Button from '../ui/Button';
import Card from '../ui/Card';

const OverviewView = ({ activeWorld, activeCampaign, activeSession, setActiveTab, setActiveCampaignId, setActiveSessionId, setActiveWorldId }) => {
  if (!activeWorld) return null;

  return (
    <div className="h-full overflow-y-auto pr-2 pb-24">
        <div className="mb-8 flex justify-between items-center">
             <div>
                <h2 className="text-3xl font-bold text-white mb-2">Dashboard</h2>
                <p className="text-[#ffffff]/70">Overview for <strong className="text-[#16a34a]">{activeWorld.name}</strong></p>
             </div>
             <Button variant="outline" onClick={() => setActiveTab('dashboard')} className="text-sm">
                <Globe className="w-4 h-4"/> Switch World
             </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Main Action Area - Top Left */}
            <div className="col-span-1 md:col-span-8 space-y-6">
                
                {/* Active Campaign Card */}
                <Card title="Active Adventure" icon={BookOpen} className="h-full relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                        <BookOpen className="w-32 h-32" />
                    </div>
                    {activeCampaign ? (
                        <div className="relative z-10">
                            <h3 className="text-2xl font-bold text-white mb-2">{activeCampaign.name}</h3>
                            <div className="flex flex-wrap gap-2 mb-4">
                                <span className="bg-[#16a34a]/20 text-[#16a34a] px-2 py-1 rounded text-xs font-bold uppercase">{activeCampaign.params.genre}</span>
                                <span className="bg-[#1d532a] text-[#ffffff]/70 px-2 py-1 rounded text-xs font-bold uppercase">{activeCampaign.params.tone}</span>
                            </div>
                            <p className="text-[#ffffff]/70 mb-6 max-w-lg">
                                The party is currently exploring the <strong>{activeCampaign.params.setting}</strong>. 
                                There are {activeCampaign.sessions.length} recorded sessions.
                            </p>
                            <div className="flex gap-3">
                                {activeSession ? (
                                    <Button onClick={() => setActiveTab('campaigns')} className="shadow-lg shadow-green-500/20">
                                            <PlayCircle className="w-5 h-5" /> Continue Session
                                    </Button>
                                ) : (
                                    <Button onClick={() => setActiveTab('campaigns')}>
                                            <Plus className="w-5 h-5" /> New Session
                                    </Button>
                                )}
                                <Button variant="secondary" onClick={() => setActiveTab('campaigns')}>
                                    View Logs
                                </Button>
                            </div>
                        </div>
                    ) : (
                         <div className="flex flex-col items-center justify-center py-8 text-center relative z-10">
                            <p className="text-[#ffffff]/50 mb-4">No active campaign found.</p>
                            <Button onClick={() => setActiveTab('campaign-gen')}>Start New Campaign</Button>
                         </div>
                    )}
                </Card>

                {/* Party Roster Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <div onClick={() => setActiveTab('character')} className="bg-[#0a402d] border border-[#1d532a] hover:border-[#16a34a]/50 p-4 rounded-[10px] cursor-pointer group transition-all">
                        <div className="flex justify-between items-center mb-2">
                             <h4 className="font-bold text-white flex items-center gap-2"><Users className="w-4 h-4 text-[#16a34a]"/> Party Roster</h4>
                             <ArrowRight className="w-4 h-4 text-[#ffffff]/30 group-hover:text-white transition-colors"/>
                        </div>
                        <div className="text-sm text-[#ffffff]/70 mb-3">
                            {activeWorld.characters.length} Adventurers Registered
                        </div>
                        <div className="flex -space-x-2 overflow-hidden py-1 pl-1">
                            {activeWorld.characters.slice(0, 5).map((char, i) => (
                                <div key={char.id} className="inline-block h-8 w-8 rounded-full ring-2 ring-[#0a402d] bg-[#1d532a] flex items-center justify-center text-xs font-bold text-[#16a34a]" title={char.name}>
                                    {char.name.charAt(0)}
                                </div>
                            ))}
                            {activeWorld.characters.length > 5 && (
                                <div className="inline-block h-8 w-8 rounded-full ring-2 ring-[#0a402d] bg-[#08271c] flex items-center justify-center text-xs text-[#ffffff]/50">
                                    +{activeWorld.characters.length - 5}
                                </div>
                            )}
                             {activeWorld.characters.length === 0 && <span className="text-xs text-white/30 italic">No characters yet...</span>}
                        </div>
                     </div>

                     {/* Quick Session Status */}
                     <div onClick={() => activeCampaign && setActiveTab('campaigns')} className={`bg-[#0a402d] border border-[#1d532a] p-4 rounded-[10px] transition-all ${activeCampaign ? 'cursor-pointer hover:border-[#16a34a]/50 group' : 'opacity-50'}`}>
                        <div className="flex justify-between items-center mb-2">
                             <h4 className="font-bold text-white flex items-center gap-2"><FileText className="w-4 h-4 text-[#16a34a]"/> Latest Session</h4>
                             {activeCampaign && <ArrowRight className="w-4 h-4 text-[#ffffff]/30 group-hover:text-white transition-colors"/>}
                        </div>
                        {activeSession ? (
                            <div>
                                <div className="font-bold text-white truncate">{activeSession.name}</div>
                                <div className="text-xs text-[#ffffff]/50">{new Date(activeSession.date).toLocaleDateString()}</div>
                            </div>
                        ) : (
                            <div className="text-sm text-[#ffffff]/50 italic">No active session</div>
                        )}
                     </div>
                </div>
            </div>

            {/* Sidebar Tools - Right Side */}
            <div className="col-span-1 md:col-span-4 space-y-6">
                {/* World Info Card */}
                <Card title="World Details" icon={Globe}>
                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-[#16a34a] uppercase">World Name</label>
                            <div className="text-white font-medium">{activeWorld.name}</div>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-[#16a34a] uppercase">System</label>
                            <div className="text-white font-medium capitalize">{activeWorld.system || "Simple"}</div>
                        </div>
                        <div>
                             <label className="text-xs font-bold text-[#16a34a] uppercase">Last Played</label>
                            <div className="text-[#ffffff]/70 text-sm">{new Date(activeWorld.lastPlayed).toLocaleDateString()}</div>
                        </div>
                    </div>
                </Card>

                {/* Quick Tools Links */}
                <Card title="World Tools" icon={Settings}>
                    <div className="grid grid-cols-2 gap-3">
                        <button onClick={() => setActiveTab('tools')} className="bg-[#1d532a] hover:bg-[#16a34a] p-3 rounded-[10px] flex flex-col items-center justify-center gap-2 transition-all group">
                            <Dices className="w-6 h-6 text-[#16a34a] group-hover:text-white" />
                            <span className="text-xs font-bold text-white">Dice</span>
                        </button>
                        <button onClick={() => setActiveTab('tools')} className="bg-[#1d532a] hover:bg-[#16a34a] p-3 rounded-[10px] flex flex-col items-center justify-center gap-2 transition-all group">
                            <Save className="w-6 h-6 text-[#16a34a] group-hover:text-white" />
                            <span className="text-xs font-bold text-white">Backup</span>
                        </button>
                         <button onClick={() => setActiveTab('character')} className="bg-[#1d532a] hover:bg-[#16a34a] p-3 rounded-[10px] flex flex-col items-center justify-center gap-2 transition-all group">
                            <Plus className="w-6 h-6 text-[#16a34a] group-hover:text-white" />
                            <span className="text-xs font-bold text-white">Add NPC</span>
                        </button>
                        <button onClick={() => setActiveTab('campaign-gen')} className="bg-[#1d532a] hover:bg-[#16a34a] p-3 rounded-[10px] flex flex-col items-center justify-center gap-2 transition-all group">
                            <Sparkles className="w-6 h-6 text-[#16a34a] group-hover:text-white" />
                            <span className="text-xs font-bold text-white">Gen</span>
                        </button>
                    </div>
                </Card>
            </div>
        </div>
    </div>
  );
};

export default OverviewView;
