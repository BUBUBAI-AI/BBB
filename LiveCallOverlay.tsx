
import React, { useEffect, useState } from 'react';
import { Phone, Mic, MicOff, X, Activity, Globe, Loader2, Signal } from 'lucide-react';

interface LiveCallOverlayProps {
  isActive: boolean;
  isConnected: boolean;
  onEndCall: () => void;
  isMicOn: boolean;
  toggleMic: () => void;
  volumeLevel: number; // 0 to 100 for visualizer
  persona?: 'ranjan' | 'sindhu';
  language?: string;
}

const LiveCallOverlay: React.FC<LiveCallOverlayProps> = ({
  isActive,
  isConnected,
  onEndCall,
  isMicOn,
  toggleMic,
  volumeLevel,
  persona = 'ranjan',
  language = 'English'
}) => {
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isActive && isConnected) {
      interval = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    } else {
      setDuration(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, isConnected]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isActive) return null;

  // Config based on persona
  let config;
  
  if (persona === 'sindhu') {
    config = {
        name: 'SINDHU',
        avatar: 'https://api.dicebear.com/9.x/micah/svg?seed=Sindhu&backgroundColor=be185d&baseColor=f9c9b6&hair=pixie&mouth=smile',
        gradient: 'from-pink-500 to-rose-500',
        shadow: 'shadow-pink-500/40',
        textColor: 'text-pink-400',
        barColor: 'bg-pink-500/50',
        borderColor: 'border-pink-500/30'
    };
  } else {
    config = {
        name: 'RANJAN (B³)',
        avatar: 'https://api.dicebear.com/9.x/micah/svg?seed=Ranjan&backgroundColor=00695c&baseColor=f9c9b6&hair=fonze&mouth=smirk',
        gradient: 'from-cyan-500 to-teal-500',
        shadow: 'shadow-cyan-500/40',
        textColor: 'text-cyan-400',
        barColor: 'bg-cyan-500/50',
        borderColor: 'border-cyan-500/30'
    };
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#020405]/95 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="w-full max-w-md flex flex-col items-center justify-between h-[80vh] p-8">
        
        {/* Header */}
        <div className="flex flex-col items-center space-y-4">
          <div className={`w-32 h-32 rounded-full p-1 bg-gradient-to-br ${config.gradient} shadow-[0_0_40px_rgba(0,0,0,0.3)] ${config.shadow} relative transition-all duration-500 ${isConnected ? 'scale-110' : 'scale-100'}`}>
            <img 
                src={config.avatar}
                alt={config.name}
                className={`w-full h-full rounded-full object-cover border-4 border-[#020405] ${isConnected ? '' : 'grayscale opacity-70'}`}
            />
            {isConnected ? (
                <div className="absolute inset-0 rounded-full border-2 border-white/20 animate-pulse"></div>
            ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full backdrop-blur-[2px]">
                    <Loader2 className="animate-spin text-white drop-shadow-lg" size={32} />
                </div>
            )}
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white tracking-wide drop-shadow-md">{config.name}</h2>
            
            {!isConnected ? (
                <div className="flex items-center gap-2 mt-2 justify-center text-slate-400 animate-pulse">
                   <Signal size={14} />
                   <span className="text-sm font-medium">Establishing Secure Connection...</span>
                </div>
            ) : (
                <>
                    <div className="flex items-center gap-2 justify-center mt-1">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-green-500/50 shadow-lg"></div>
                      <p className={`${config.textColor} text-sm font-medium tracking-wider uppercase`}>Live Voice Active</p>
                    </div>
                    <p className="text-slate-500 text-xs mt-2 font-mono">{formatTime(duration)}</p>
                </>
            )}
          </div>

          {/* Language Badge */}
          <div className={`flex items-center gap-2 px-4 py-1.5 bg-black/30 rounded-full border ${config.borderColor} mt-2 backdrop-blur-md`}>
             <Globe size={12} className="text-slate-400" />
             <span className="text-xs text-slate-200 font-bold">{language}</span>
          </div>
        </div>

        {/* Visualizer Area */}
        <div className="flex items-center justify-center w-full h-32 gap-1.5">
            {isConnected ? (
                [...Array(12)].map((_, i) => (
                    <div 
                        key={i}
                        className={`w-2.5 rounded-full transition-all duration-75 ease-in-out ${config.barColor}`}
                        style={{
                            height: `${Math.max(15, Math.random() * (volumeLevel * 1.5))}%`,
                            opacity: Math.max(0.4, (volumeLevel / 100) + 0.2)
                        }}
                    />
                ))
            ) : (
                <div className="text-slate-500 text-xs animate-pulse font-mono tracking-tight">INITIALIZING AUDIO PROTOCOLS...</div>
            )}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-8">
          <button 
            onClick={toggleMic}
            disabled={!isConnected}
            className={`p-6 rounded-full transition-all duration-300 transform hover:scale-105 ${!isConnected ? 'opacity-50 cursor-not-allowed bg-white/5 text-slate-500' : isMicOn ? 'bg-white/10 text-white hover:bg-white/20 border border-white/10' : 'bg-white text-black shadow-lg shadow-white/20'}`}
          >
            {isMicOn ? <Mic size={32} /> : <MicOff size={32} />}
          </button>

          <button 
            onClick={onEndCall}
            className="p-6 rounded-full bg-red-600 hover:bg-red-500 text-white shadow-[0_0_30px_rgba(239,68,68,0.5)] transform hover:scale-110 active:scale-95 transition-all duration-300 border border-red-400/30"
          >
            <Phone size={32} className="rotate-[135deg]" />
          </button>
        </div>

        <div className="text-slate-600 text-[10px] font-medium flex flex-col items-center gap-1 opacity-70">
            <span>Gemini Live Realtime API • 24kHz Audio</span>
            {!isConnected && <span className="text-orange-400/80">Please allow microphone access if prompted.</span>}
        </div>
      </div>
    </div>
  );
};

export default LiveCallOverlay;
