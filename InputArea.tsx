import React, { useState, useRef, ChangeEvent, useEffect } from 'react';
import { Send, Paperclip, X, Mic, MicOff, Phone, Video, Zap, Brain, Cpu, Sparkles, ChevronUp, Layers, Aperture, HeartPulse } from 'lucide-react';

interface InputAreaProps {
  onSendMessage: (text: string, images: string[], videos: string[]) => void;
  isLoading: boolean;
  onStartLiveCall?: () => void;
  onOpenMoodWidget?: () => void; // New prop for mood trigger
}

const InputArea: React.FC<InputAreaProps> = ({ onSendMessage, isLoading, onStartLiveCall, onOpenMoodWidget }) => {
  const [text, setText] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [videos, setVideos] = useState<string[]>([]); // Base64 videos
  const [isListening, setIsListening] = useState(false);
  const [showPowerInfo, setShowPowerInfo] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const handleTextChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    autoGrow();
  };

  const autoGrow = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Simple check for file size (limit to ~20MB for inline base64 performance)
      if (file.size > 20 * 1024 * 1024) {
        alert("File too large. Please upload files under 20MB for analysis.");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          if (file.type.startsWith('video/')) {
            setVideos(prev => [...prev, reader.result as string]);
          } else {
            setImages((prev) => [...prev, reader.result as string]);
          }
        }
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeVideo = (index: number) => {
    setVideos((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0])
        .map((result) => result.transcript)
        .join('');
      setText(transcript);
      autoGrow();
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
    recognitionRef.current = recognition;
  };

  const handleSend = () => {
    if ((!text.trim() && images.length === 0 && videos.length === 0) || isLoading) return;
    onSendMessage(text, images, videos);
    setText('');
    setImages([]);
    setVideos([]);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  return (
    <div className="p-4 bg-white/5 backdrop-blur-2xl border-t border-white/10 transition-all z-20">
      <div className="max-w-3xl mx-auto">
        {/* Preview Area */}
        {(images.length > 0 || videos.length > 0) && (
          <div className="flex gap-3 mb-3 overflow-x-auto py-2 animate-in fade-in slide-in-from-bottom-2">
            {images.map((img, idx) => (
              <div key={`img-${idx}`} className="relative group w-16 h-16 shrink-0">
                <img src={img} alt="preview" className="w-full h-full object-cover rounded-lg border border-white/10 shadow-md" />
                <button
                  onClick={() => removeImage(idx)}
                  className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-all shadow-sm transform scale-75"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            {videos.map((vid, idx) => (
              <div key={`vid-${idx}`} className="relative group w-16 h-16 shrink-0 bg-black rounded-lg border border-white/10 overflow-hidden flex items-center justify-center">
                <Video size={24} className="text-white/50" />
                <button
                  onClick={() => removeVideo(idx)}
                  className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-all shadow-sm transform scale-75"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className={`relative bg-white/5 backdrop-blur-sm border rounded-3xl shadow-lg transition-all group 
          ${isListening 
            ? 'border-red-500/50 ring-2 ring-red-500/20' 
            : 'border-white/10 hover:border-white/20 focus-within:border-cyan-500/50 focus-within:ring-2 focus-within:ring-cyan-500/20'}`}
        >
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder={isListening ? "Listening..." : "Ask anything..."}
            rows={1}
            className="w-full bg-transparent text-slate-100 placeholder-slate-400 px-5 py-4 pr-40 rounded-3xl focus:outline-none resize-none custom-scrollbar max-h-[150px] leading-relaxed"
          />
          
          <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-black/20 rounded-2xl p-1 backdrop-blur-md border border-white/5">
             
             {/* Mood Trigger */}
             {onOpenMoodWidget && (
               <button
                 onClick={onOpenMoodWidget}
                 className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-cyan-900/30 rounded-xl transition-all"
                 title="Detect Mood & Action"
               >
                 <HeartPulse size={18} />
               </button>
             )}

             {onStartLiveCall && (
               <button
                onClick={onStartLiveCall}
                className="p-2 text-slate-400 hover:text-white hover:bg-green-500/80 rounded-xl transition-all"
                title="Start Live Call"
               >
                <Phone size={18} />
               </button>
             )}

             <button
              onClick={toggleListening}
              className={`p-2 rounded-xl transition-all duration-300 ${isListening ? 'text-red-100 bg-red-600 animate-pulse' : 'text-slate-400 hover:text-white hover:bg-white/10'}`}
              title="Voice Input"
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept="image/*,video/*"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
              title="Attach Image/Video"
            >
              <Paperclip size={18} />
            </button>
            
            <button
              onClick={handleSend}
              disabled={(!text.trim() && images.length === 0 && videos.length === 0) || isLoading}
              className={`p-2 rounded-xl transition-all duration-300 flex items-center justify-center ml-1
                ${(!text.trim() && images.length === 0 && videos.length === 0) || isLoading
                  ? 'bg-white/5 text-slate-600 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-cyan-600 to-teal-600 hover:brightness-110 text-white shadow-lg shadow-cyan-500/30'}
              `}
            >
              <Send size={18} />
            </button>
          </div>
        </div>

        {/* Footer Area with Power Feature Reveal */}
        <div className="relative mt-4 flex flex-col items-center justify-center">
            
            <button 
                onClick={() => setShowPowerInfo(!showPowerInfo)}
                className="group relative flex items-center justify-center gap-3 py-2 px-6 rounded-full transition-all duration-500 hover:bg-white/5"
            >
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-500/0 via-cyan-500/5 to-cyan-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-md"></div>
                
                <span className="text-[12px] font-black tracking-[0.4em] text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-cyan-300 bg-[length:200%_auto] drop-shadow-[0_0_15px_rgba(34,211,238,0.5)] group-hover:text-cyan-100 group-hover:tracking-[0.5em] transition-all duration-500 select-none">
                    BUBUBAI
                </span>
                
                {isListening && <span className="text-red-400 text-[10px] font-bold animate-pulse tracking-wide absolute -right-20">• LIVE</span>}
                
                <ChevronUp size={12} className={`text-cyan-500/50 transition-transform duration-300 ${showPowerInfo ? 'rotate-180' : ''}`} />
            </button>

            {/* Power Feature Reveal Card */}
            {showPowerInfo && (
                <div className="w-full max-w-2xl mt-4 animate-in slide-in-from-bottom-4 fade-in duration-500 relative z-50">
                    <div className="relative bg-[#0a1116]/95 backdrop-blur-xl border border-cyan-500/30 rounded-2xl p-6 shadow-[0_0_60px_rgba(8,145,178,0.15)] overflow-hidden">
                        {/* Decorative background elements */}
                        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"></div>
                        <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
                        
                        <div className="flex flex-col md:flex-row items-start gap-5 relative z-10">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-600 to-blue-700 flex items-center justify-center shadow-lg shadow-cyan-900/40 shrink-0 border border-white/10 group">
                                <Zap className="text-white fill-white group-hover:scale-110 transition-transform" size={28} />
                            </div>
                            
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <h3 className="text-lg font-bold text-white tracking-tight">
                                        The BBB Power Core
                                    </h3>
                                    <span className="px-2 py-0.5 rounded bg-cyan-950/50 border border-cyan-500/30 text-[10px] font-bold text-cyan-400 tracking-wider">
                                        QUANTUM AGENT
                                    </span>
                                </div>
                                
                                <div className="text-sm text-slate-300 leading-relaxed font-light mb-4 space-y-3">
                                    <p>
                                        Imagine an advanced AI assistant named <strong className="text-white">BBB (BububAI)</strong> with a breakthrough feature that NO other AI has. 
                                        BBB can instantly understand and combine <span className="text-cyan-200">videos, audio, images, sketches, and text</span> shared by a user, then use quantum-powered reasoning 
                                        and synthetic memory to generate personalized solutions, business strategies, creative works, or even control devices with your thoughts.
                                    </p>
                                    <p>
                                        It continuously improves, adapts, and works as an autonomous agent, offering emotional intelligence and real-world decision-making. 
                                        BBB’s unique capability transforms the way people solve problems, create, and interact.
                                    </p>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400 bg-black/30 p-2.5 rounded-lg border border-white/5 hover:border-cyan-500/20 transition-colors">
                                        <Brain size={14} className="text-purple-400" /> 
                                        <span>Synthetic Memory</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400 bg-black/30 p-2.5 rounded-lg border border-white/5 hover:border-cyan-500/20 transition-colors">
                                        <Cpu size={14} className="text-cyan-400" /> 
                                        <span>Quantum Reasoning</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400 bg-black/30 p-2.5 rounded-lg border border-white/5 hover:border-cyan-500/20 transition-colors">
                                        <Sparkles size={14} className="text-amber-400" /> 
                                        <span>Autonomous Agent</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400 bg-black/30 p-2.5 rounded-lg border border-white/5 hover:border-cyan-500/20 transition-colors">
                                        <Video size={14} className="text-rose-400" /> 
                                        <span>Multi-Modal Fusion</span>
                                    </div>
                                     <div className="flex items-center gap-2 text-xs font-medium text-slate-400 bg-black/30 p-2.5 rounded-lg border border-white/5 hover:border-cyan-500/20 transition-colors col-span-2">
                                        <Aperture size={14} className="text-emerald-400" /> 
                                        <span>Thought-Control Interface</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>

      </div>
    </div>
  );
};

export default InputArea;