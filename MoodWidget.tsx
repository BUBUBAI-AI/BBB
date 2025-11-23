import React, { useState } from 'react';
import { HeartPulse, Mic, Send, X, Sparkles, Activity, Zap, Brain, Music, Coffee, BookOpen } from 'lucide-react';
import { MoodAnalysis } from '../types';
import { analyzeMood } from '../services/geminiService';

interface MoodWidgetProps {
  isOpen: boolean;
  onClose: () => void;
  onMoodDetected: (analysis: MoodAnalysis) => void;
  currentAnalysis: MoodAnalysis | null;
}

const MoodWidget: React.FC<MoodWidgetProps> = ({ isOpen, onClose, onMoodDetected, currentAnalysis }) => {
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [step, setStep] = useState<'input' | 'scanning' | 'result'>('input');
  
  if (!isOpen) return null;

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    
    setStep('scanning');
    setIsAnalyzing(true);
    
    try {
        // Artificial delay for scanning effect
        await new Promise(r => setTimeout(r, 2000));
        
        const result = await analyzeMood(input);
        onMoodDetected(result);
        setStep('result');
        setInput('');
    } catch (error) {
        console.error("Mood analysis failed", error);
        setStep('input');
    } finally {
        setIsAnalyzing(false);
    }
  };

  const getActionIcon = (mood: string) => {
     const m = mood.toLowerCase();
     if (m.includes('stress') || m.includes('tired')) return <Coffee size={24} />;
     if (m.includes('happy') || m.includes('creative')) return <Music size={24} />;
     if (m.includes('ambitious') || m.includes('focus')) return <Zap size={24} />;
     return <Brain size={24} />;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="w-full max-w-md bg-[#0a1116] border border-cyan-500/30 rounded-3xl shadow-[0_0_50px_rgba(8,145,178,0.15)] overflow-hidden relative mx-4 animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="p-5 flex items-center justify-between border-b border-white/5 bg-gradient-to-r from-cyan-950/30 to-transparent">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-cyan-900/20 flex items-center justify-center text-cyan-400 border border-cyan-500/20 shadow-[0_0_15px_rgba(34,211,238,0.2)]">
                    <HeartPulse size={20} className={isAnalyzing ? "animate-pulse" : ""} />
                </div>
                <div>
                    <h3 className="text-white font-bold text-sm tracking-wide">Mood-to-Action Core</h3>
                    <p className="text-[10px] text-cyan-500/70 font-mono tracking-wider">EMOTIONAL INTELLIGENCE MODULE</p>
                </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-slate-400 hover:text-white transition-colors">
                <X size={18} />
            </button>
        </div>

        {/* Content Area */}
        <div className="p-6 min-h-[300px] flex flex-col items-center justify-center relative">
            
            {/* Background Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(34,211,238,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.03)_1px,transparent_1px)] bg-[size:20px_20px]"></div>

            {step === 'input' && (
                <div className="w-full relative z-10 flex flex-col gap-6 animate-in slide-in-from-bottom-4 fade-in">
                    <div className="text-center space-y-2">
                        <h4 className="text-xl font-bold text-white">How are you feeling right now?</h4>
                        <p className="text-sm text-slate-400">I will analyze your sentiment to adapt my persona and suggest a wellness action.</p>
                    </div>
                    
                    <div className="relative">
                        <textarea 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="e.g. I'm feeling super stressed about my deadline..."
                            className="w-full h-32 bg-black/40 border border-white/10 rounded-2xl p-4 text-white placeholder-slate-500 focus:border-cyan-500/50 outline-none resize-none transition-all focus:bg-black/60"
                        />
                        <button className="absolute bottom-3 right-3 p-2 bg-white/5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
                            <Mic size={16} />
                        </button>
                    </div>

                    <button 
                        onClick={handleAnalyze}
                        disabled={!input.trim()}
                        className="w-full py-3.5 bg-gradient-to-r from-cyan-600 to-teal-600 hover:brightness-110 text-white font-bold rounded-xl shadow-lg shadow-cyan-900/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group"
                    >
                        <Sparkles size={18} className="group-hover:rotate-12 transition-transform" />
                        <span>Analyze Mood & Generate Action</span>
                    </button>
                </div>
            )}

            {step === 'scanning' && (
                <div className="flex flex-col items-center justify-center gap-6 relative z-10 animate-in zoom-in duration-500">
                    <div className="relative w-32 h-32">
                        <div className="absolute inset-0 border-4 border-cyan-500/20 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
                        <div className="absolute inset-4 bg-cyan-900/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                             <Brain size={40} className="text-cyan-400 animate-pulse" />
                        </div>
                    </div>
                    <div className="text-center">
                        <h4 className="text-lg font-bold text-white tracking-widest animate-pulse">ANALYZING SENTIMENT</h4>
                        <p className="text-xs text-cyan-500/70 font-mono mt-2">Processing biometric text signals...</p>
                    </div>
                </div>
            )}

            {step === 'result' && currentAnalysis && (
                 <div className="w-full relative z-10 flex flex-col gap-5 animate-in slide-in-from-bottom-8 fade-in duration-500">
                     <div className="text-center">
                         <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-white/10 to-transparent border border-white/10 mb-4 text-5xl shadow-2xl relative overflow-hidden group">
                             <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                             {currentAnalysis.emoji}
                         </div>
                         <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-1" style={{ textShadow: `0 0 20px ${currentAnalysis.colorHex}80` }}>
                            {currentAnalysis.mood}
                         </h2>
                         <div className="flex items-center justify-center gap-2">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: currentAnalysis.colorHex }}></span>
                            <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">Tone Adapted</span>
                         </div>
                     </div>

                     {/* Action Card */}
                     <div className="bg-gradient-to-r from-slate-900 to-black border border-white/10 rounded-2xl p-5 relative overflow-hidden group hover:border-white/20 transition-colors">
                        <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: currentAnalysis.colorHex }}></div>
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center shrink-0 text-white border border-white/5" style={{ color: currentAnalysis.colorHex }}>
                                {getActionIcon(currentAnalysis.mood)}
                            </div>
                            <div>
                                <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Suggested Action</h5>
                                <p className="text-white font-medium text-lg leading-tight">
                                    "{currentAnalysis.action}"
                                </p>
                            </div>
                        </div>
                     </div>

                     <div className="grid grid-cols-2 gap-3">
                         <button onClick={onClose} className="py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 font-bold text-xs transition-colors border border-white/5">
                            Close & Apply
                         </button>
                         <button onClick={() => setStep('input')} className="py-3 rounded-xl bg-transparent hover:bg-white/5 text-slate-500 hover:text-slate-300 font-bold text-xs transition-colors border border-transparent hover:border-white/10">
                            Check Again
                         </button>
                     </div>
                 </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default MoodWidget;