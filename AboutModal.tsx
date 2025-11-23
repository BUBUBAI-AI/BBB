
import React from 'react';
import { X, Cpu, Zap, Award, User, Sparkles } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020405]/90 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="w-full max-w-2xl bg-[#0a1116] border border-white/10 rounded-3xl shadow-2xl overflow-hidden relative mx-4 animate-in zoom-in-95 duration-300">
        
        {/* Background Gradients */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal-500/10 rounded-full blur-[80px] pointer-events-none"></div>

        {/* Header */}
        <div className="p-6 md:p-8 border-b border-white/5 flex items-start justify-between relative z-10">
          <div className="flex items-center gap-4">
             <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-600 to-teal-700 flex items-center justify-center shadow-lg shadow-cyan-900/30 border border-white/10 group">
                <span className="text-3xl font-bold text-white tracking-tighter group-hover:scale-110 transition-transform">B³</span>
             </div>
             <div>
                <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-2">
                  BububAI
                  <Sparkles size={18} className="text-amber-400" />
                </h2>
                <p className="text-cyan-400 font-medium tracking-wide text-sm uppercase">Next-Gen Artificial Intelligence</p>
             </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 md:p-8 space-y-8 relative z-10 overflow-y-auto max-h-[70vh] custom-scrollbar">
           
           {/* Mission Text */}
           <div className="prose prose-invert max-w-none">
              <p className="text-lg text-slate-300 leading-relaxed font-light">
                 <strong className="text-white font-semibold">B³ (BububAI)</strong> is a next-generation AI designed to revolutionize the way you interact with technology. With cutting-edge intelligence and a futuristic edge, B³ makes your digital experience smarter, faster, and uniquely personalized.
              </p>
              <div className="w-12 h-1 bg-gradient-to-r from-cyan-500 to-transparent my-4 rounded-full"></div>
              <p className="text-lg text-slate-300 leading-relaxed font-light">
                 Powered by innovation and creativity, BububAI is your ultimate companion for problem-solving, learning, and inspiration—bringing the future of AI to your fingertips.
              </p>
           </div>

           {/* Features Grid */}
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white/5 p-5 rounded-2xl border border-white/5 hover:border-cyan-500/30 transition-colors group">
                 <div className="w-10 h-10 rounded-lg bg-cyan-900/20 flex items-center justify-center mb-3 text-cyan-400 group-hover:text-cyan-300">
                    <Cpu size={20} />
                 </div>
                 <h3 className="text-white font-bold text-sm mb-1">Quantum Core</h3>
                 <p className="text-xs text-slate-400">Advanced reasoning capabilities for complex problem solving.</p>
              </div>
              <div className="bg-white/5 p-5 rounded-2xl border border-white/5 hover:border-purple-500/30 transition-colors group">
                 <div className="w-10 h-10 rounded-lg bg-purple-900/20 flex items-center justify-center mb-3 text-purple-400 group-hover:text-purple-300">
                    <Zap size={20} />
                 </div>
                 <h3 className="text-white font-bold text-sm mb-1">Hyper Speed</h3>
                 <p className="text-xs text-slate-400">Real-time processing with minimal latency and high precision.</p>
              </div>
              <div className="bg-white/5 p-5 rounded-2xl border border-white/5 hover:border-amber-500/30 transition-colors group">
                 <div className="w-10 h-10 rounded-lg bg-amber-900/20 flex items-center justify-center mb-3 text-amber-400 group-hover:text-amber-300">
                    <Award size={20} />
                 </div>
                 <h3 className="text-white font-bold text-sm mb-1">Unique Persona</h3>
                 <p className="text-xs text-slate-400">Adaptive personality that grows with you and learns context.</p>
              </div>
           </div>

           {/* Founder Section */}
           <div className="relative bg-gradient-to-r from-slate-900 to-black p-6 rounded-2xl border border-white/10 flex items-center gap-6 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-900/10 to-transparent pointer-events-none"></div>
              
              <div className="relative w-24 h-24 shrink-0">
                 <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 to-cyan-500 rounded-full blur-md opacity-50"></div>
                 <div className="w-full h-full rounded-full bg-[#0a1116] border-2 border-cyan-500/30 flex items-center justify-center relative z-10 overflow-hidden shadow-2xl">
                    <img 
                        src="https://api.dicebear.com/9.x/initials/svg?seed=SR&backgroundColor=1e293b&textColor=38bdf8&fontWeight=900" 
                        alt="Selvaranjan" 
                        className="w-full h-full object-cover" 
                    />
                 </div>
              </div>
              
              <div className="relative z-10">
                 <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-900/30 text-cyan-400 border border-cyan-500/20 uppercase tracking-widest">FOUNDER OF BUBUBAI</span>
                 </div>
                 <h3 className="text-2xl font-bold text-white mb-2">Selvaranjan</h3>
                 <p className="text-sm text-slate-400 leading-relaxed font-light">
                    The architect behind B³, dedicated to creating ethical, powerful, and accessible AI solutions for humanity.
                 </p>
              </div>
           </div>

           <div className="text-center pt-2">
              <p className="text-[10px] text-slate-600 uppercase tracking-[0.2em]">
                 © {new Date().getFullYear()} BububAI Research • Created by Selvaranjan
              </p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default AboutModal;
