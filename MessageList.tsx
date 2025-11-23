
import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Message, Role, GroundingSource } from '../types';
import { Bot, User, Globe, Loader2, ExternalLink, Volume2, Paperclip, ChevronDown, ChevronUp, Play, Youtube, Lightbulb, Code, PenTool, Search } from 'lucide-react';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
  onSpeak?: (text: string) => void;
  onSuggestionClick?: (text: string) => void;
}

const getYouTubeId = (url: string) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2]?.length === 11) ? match[2] : null;
};

const SourceCard: React.FC<{ source: GroundingSource, index: number }> = ({ source, index }) => (
  <a 
    href={source.uri} 
    target="_blank" 
    rel="noopener noreferrer"
    className="flex items-center gap-2 bg-[#0f1820] hover:bg-[#16222e] border border-white/10 hover:border-cyan-800/50 rounded-md px-3 py-2 max-w-[200px] transition-all group shadow-sm"
  >
    <div className="w-5 h-5 rounded-full bg-cyan-900/30 flex items-center justify-center text-cyan-400 text-xs font-bold shrink-0 border border-cyan-900/50">
      {index + 1}
    </div>
    <div className="overflow-hidden">
      <div className="text-xs text-slate-300 truncate font-medium group-hover:text-cyan-300 transition-colors">
        {source.title}
      </div>
      <div className="text-[10px] text-slate-500 truncate">
        {new URL(source.uri).hostname}
      </div>
    </div>
    <ExternalLink size={10} className="text-slate-600 group-hover:text-cyan-500 ml-auto shrink-0 transition-colors" />
  </a>
);

