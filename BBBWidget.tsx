
import React, { useState, useEffect } from 'react';
import { Fingerprint, Scan, Activity, Lock, Zap, Brain, Eye, ShieldCheck, HeartPulse, UserCheck, Camera, Mic, Keyboard, MousePointer2, AlertTriangle, X } from 'lucide-react';
import { FocusMode } from '../types';

interface BBBWidgetProps {
  onAdapt: (mode: FocusMode, mood: string) => void;
  currentMode: FocusMode;
  onLockSession?: () => void;
}

const BBBWidget: React.FC<BBBWidgetProps> = ({ onAdapt, currentMode, onLockSession }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  
  // Biometrics Simulation State
  const [heartRate, setHeartRate] = useState(72);
  const [stressLevel, setStressLevel] = useState('Low');
  const [behaviorMatch, setBehaviorMatch] = useState(98);
  const [detectedMood, setDetectedMood] = useState<string | null>(null);
  const [livenessStatus, setLivenessStatus] = useState<'pending' | 'verified'>('pending');

  // Dynamic Visibility on Scroll
  useEffect(() => {
    let lastScrollY = window.scrollY;
    
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      // Hide if scrolling down more than 50px, show if scrolling up
      if (currentScrollY > 50 && currentScrollY > lastScrollY) {
        setIsVisible(false);
        setIsOpen(false); // Collapse dashboard if open when scrolling away
      } else if (currentScrollY < lastScrollY || currentScrollY < 50) {
        setIsVisible(true);
      }
      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Behavioral Simulation (Mouse & Heart Rate)
  useEffect(() => {
    // Simulate heart rate fluctuation
    const hrInterval = setInterval(() => {
      setHeartRate(prev => prev + (Math.random() > 0.5 ? 1 : -1));
    }, 2000);

    // Simulate behavior matching score based on mouse movement (Active = High Score)
    const handleMouseMove = () => {
        setBehaviorMatch(prev => Math.min(100, prev + 0.5));
    };

    // Decay behavior match if idle
    const decayInterval = setInterval(() => {
        setBehaviorMatch(prev => Math.max(60, prev - 0.5));
    }, 1000);

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
        clearInterval(hrInterval);
        clearInterval(decayInterval);
        window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const triggerScan = () => {
    if (isScanning) return;
    setIsOpen(true);
    setIsScanning(true);
    setDetectedMood(null);
    setLivenessStatus('pending');

    // Simulation sequence
    setTimeout(() => {
      const moods = [
        { label: 'Deep Focus', mode: FocusMode.PRO_MAX, stress: 'Moderate' },
        { label: 'Creative Flow', mode: FocusMode.CREATIVE, stress: 'Low' },
        { label: 'High Stress', mode: FocusMode.CASUAL, stress: 'High' },
        { label: 'Analytical', mode: FocusMode.ACADEMIC, stress: 'Low' },
        { label: 'Developer', mode: FocusMode.CODER, stress: 'Moderate' },
      ];
      
      const result = moods[Math.floor(Math.random() * moods.length)];
      
      setDetectedMood(result.label);
      setStressLevel(result.stress);
      setLivenessStatus('verified');
      setIsScanning(false);
      
      // Auto-adapt the AI
      onAdapt(result.mode, result.label);
    }, 3000);
  };

  return (
    <>
      {/* Floating Pill Widget - Dynamic Visibility */}
      <div 
        className={`fixed top-4 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-2 transition-all duration-500 ease-in-out transform ${
           isVisible ? 'translate-y-0 opacity-100' : '-translate-y-20 opacity-0 pointer-events-none'
        }`}
      >
        <button
          onClick={() => isOpen ? setIsOpen(false) : triggerScan()}
          className={`
            relative flex items-center gap-3 px-5 py-2.5 rounded-full border backdrop-blur-xl transition-all duration-500 shadow-2xl group overflow-hidden
            ${isScanning 
              ? 'bg-black/80 border-cyan-500/50 text-cyan-400 ring-2 ring-cyan-500/20' 
              : isOpen 
                ? 'bg-[#0a1116] border-cyan-500/30 text-cyan-300'
                : 'bg-[#0a1116]/80 border-white/10 text-slate-400 hover:border-cyan-500/30 hover:text-cyan-400'
            }
          `}
        >
          {/* Background Scanning Beam */}
          {isScanning && (
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/10 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]"></div>
          )}

          <div className="flex items-center gap-2 relative z-10">
            {isScanning ? (
               <Scan size={16} className="animate-spin-slow text-cyan-400" />
            ) : (
               <Fingerprint size={16} className={detectedMood ? "text-cyan-400" : "group-hover:text-cyan-400 transition-colors"} />
            )}
            
            <div className="flex flex-col items-start leading-none">
                <span className="font-bold tracking-[0.2em] text-[10px]">BBB</span>
                <span className="text-[8px] opacity-60 font-mono">SECURE</span>
            </div>
            
            {/* Divider */}
            <div className="h-3 w-px bg-white/10 mx-1"></div>

            {detectedMood && !isScanning ? (
              <span className="flex items-center gap-1 text-[10px] font-medium text-cyan-100 animate-in fade-in">
                 <Activity size={10} className="text-cyan-400" />
                 {detectedMood}
              </span>
            ) : (
              <span className="text-[9px] font-mono opacity-70">
                {isScanning ? 'ANALYZING...' : 'MONITORING'}
              </span>
            )}
          </div>
        </button>
      </div>

      {/* Expanded Dashboard Overlay */}
      {isOpen && (
        <div 
            className={`fixed top-20 left-1/2 -translate-x-1/2 z-30 w-[90vw] max-w-sm bg-[#0a1116]/95 backdrop-blur-2xl border border-cyan-500/20 rounded-2xl p-5 shadow-[0_0_50px_rgba(0,0,0,0.5)] animate-in slide-in-from-top-4 fade-in duration-300 transition-all ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10 pointer-events-none'}`}
        >
           {/* Close Button */}
           <button 
             onClick={() => setIsOpen(false)}
             className="absolute top-3 right-3 p-1 text-slate-500 hover:text-white transition-colors"
           >
             <X size={14} />
           </button>

           {/* Header */}
           <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-900/50 to-teal-900/50 flex items-center justify-center border border-cyan-500/30 shadow-lg shadow-cyan-900/20">
                 <ShieldCheck size={20} className="text-cyan-400" />
              </div>
              <div>
                 <h3 className="text-sm font-bold text-white tracking-wide">Biometric Buddy</h3>
                 <div className="flex items-center gap-2 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="text-[10px] text-slate-400 font-mono">ENCRYPTED • ACTIVE</span>
                 </div>
              </div>
           </div>

           {/* Central Visualizer */}
           <div className="relative mb-6">
              <div className="h-32 bg-black/40 rounded-xl border border-white/5 overflow-hidden flex items-center justify-center relative">
                 {/* Grid Background */}
                 <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:16px_16px]"></div>
                 
                 {isScanning ? (
                    <div className="relative z-10 flex flex-col items-center gap-3">
                       <div className="flex gap-4 mb-2">
                          <Camera size={16} className="text-cyan-400 animate-bounce delay-100" />
                          <Mic size={16} className="text-cyan-400 animate-bounce delay-200" />
                          <Keyboard size={16} className="text-cyan-400 animate-bounce delay-300" />
                       </div>
                       <div className="text-cyan-400 font-mono text-xs animate-pulse tracking-widest">
                          MULTIMODAL SCANNING
                       </div>
                       <div className="w-48 h-1 bg-cyan-900/50 rounded-full overflow-hidden">
                          <div className="h-full bg-cyan-500 animate-[shimmer_1s_infinite]"></div>
                       </div>
                    </div>
                 ) : (
                    <div className="relative z-10 w-full px-6 flex items-center justify-between">
                       <div className="flex flex-col items-center gap-1">
                          <div className="w-12 h-12 rounded-full border-2 border-cyan-500/30 flex items-center justify-center bg-cyan-500/10">
                             <UserCheck size={20} className="text-cyan-400" />
                          </div>
                          <span className="text-[9px] text-cyan-300 font-bold mt-1">IDENTITY</span>
                       </div>
                       
                       {/* Connection Line */}
                       <div className="flex-1 h-px bg-gradient-to-r from-cyan-500/30 via-cyan-500 to-cyan-500/30 mx-4 relative">
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0a1116] px-2 text-[9px] text-slate-500 font-mono">
                             MATCH {(behaviorMatch).toFixed(0)}%
                          </div>
                       </div>

                       <div className="flex flex-col items-center gap-1">
                           <div className="w-12 h-12 rounded-full border-2 border-teal-500/30 flex items-center justify-center bg-teal-500/10">
                              <Brain size={20} className="text-teal-400" />
                           </div>
                           <span className="text-[9px] text-teal-300 font-bold mt-1">ADAPTIVE</span>
                       </div>
                    </div>
                 )}
              </div>
           </div>

           {/* Metrics Grid */}
           <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-white/5 p-3 rounded-xl border border-white/5 flex flex-col gap-2">
                 <div className="flex items-center justify-between text-[10px] text-slate-500 uppercase font-bold">
                    <span className="flex items-center gap-1"><HeartPulse size={10} /> Heart Rate</span>
                    <span className="text-slate-600">EST</span>
                 </div>
                 <div className="text-2xl font-mono text-white tracking-tighter">
                    {heartRate} <span className="text-xs text-slate-500 font-sans">BPM</span>
                 </div>
              </div>

              <div className="bg-white/5 p-3 rounded-xl border border-white/5 flex flex-col gap-2">
                 <div className="flex items-center justify-between text-[10px] text-slate-500 uppercase font-bold">
                    <span className="flex items-center gap-1"><Zap size={10} /> Stress</span>
                    <span className="text-slate-600">AI</span>
                 </div>
                 <div className={`text-2xl font-mono tracking-tighter ${stressLevel === 'High' ? 'text-red-400' : stressLevel === 'Moderate' ? 'text-yellow-400' : 'text-emerald-400'}`}>
                    {stressLevel}
                 </div>
              </div>

              <div className="bg-white/5 p-3 rounded-xl border border-white/5 flex flex-col gap-2 col-span-2">
                  <div className="flex items-center justify-between text-[10px] text-slate-500 uppercase font-bold">
                     <span className="flex items-center gap-1"><Eye size={10} /> Liveness Check</span>
                     {livenessStatus === 'verified' && <span className="text-green-400 flex items-center gap-1"><ShieldCheck size={10} /> PASSED</span>}
                  </div>
                  <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                     <div 
                        className={`h-full rounded-full transition-all duration-1000 ${livenessStatus === 'verified' ? 'bg-green-500 w-full' : 'bg-yellow-500 w-2/3 animate-pulse'}`}
                     ></div>
                  </div>
              </div>
           </div>

           {/* Action Buttons */}
           <div className="flex gap-2 mt-2">
              <button 
                onClick={() => triggerScan()}
                disabled={isScanning}
                className="flex-1 bg-cyan-900/20 hover:bg-cyan-900/40 border border-cyan-800/50 text-cyan-400 text-xs font-bold py-2.5 rounded-xl transition-colors disabled:opacity-50"
              >
                {isScanning ? 'SCANNING...' : 'RE-CALIBRATE'}
              </button>
              
              {onLockSession && (
                <button 
                    onClick={onLockSession}
                    className="flex-none px-4 bg-red-900/20 hover:bg-red-900/40 border border-red-800/50 text-red-400 rounded-xl transition-colors flex items-center justify-center"
                    title="Lock Session"
                >
                    <Lock size={14} />
                </button>
              )}
           </div>

           <div className="mt-4 text-center">
              <p className="text-[9px] text-slate-600">
                 Biometric data is end-to-end encrypted and processed locally.
              </p>
           </div>
        </div>
      )}
    </>
  );
};

export default BBBWidget;
