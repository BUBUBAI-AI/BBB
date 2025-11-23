
import React, { useState } from 'react';
import { FocusMode, CustomPersona, UserProfile } from '../types';
import { BookOpen, Briefcase, Sparkles, Volume2, Zap, Palette, PhoneCall, Cpu, Code, ScanEye, Shield, UserPlus, Edit2, LogOut, Settings, History, LayoutDashboard, Film, Clapperboard, User, Newspaper, Globe, ChevronDown, Info, HeartPulse, PenTool } from 'lucide-react';

interface SidebarProps {
  focusMode: FocusMode;
  setFocusMode: (mode: FocusMode) => void;
  isOpen: boolean;
  toggleSidebar: () => void;
  isVoiceEnabled: boolean;
  toggleVoice: () => void;
  isAutoReadEnabled?: boolean;
  toggleAutoRead?: () => void;
  availableVoices?: SpeechSynthesisVoice[];
  selectedVoiceURI?: string;
  onVoiceChange?: (voiceURI: string) => void;
  startLiveCall?: () => void;
  onHistoryClick?: () => void;
  onShortsClick?: () => void;
  onNewsClick?: () => void;
  onAboutClick?: () => void;
  onBrainstormClick?: () => void;
  livePersona?: 'ranjan' | 'sindhu' | 'custom';
  setLivePersona?: (persona: 'ranjan' | 'sindhu' | 'custom') => void;
  liveLanguage?: string;
  setLiveLanguage?: (lang: string) => void;
  isIncognito: boolean;
  toggleIncognito: () => void;
  customPersona?: CustomPersona;
  setCustomPersona?: (p: CustomPersona) => void;
  userProfile?: UserProfile | null;
  onLogout?: () => void;
  onEditProfile?: () => void;
  isMoodCoreEnabled?: boolean;
  toggleMoodCore?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  focusMode, 
  setFocusMode, 
  isOpen, 
  toggleSidebar, 
  isVoiceEnabled, 
  toggleVoice,
  isAutoReadEnabled = true,
  toggleAutoRead,
  availableVoices = [],
  selectedVoiceURI = '',
  onVoiceChange,
  startLiveCall,
  onHistoryClick,
  onShortsClick,
  onNewsClick,
  onAboutClick,
  onBrainstormClick,
  livePersona = 'ranjan',
  setLivePersona,
  liveLanguage = 'English',
  setLiveLanguage,
  isIncognito,
  toggleIncognito,
  customPersona,
  setCustomPersona,
  userProfile,
  onLogout,
  onEditProfile,
  isMoodCoreEnabled,
  toggleMoodCore
}) => {
  
  const [isEditingCustom, setIsEditingCustom] = useState(false);
  const [customName, setCustomName] = useState('Jarvis');
  const [customDesc, setCustomDesc] = useState('A sarcastic but helpful robot.');

  const handleSaveCustom = () => {
    if (setCustomPersona) {
      setCustomPersona({ name: customName, description: customDesc });
      setIsEditingCustom(false);
      if (setLivePersona) setLivePersona('custom');
    }
  };

  const modes = [
    { id: FocusMode.CASUAL, label: 'Casual', icon: <Sparkles size={18} />, description: "Friendly & Relaxed" },
    { id: FocusMode.PRO_MAX, label: 'Pro Max', icon: <Zap size={18} />, description: "Fast & Intelligent" },
    { id: FocusMode.CODER, label: 'Developer', icon: <Code size={18} />, description: "Debug & Code" },
    { id: FocusMode.AR_VR, label: 'AR/VR HUD', icon: <ScanEye size={18} />, description: "Immersive Visuals" },
    { id: FocusMode.CREATIVE, label: 'Creative', icon: <Palette size={18} />, description: "Story & Design" },
    { id: FocusMode.ACADEMIC, label: 'Academic', icon: <BookOpen size={18} />, description: "Formal & Cited" },
    { id: FocusMode.PROFESSIONAL, label: 'Professional', icon: <Briefcase size={18} />, description: "Business & Bold" },
  ];

  const getPersonaGradient = () => {
    switch (livePersona) {
      case 'sindhu': return 'bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 shadow-pink-900/30';
      case 'custom': return 'bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 shadow-amber-900/30';
      default: return 'bg-gradient-to-r from-cyan-700 to-teal-600 shadow-cyan-900/20';
    }
  };

  const languages = [
    { code: 'English', label: 'English (Default)' },
    { code: 'Hindi', label: 'Hindi (हिन्दी)' },
    { code: 'Tamil', label: 'Tamil (தமிழ்)' },
    { code: 'Telugu', label: 'Telugu (తెలుగు)' },
    { code: 'Kannada', label: 'Kannada (ಕನ್ನಡ)' },
    { code: 'Malayalam', label: 'Malayalam (മലയാളം)' },
    { code: 'Bengali', label: 'Bengali (বাংলা)' },
    { code: 'Marathi', label: 'Marathi (मराठी)' },
    { code: 'Gujarati', label: 'Gujarati (ગુજરાતી)' },
    { code: 'Spanish', label: 'Spanish (Español)' },
    { code: 'French', label: 'French (Français)' },
    { code: 'German', label: 'German (Deutsch)' },
    { code: 'Japanese', label: 'Japanese (日本語)' },
    { code: 'Mandarin', label: 'Mandarin (中文)' },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/80 z-20 md:hidden backdrop-blur-sm"
          onClick={toggleSidebar}
        />
      )}

      <aside 
        className={`
          fixed inset-y-0 left-0 z-30 w-72 bg-[#05080a] border-r border-white/5 transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          md:relative md:translate-x-0 shadow-2xl flex flex-col
        `}
      >
        <div className="p-6 flex flex-col h-full">
          {/* Logo Area */}
          <button 
            onClick={onHistoryClick}
            className="flex items-center gap-3 mb-8 group cursor-pointer text-left w-full hover:bg-white/5 p-2 -ml-2 rounded-xl transition-all relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-[200%] animate-[shimmer_3s_infinite]"></div>
            <div className="relative w-10 h-10 bg-gradient-to-br from-cyan-900 to-teal-800 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(20,184,166,0.4)] border border-cyan-500/20 group-hover:scale-105 transition-transform overflow-hidden">
               <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent translate-y-full animate-[shimmer_2s_infinite_reverse]"></div>
               <span className="text-cyan-50 font-bold text-xl drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]">B³</span>
            </div>
            <div className="relative">
              <h1 className="text-white font-bold text-xl tracking-tight group-hover:text-cyan-300 transition-colors drop-shadow-md">BubuBai</h1>
              <p className="text-cyan-600/80 text-xs font-medium tracking-wide group-hover:text-cyan-500 transition-colors">BUBUBAI AI</p>
            </div>
          </button>

          {/* User Profile Card */}
          {userProfile && (
             <div className="mb-6 bg-[#0f1820] border border-white/5 rounded-xl p-3 relative group hover:border-cyan-500/30 transition-all shadow-lg">
               <div className="flex items-center gap-3 mb-3">
                 <div className="w-10 h-10 rounded-lg overflow-hidden border border-white/10 shrink-0">
                    <img src={userProfile.avatar} alt="User" className="w-full h-full object-cover" />
                 </div>
                 <div className="flex-1 overflow-hidden">
                   <div className="text-white text-sm font-bold truncate flex items-center gap-1">
                     {userProfile.name} 
                   </div>
                   <div className="text-cyan-500 text-[10px] truncate">@{userProfile.username || 'operator'}</div>
                 </div>
               </div>
               
               <div className="grid grid-cols-2 gap-2">
                 {onEditProfile && (
                   <button 
                      onClick={onEditProfile} 
                      className="flex items-center justify-center gap-1.5 py-1.5 px-2 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-lg transition-colors text-[10px] font-medium border border-white/5" 
                      title="Customize Profile"
                   >
                      <Settings size={12} />
                      <span>Edit Profile</span>
                   </button>
                 )}
                 {onLogout && (
                   <button 
                      onClick={onLogout} 
                      className="flex items-center justify-center gap-1.5 py-1.5 px-2 bg-red-950/20 hover:bg-red-900/30 text-red-400 hover:text-red-300 rounded-lg transition-colors text-[10px] font-medium border border-red-900/20" 
                      title="Secure Logout"
                   >
                      <LogOut size={12} />
                      <span>Log Out</span>
                   </button>
                 )}
               </div>
             </div>
          )}

          {/* Assistant Selection */}
          <div className="mb-4">
            <label className="text-[10px] uppercase font-bold text-slate-500 mb-3 block tracking-wider flex items-center gap-2">
              <span>CALL ASSISTANT</span>
              <div className="h-px flex-1 bg-white/5"></div>
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => { setLivePersona?.('ranjan'); setIsEditingCustom(false); }}
                className={`relative p-2 rounded-xl border transition-all flex flex-col items-center gap-1 group ${livePersona === 'ranjan' ? 'bg-cyan-950/40 border-cyan-500/50' : 'bg-[#0a1116] border-white/5 hover:bg-white/5'}`}
              >
                 <div className={`w-8 h-8 rounded-full border overflow-hidden ${livePersona === 'ranjan' ? 'border-cyan-400' : 'border-white/10 grayscale'}`}>
                    <img src="https://api.dicebear.com/9.x/micah/svg?seed=Ranjan&backgroundColor=00695c&baseColor=f9c9b6&hair=fonze&mouth=smirk" className="w-full h-full object-cover" alt="Ranjan" />
                 </div>
                 <div className={`text-[9px] font-bold ${livePersona === 'ranjan' ? 'text-cyan-400' : 'text-slate-500'}`}>RANJAN</div>
              </button>

              <button
                onClick={() => { setLivePersona?.('sindhu'); setIsEditingCustom(false); }}
                className={`relative p-2 rounded-xl border transition-all flex flex-col items-center gap-1 group ${livePersona === 'sindhu' ? 'bg-pink-950/40 border-pink-500/50' : 'bg-[#0a1116] border-white/5 hover:bg-white/5'}`}
              >
                 <div className={`w-8 h-8 rounded-full border overflow-hidden ${livePersona === 'sindhu' ? 'border-pink-400' : 'border-white/10 grayscale'}`}>
                    <img src="https://api.dicebear.com/9.x/micah/svg?seed=Sindhu&backgroundColor=be185d&baseColor=f9c9b6&hair=pixie&mouth=smile" className="w-full h-full object-cover" alt="Sindhu" />
                 </div>
                 <div className={`text-[9px] font-bold ${livePersona === 'sindhu' ? 'text-pink-400' : 'text-slate-500'}`}>SINDHU</div>
              </button>

              <button
                onClick={() => {
                   if (livePersona === 'custom' && !isEditingCustom) {
                     setIsEditingCustom(true);
                   } else {
                     setLivePersona?.('custom');
                   }
                }}
                className={`relative p-2 rounded-xl border transition-all flex flex-col items-center gap-1 group ${livePersona === 'custom' ? 'bg-amber-950/40 border-amber-500/50' : 'bg-[#0a1116] border-white/5 hover:bg-white/5'}`}
              >
                 <div className={`w-8 h-8 rounded-full border overflow-hidden flex items-center justify-center bg-[#0f1820] ${livePersona === 'custom' ? 'border-amber-400 text-amber-400' : 'border-white/10 text-slate-500'}`}>
                    {livePersona === 'custom' ? <Edit2 size={12} /> : <UserPlus size={14} />}
                 </div>
                 <div className={`text-[9px] font-bold ${livePersona === 'custom' ? 'text-amber-400' : 'text-slate-500'}`}>CUSTOM</div>
              </button>
            </div>

            {/* Custom Persona Editor */}
            {livePersona === 'custom' && isEditingCustom && (
               <div className="mt-3 p-3 bg-[#0f1820] rounded-xl border border-amber-500/30 animate-in slide-in-from-top-2">
                  <input 
                    type="text" 
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    className="w-full bg-black/30 text-xs text-white p-2 rounded border border-white/10 mb-2 focus:border-amber-500/50 outline-none"
                    placeholder="Name (e.g. Jarvis)"
                  />
                  <textarea 
                    value={customDesc}
                    onChange={(e) => setCustomDesc(e.target.value)}
                    className="w-full bg-black/30 text-xs text-slate-300 p-2 rounded border border-white/10 mb-2 focus:border-amber-500/50 outline-none resize-none"
                    placeholder="Role/Personality..."
                    rows={2}
                  />
                  <button onClick={handleSaveCustom} className="w-full bg-amber-600 hover:bg-amber-500 text-white text-[10px] font-bold py-1.5 rounded transition-colors">
                    SAVE MODULE
                  </button>
               </div>
            )}
          </div>

          {/* Language Selector */}
          {setLiveLanguage && (
            <div className="mb-4">
              <label className="text-[10px] uppercase font-bold text-slate-500 mb-2 block tracking-wider flex items-center gap-2">
                <span>CONVERSATION LANGUAGE</span>
              </label>
              <div className="relative group">
                <select
                  value={liveLanguage}
                  onChange={(e) => setLiveLanguage(e.target.value)}
                  className="w-full bg-[#0a1116] text-slate-200 text-xs p-3 pl-10 rounded-xl border border-white/10 hover:border-cyan-500/30 outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 appearance-none transition-all cursor-pointer shadow-sm"
                >
                  {languages.map(lang => (
                    <option key={lang.code} value={lang.code} className="bg-[#0a1116] text-slate-200 py-2">
                      {lang.label}
                    </option>
                  ))}
                </select>
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500 group-hover:text-cyan-400 transition-colors">
                    <Globe size={14} />
                </div>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500 text-xs">
                    <ChevronDown size={14} />
                </div>
              </div>
            </div>
          )}

          {/* Call Action Button */}
          <div className="mb-6 relative z-20">
             <div className={`w-full flex relative group rounded-xl shadow-lg transition-all border border-white/10 overflow-hidden ${getPersonaGradient()}`}>
                <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:animate-[shimmer_1.5s_infinite]"></div>
                <button onClick={startLiveCall} className="w-full flex items-center justify-center gap-3 px-4 py-4 hover:brightness-110 transition-all relative z-10">
                    <div className="bg-white/20 p-2 rounded-full shadow-inner animate-pulse">
                        <PhoneCall size={20} className="text-white drop-shadow-md" />
                    </div>
                    <div className="text-left">
                        <div className="text-white font-bold text-sm tracking-wide uppercase drop-shadow-sm">
                          CALL {livePersona === 'sindhu' ? 'SINDHU' : livePersona === 'custom' ? customPersona?.name || 'CUSTOM' : 'RANJAN'}
                        </div>
                        <div className="text-white/90 text-[10px] font-medium opacity-90">
                           Voice • {liveLanguage}
                        </div>
                    </div>
                </button>
             </div>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto custom-scrollbar pr-2">
            {/* Tools Header */}
            <h3 className="text-slate-600 text-xs font-bold uppercase tracking-widest px-2">Interface</h3>
            
            {/* BBB NEWS BUTTON */}
            <button
                onClick={onNewsClick}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left group transition-all hover:bg-white/5 border border-transparent hover:border-white/10 mb-1"
            >
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-orange-600 to-amber-600 flex items-center justify-center text-white shadow-lg shadow-orange-900/40 group-hover:scale-105 transition-transform">
                    <span className="font-black text-[10px]">BBB</span>
                </div>
                <div>
                    <div className="font-bold text-sm tracking-wide text-orange-400 group-hover:text-orange-300">BBB NEWS</div>
                    <div className="text-[10px] text-slate-500 group-hover:text-slate-400">Live Global Briefings</div>
                </div>
            </button>

            {/* Quantum Canvas (Brainstorm) - NEW */}
            <button
                onClick={onBrainstormClick}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left group transition-all hover:bg-white/5 border border-transparent hover:border-white/10 mb-1"
            >
                <div className="p-1.5 rounded-lg bg-purple-900/20 text-purple-400 group-hover:text-purple-300 group-hover:bg-purple-900/30 transition-colors">
                    <PenTool size={18} />
                </div>
                <div>
                    <div className="font-medium text-sm tracking-wide text-slate-300 group-hover:text-white">Quantum Canvas</div>
                    <div className="text-[10px] text-slate-500">Collaborative Brainstorm</div>
                </div>
            </button>

            {/* Reels & Shorts Button */}
            <button
                onClick={onShortsClick}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left group transition-all hover:bg-white/5 border border-transparent hover:border-white/10 mb-1"
            >
                <div className="p-1.5 rounded-lg bg-red-900/20 text-red-500 group-hover:text-red-400 group-hover:bg-red-900/30 transition-colors">
                    <Clapperboard size={18} />
                </div>
                <div>
                    <div className="font-medium text-sm tracking-wide text-slate-300 group-hover:text-white">Reels & Shorts</div>
                    <div className="text-[10px] text-slate-500">Trending Videos</div>
                </div>
            </button>

            {/* About Button */}
            <button
                onClick={onAboutClick}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left group transition-all hover:bg-white/5 border border-transparent hover:border-white/10 mb-1"
            >
                <div className="p-1.5 rounded-lg bg-indigo-900/20 text-indigo-400 group-hover:text-indigo-300 group-hover:bg-indigo-900/30 transition-colors">
                    <Info size={18} />
                </div>
                <div>
                    <div className="font-medium text-sm tracking-wide text-slate-300 group-hover:text-white">About B³</div>
                    <div className="text-[10px] text-slate-500">Mission & Founder</div>
                </div>
            </button>

            {/* History Button */}
            <button
                onClick={onHistoryClick}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left group transition-all hover:bg-white/5 border border-transparent hover:border-white/10"
            >
                <History size={18} className="text-teal-400" />
                <div>
                    <div className="font-medium text-sm tracking-wide text-slate-300 group-hover:text-white">History</div>
                    <div className="text-[10px] text-slate-500">Chats & Calls</div>
                </div>
            </button>

            {/* Focus Mode Selector */}
            <div>
              <h3 className="text-slate-600 text-xs font-bold uppercase tracking-widest mb-2 mt-2 px-2">Focus Mode</h3>
              <div className="space-y-1">
                {modes.map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => {
                      setFocusMode(mode.id);
                      if (window.innerWidth < 768) toggleSidebar();
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 text-left group relative overflow-hidden
                      ${focusMode === mode.id 
                        ? 'bg-gradient-to-r from-cyan-950/50 to-teal-950/30 border border-cyan-800/50 text-cyan-400' 
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'}
                    `}
                  >
                    <div className={`relative z-10 ${focusMode === mode.id ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'}`}>{mode.icon}</div>
                    <div className="relative z-10">
                      <div className="font-medium text-sm tracking-wide">{mode.label}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Privacy & Tools */}
            <div>
               <h3 className="text-slate-600 text-xs font-bold uppercase tracking-widest mb-2 mt-2 px-2">Tools & Privacy</h3>
               
               {toggleMoodCore && (
                <button
                  onClick={toggleMoodCore}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 text-left group border mb-1
                    ${isMoodCoreEnabled 
                      ? 'bg-pink-950/20 border-pink-800/30 text-pink-400' 
                      : 'text-slate-400 hover:bg-white/5 border-transparent'}
                  `}
                >
                  <HeartPulse size={18} />
                  <div className="font-medium text-sm tracking-wide">Mood Core</div>
                </button>
               )}

               <button
                onClick={toggleIncognito}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 text-left group border mb-1
                  ${isIncognito 
                    ? 'bg-red-950/20 border-red-800/30 text-red-400' 
                    : 'text-slate-400 hover:bg-white/5 border-transparent'}
                `}
               >
                 <Shield size={18} />
                 <div className="font-medium text-sm tracking-wide">Incognito</div>
               </button>

               <button
                onClick={toggleVoice}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 text-left group border
                  ${isVoiceEnabled 
                    ? 'bg-teal-950/30 border-teal-800/50 text-teal-400' 
                    : 'text-slate-400 hover:bg-white/5 border-transparent'}
                `}
               >
                <Volume2 size={18} />
                <div className="font-medium text-sm tracking-wide">Reader</div>
               </button>
            </div>
          </div>

          {/* Footer Info */}
          <div className="mt-auto pt-4 border-t border-white/5">
            <div className="flex items-center gap-2 text-slate-500 text-[10px] group cursor-default">
              <Cpu size={14} className="text-indigo-400 group-hover:text-cyan-400 transition-colors" />
              <div className="flex flex-col">
                <span className="font-bold text-slate-400 group-hover:text-white transition-colors tracking-wide">
                   SR Is The Founder Of <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-white to-teal-400 font-extrabold drop-shadow-[0_0_15px_rgba(34,211,238,0.5)] bg-[length:200%_auto]">BUBUBAI</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
