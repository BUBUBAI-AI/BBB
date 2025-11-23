
import React, { useState, useEffect } from 'react';
import { X, RefreshCw, Globe, TrendingUp, Newspaper, ExternalLink, Calendar, Briefcase, Code } from 'lucide-react';
import { sendMessageToGemini } from '../services/geminiService';
import { FocusMode } from '../types';
import ReactMarkdown from 'react-markdown';

interface NewsFeedProps {
  isOpen: boolean;
  onClose: () => void;
}

const NewsFeed: React.FC<NewsFeedProps> = ({ isOpen, onClose }) => {
  const [newsContent, setNewsContent] = useState<string>('');
  const [sources, setSources] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'world' | 'tech' | 'business' | 'sports' | 'jobs' | 'technical'>('world');

  const fetchNews = async (category: string) => {
    setIsLoading(true);
    setNewsContent('');
    setSources([]);

    try {
      const date = new Date().toDateString();
      let categoryPrompt = category;
      
      // Enhance prompt for specific categories to get better results
      if (category === 'jobs') categoryPrompt = 'Job Market, Career Trends, and Employment';
      if (category === 'technical') categoryPrompt = 'Technical Engineering, Software Development, and Deep Tech';

      const prompt = `Act as a professional news anchor. Provide a comprehensive summary of the top 5 most important ${categoryPrompt} news stories for today, ${date}. 
      
      Format Requirements:
      - Use a clear Headline for each story (Bold).
      - Provide a 2-sentence summary.
      - Add a relevant emoji for each headline.
      - Be objective and factual.
      - Use bullet points.
      
      Do not add conversational filler. Just the news.`;

      const response = await sendMessageToGemini(
        prompt, 
        [], 
        [], 
        [], 
        FocusMode.PROFESSIONAL
      );

      setNewsContent(response.text);
      setSources(response.sources || []);

    } catch (error) {
      console.error("Failed to fetch news:", error);
      setNewsContent("Unable to load the live news feed at this moment. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchNews(activeTab);
    }
  }, [isOpen, activeTab]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020405] animate-in slide-in-from-right duration-500">
      <div className="w-full h-full max-w-7xl mx-auto flex flex-col relative bg-[#0a1116]">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-900/40 to-black p-6 flex items-center justify-between border-b border-orange-500/20">
            <div className="flex items-center gap-4">
                {/* Custom BBB Logo - Orange/Gold Variant */}
                <div className="relative w-12 h-12 bg-gradient-to-br from-orange-600 to-amber-600 rounded-xl flex items-center justify-center shadow-[0_0_30px_rgba(245,158,11,0.4)] border border-white/10 group overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[200%] animate-[shimmer_3s_infinite]"></div>
                    <span className="text-white font-black text-xl tracking-tighter drop-shadow-md">BBB</span>
                </div>
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tighter italic uppercase flex items-center gap-2">
                        BBB <span className="text-orange-500">NEWS</span>
                    </h1>
                    <p className="text-xs text-orange-200/60 font-mono tracking-widest uppercase">
                        Live Global Briefing • {new Date().toLocaleDateString()}
                    </p>
                </div>
            </div>
            <button 
                onClick={onClose} 
                className="p-3 bg-white/5 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-all border border-white/5"
            >
                <X size={24} />
            </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 py-4 border-b border-white/5 flex gap-2 overflow-x-auto no-scrollbar">
            {[
                { id: 'world', label: 'Global Headlines', icon: <Globe size={16} /> },
                { id: 'tech', label: 'Technology', icon: <RefreshCw size={16} /> },
                { id: 'business', label: 'Business', icon: <TrendingUp size={16} /> },
                { id: 'jobs', label: 'Jobs & Careers', icon: <Briefcase size={16} /> },
                { id: 'technical', label: 'Technical & Eng', icon: <Code size={16} /> },
                { id: 'sports', label: 'Sports', icon: <Calendar size={16} /> }
            ].map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold uppercase tracking-wide transition-all whitespace-nowrap ${
                        activeTab === tab.id 
                        ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/50' 
                        : 'bg-[#16222e] text-slate-500 hover:bg-[#1e2e3e] hover:text-slate-300'
                    }`}
                >
                    {tab.icon}
                    {tab.label}
                </button>
            ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-10 flex flex-col md:flex-row gap-8">
            
            {/* Main News Column */}
            <div className="flex-1">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-20 space-y-6 animate-pulse">
                        <div className="w-20 h-20 bg-orange-900/20 rounded-full flex items-center justify-center border border-orange-500/30">
                            <Newspaper size={32} className="text-orange-500" />
                        </div>
                        <div className="space-y-2 text-center">
                            <div className="h-4 w-48 bg-orange-900/20 rounded mx-auto"></div>
                            <div className="h-3 w-32 bg-orange-900/20 rounded mx-auto"></div>
                        </div>
                        <p className="text-orange-400 text-sm font-medium tracking-wider animate-pulse">FETCHING LIVE UPDATES...</p>
                    </div>
                ) : (
                    <div className="max-w-4xl mx-auto">
                        <div className="prose prose-invert prose-lg max-w-none">
                            <div className="bg-[#0f1820] border border-white/5 p-8 rounded-3xl shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-10">
                                    <Newspaper size={120} className="text-white" />
                                </div>
                                <ReactMarkdown
                                    components={{
                                        h1: ({node, ...props}) => <h1 {...props} className="text-3xl font-black text-white mb-6 border-b border-orange-500/30 pb-4" />,
                                        h2: ({node, ...props}) => <h2 {...props} className="text-xl font-bold text-orange-400 mt-8 mb-3 flex items-center gap-2" />,
                                        strong: ({node, ...props}) => <strong {...props} className="text-white font-bold" />,
                                        ul: ({node, ...props}) => <ul {...props} className="space-y-4" />,
                                        li: ({node, ...props}) => <li {...props} className="text-slate-300 leading-relaxed pl-2 border-l-2 border-orange-900/50" />,
                                        p: ({node, ...props}) => <p {...props} className="text-slate-400 mb-4" />
                                    }}
                                >
                                    {newsContent}
                                </ReactMarkdown>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Sidebar Sources */}
            <div className="w-full md:w-80 shrink-0 space-y-4">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Live Sources</h3>
                {sources.length > 0 ? (
                    sources.map((source, idx) => (
                        <a 
                            key={idx} 
                            href={source.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block p-4 bg-[#0f1820] hover:bg-[#16222e] border border-white/5 hover:border-orange-500/30 rounded-xl transition-all group"
                        >
                            <div className="flex items-start justify-between mb-1">
                                <span className="text-[10px] text-orange-500 font-bold uppercase">{new URL(source.uri).hostname.replace('www.', '')}</span>
                                <ExternalLink size={12} className="text-slate-600 group-hover:text-white" />
                            </div>
                            <div className="text-sm font-medium text-slate-300 group-hover:text-white line-clamp-2">
                                {source.title}
                            </div>
                        </a>
                    ))
                ) : (
                    <div className="text-slate-600 text-sm italic p-4 border border-white/5 rounded-xl text-center">
                        Sources will appear here once news is fetched.
                    </div>
                )}
                
                <div className="mt-8 p-6 bg-gradient-to-br from-orange-900/20 to-black border border-orange-500/20 rounded-2xl text-center">
                    <p className="text-xs text-orange-200/60 mb-2">POWERED BY</p>
                    <div className="text-xl font-black text-white tracking-widest">BUBUBAI AI</div>
                </div>
            </div>

        </div>
      </div>
    </div>
  );
};

export default NewsFeed;