const AttachmentPreview: React.FC<{ images: string[] }> = ({ images }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (images.length === 0) return null;

  return (
    <div className="mb-2 flex flex-col items-end">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-[#16222e] border border-white/5 px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-cyan-300 hover:border-cyan-800/30 transition-all mb-1"
      >
        <Paperclip size={12} />
        <span>{images.length} Attachment{images.length > 1 ? 's' : ''}</span>
        {isOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
      </button>
      
      {isOpen && (
        <div className="flex flex-wrap gap-2 justify-end p-2 bg-black/20 rounded-lg border border-white/5 mt-1 animate-in fade-in slide-in-from-top-1">
          {images.map((img, idx) => (
            <img 
              key={idx} 
              src={img} 
              alt="Attachment" 
              className="w-24 h-24 object-cover rounded-md border border-slate-700/50 shadow-md" 
            />
          ))}
        </div>
      )}
    </div>
  );
};

const MessageList: React.FC<MessageListProps> = ({ messages, isLoading, onSpeak, onSuggestionClick }) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestions = [
    { text: "Analyze this code structure", icon: <Code size={14} /> },
    { text: "Generate a futuristic city image", icon: <PenTool size={14} /> },
    { text: "Search for latest AI news", icon: <Search size={14} /> },
    { text: "Create a 30-day workout plan", icon: <Lightbulb size={14} /> },
    { text: "Explain Quantum Entanglement", icon: <Bot size={14} /> },
    { text: "Write a short poem for Sindhu", icon: <PenTool size={14} /> }
  ];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
      {messages.length === 0 && (
        <div className="h-full flex flex-col items-center justify-center text-center p-8">
          <div className="relative w-24 h-24 bg-gradient-to-br from-cyan-900 to-teal-800 rounded-3xl flex items-center justify-center mb-8 shadow-[0_0_50px_rgba(8,145,178,0.2)] border border-white/10 animate-in zoom-in duration-500 overflow-hidden group">
            {/* Shine Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[200%] animate-[shimmer_3s_infinite]"></div>
            
            <span className="text-5xl text-white font-bold tracking-tighter relative z-10 drop-shadow-lg">B³</span>
          </div>
          
          {/* Interactive Welcome Title */}
          <button 
             onClick={() => setShowSuggestions(!showSuggestions)}
             className="group relative cursor-pointer"
          >
             <h2 className="text-4xl md:text-5xl font-extrabold mb-3 tracking-tight animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100 drop-shadow-lg">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-cyan-300 to-white bg-[length:200%_auto] animate-[shimmer_3s_linear_infinite]">
                  WELCOME
                </span>
             </h2>
             <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[10px] text-cyan-500/50 opacity-0 group-hover:opacity-100 transition-opacity">
                Click for Ideas
             </div>
          </button>
          
          <p className="text-cyan-400 font-medium tracking-widest text-sm uppercase mb-4 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200 mt-2">
            I AM BUBUBAI (B³)
          </p>
          
          <div className="max-w-md text-slate-500 text-xs italic leading-relaxed animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300 border-l-2 border-cyan-900/20 pl-4 mb-8">
             "Nanba, the money generated by this AI is not for my personal use; I intend to donate it to homeless people and charitable organizations."
          </div>

          {/* Suggestions Grid (Toggled) */}
          {showSuggestions && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-lg w-full animate-in fade-in slide-in-from-bottom-8">
               {suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => onSuggestionClick && onSuggestionClick(s.text)}
                    className="flex items-center gap-3 p-3 bg-[#0f1820] hover:bg-[#16222e] border border-white/5 hover:border-cyan-500/30 rounded-xl transition-all text-left group"
                  >
                     <div className="w-8 h-8 rounded-lg bg-black/30 flex items-center justify-center text-cyan-500 group-hover:text-white transition-colors">
                        {s.icon}
                     </div>
                     <span className="text-xs text-slate-300 group-hover:text-cyan-300 font-medium">{s.text}</span>
                  </button>
               ))}
            </div>
          )}
        </div>
      )}

      {messages.map((msg) => {
        // Detect YouTube Links in Text and Sources
        const videoIds = new Set<string>();
        const videoData: { id: string, url: string }[] = [];

        // Check Sources
        msg.sources?.forEach(s => {
            const id = getYouTubeId(s.uri);
            if (id && !videoIds.has(id)) {
                videoIds.add(id);
                videoData.push({ id, url: s.uri });
            }
        });

        // Check Text
        if (msg.text) {
            const urlRegex = /(https?:\/\/[^\s)<>"]+)/g;
            const textLinks = msg.text.match(urlRegex);
            textLinks?.forEach(link => {
                const id = getYouTubeId(link);
                if (id && !videoIds.has(id)) {
                    videoIds.add(id);
                    videoData.push({ id, url: link });
                }
            });
        }

        return (
        <div 
          key={msg.id} 
          className={`flex gap-4 ${msg.role === Role.USER ? 'justify-end' : 'justify-start'}`}
        >
          {/* Avatar - Model */}
          {msg.role === Role.MODEL && (
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-800 to-teal-700 flex items-center justify-center shrink-0 shadow-lg shadow-cyan-900/20 border border-white/10 self-start relative overflow-hidden">
               <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-[150%] animate-[shimmer_4s_infinite]"></div>
              <Bot size={18} className="text-white relative z-10" />
            </div>
          )}

          <div className={`flex flex-col max-w-[85%] md:max-w-[75%] ${msg.role === Role.USER ? 'items-end' : 'items-start'}`}>
            
            {/* User Image Attachments - Collapsible */}
            {msg.images && msg.images.length > 0 && (
              <AttachmentPreview images={msg.images} />
            )}

            {/* Text Bubble */}
            <div className="relative group">
              <div 
                className={`
                  px-5 py-3 rounded-2xl text-sm md:text-base leading-relaxed shadow-lg backdrop-blur-sm transition-all
                  ${msg.role === Role.USER 
                    ? 'bg-gradient-to-br from-indigo-600 via-purple-700 to-violet-800 text-white rounded-tr-none border border-white/10 shadow-indigo-900/30' 
                    : 'bg-[#0a1116] border border-white/5 text-slate-200 rounded-tl-none'}
                `}
              >
                {msg.role === Role.MODEL ? (
                  <div className="markdown-body">
                    <ReactMarkdown 
                        components={{
                          a: ({node, ...props}) => <a {...props} className="text-cyan-400 hover:text-cyan-300 hover:underline transition-colors" target="_blank" />,
                          p: ({node, ...props}) => <p {...props} className="mb-3 last:mb-0 leading-relaxed" />,
                          ul: ({node, ...props}) => <ul {...props} className="list-disc ml-4 mb-3 text-slate-300 space-y-1" />,
                          ol: ({node, ...props}) => <ol {...props} className="list-decimal ml-4 mb-3 text-slate-300 space-y-1" />,
                          li: ({node, ...props}) => <li {...props} className="pl-1" />,
                          code: ({node, ...props}) => <code {...props} className="bg-[#05080a] px-1.5 py-0.5 rounded text-xs font-mono text-cyan-200 border border-white/5" />,
                          pre: ({node, ...props}) => <pre {...props} className="bg-[#05080a] p-3 rounded-lg overflow-x-auto mb-3 border border-white/5 shadow-inner" />,
                          strong: ({node, ...props}) => <strong {...props} className="text-white font-bold" />,
                          h1: ({node, ...props}) => <h1 {...props} className="text-lg font-bold text-white mb-2 mt-4 border-b border-white/10 pb-1" />,
                          h2: ({node, ...props}) => <h2 {...props} className="text-base font-bold text-white mb-2 mt-3" />,
                          h3: ({node, ...props}) => <h3 {...props} className="text-sm font-bold text-slate-200 mb-1 mt-2" />,
                          blockquote: ({node, ...props}) => <blockquote {...props} className="border-l-2 border-cyan-700/50 pl-4 italic text-slate-400 my-2" />,
                        }}
                    >
                      {msg.text}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <span className="font-medium">{msg.text}</span>
                )}
              </div>
              
              {/* Speak Button for Model Messages */}
              {msg.role === Role.MODEL && onSpeak && !msg.isMediaGenerating && (
                <button 
                  onClick={() => onSpeak(msg.text)}
                  className="absolute -right-8 top-2 p-1.5 text-slate-600 hover:text-cyan-400 hover:bg-white/5 rounded-full transition-all opacity-0 group-hover:opacity-100"
                  title="Read Aloud (Ranjan)"
                >
                  <Volume2 size={14} />
                </button>
              )}
            </div>

            {/* Generated Media Display */}
            {msg.role === Role.MODEL && (
              <>
                {/* Loading State for Media */}
                {msg.isMediaGenerating && (
                  <div className="mt-3 w-full p-4 bg-[#0f1820] rounded-xl border border-cyan-900/30 flex items-center gap-3 animate-pulse">
                    <Loader2 size={20} className="animate-spin text-cyan-400" />
                    <div className="flex flex-col">
                       <span className="text-sm text-cyan-100 font-medium">Creating masterpiece...</span>
                       <span className="text-xs text-cyan-600/70">Using Pro Max Generation Tools</span>
                    </div>
                  </div>
                )}

                {/* Generated Image */}
                {msg.generatedImage && (
                  <div className="mt-3 rounded-xl overflow-hidden border border-white/10 shadow-2xl group/img relative max-w-md">
                    <img src={msg.generatedImage} alt="Generated by B3" className="w-full h-auto" />
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 opacity-0 group-hover/img:opacity-100 transition-opacity">
                      <span className="text-xs text-white font-mono uppercase tracking-widest">Generated Image</span>
                    </div>
                  </div>
                )}

                {/* Generated Video */}
                {msg.generatedVideo && (
                  <div className="mt-3 rounded-xl overflow-hidden border border-white/10 shadow-2xl max-w-md bg-black">
                     <video controls className="w-full h-auto" src={msg.generatedVideo}>
                        Your browser does not support the video tag.
                     </video>
                     <div className="p-2 bg-[#0a1116] text-[10px] text-slate-500 flex items-center gap-2">
                        <Play size={10} className="text-cyan-500" />
                        <span>Veo 1080p • Generated</span>
                     </div>
                  </div>
                )}

                {/* YouTube Video Results Grid */}
                {videoData.length > 0 && (
                    <div className="mt-3 w-full animate-in fade-in slide-in-from-top-2 duration-500">
                        <div className="flex items-center gap-2 text-slate-500 text-xs font-medium mb-2 uppercase tracking-wider">
                            <Youtube size={12} className="text-red-500" />
                            <span>Found Videos</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
                            {videoData.map((v) => (
                                <a 
                                    key={v.id}
                                    href={v.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="group relative aspect-video bg-black rounded-xl overflow-hidden border border-white/10 hover:border-red-500/50 transition-all shadow-lg"
                                >
                                    <img 
                                        src={`https://img.youtube.com/vi/${v.id}/mqdefault.jpg`} 
                                        alt="Video Thumbnail" 
                                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                                    />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="w-10 h-10 bg-red-600/90 text-white rounded-full flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                                            <Play size={16} className="ml-1 fill-current" />
                                        </div>
                                    </div>
                                    <div className="absolute bottom-2 right-2 bg-black/80 backdrop-blur px-2 py-1 rounded text-[10px] text-white font-bold flex items-center gap-1">
                                         <Youtube size={10} className="text-red-500" />
                                         <span>YouTube</span>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </div>
                )}
              </>
            )}

            {/* Sources / Grounding Display */}
            {msg.role === Role.MODEL && msg.sources && msg.sources.length > 0 && (
              <div className="mt-3 w-full animate-in fade-in slide-in-from-top-2 duration-500">
                <div className="flex items-center gap-2 text-slate-500 text-xs font-medium mb-2 uppercase tracking-wider">
                  <Globe size={12} className="text-cyan-700" />
                  <span>Sources</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {msg.sources.map((source, idx) => (
                    <SourceCard key={idx} source={source} index={idx} />
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Avatar - User */}
          {msg.role === Role.USER && (
            <div className="w-8 h-8 rounded-lg bg-[#16222e] border border-white/5 flex items-center justify-center shrink-0 self-start">
              <User size={18} className="text-indigo-400" />
            </div>
          )}
        </div>
      )})}

      {isLoading && (
        <div className="flex gap-4 justify-start">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-800 to-teal-700 flex items-center justify-center shrink-0 shadow-lg shadow-cyan-900/20 border border-white/10 relative overflow-hidden">
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-[150%] animate-[shimmer_2s_infinite]"></div>
            <Bot size={18} className="text-white relative z-10" />
          </div>
          <div className="flex items-center gap-2 bg-[#0a1116] border border-white/5 px-4 py-3 rounded-2xl rounded-tl-none">
            <Loader2 size={16} className="animate-spin text-cyan-400" />
            <span className="text-slate-400 text-sm animate-pulse">B3 is thinking...</span>
          </div>
        </div>
      )}
      
      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;
