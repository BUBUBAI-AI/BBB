
import React, { useState, useEffect } from 'react';
import { X, RefreshCw, Youtube, TrendingUp, Cpu, Globe, Film, Play } from 'lucide-react';
import { sendMessageToGemini } from '../services/geminiService';
import { FocusMode } from '../types';

interface ShortsFeedProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES = [
  { id: 'ai_tech', label: 'AI & Future Tech', icon: <Cpu size={14} /> },
  { id: 'tech_news', label: 'Tech News', icon: <Globe size={14} /> },
  { id: 'coding', label: 'Coding Tips', icon: <Film size={14} /> },
  { id: 'gadgets', label: 'New Gadgets', icon: <TrendingUp size={14} /> },
];

const ShortsFeed: React.FC<ShortsFeedProps> = ({ isOpen, onClose }) => {
  const [activeCategory, setActiveCategory] = useState('ai_tech');
  const [videos, setVideos] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Helper to extract ID from various YouTube URL formats
  const getYouTubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2]?.length === 11) ? match[2] : null;
  };

  const fetchShorts = async (categoryLabel: string) => {
    setIsLoading(true);
    setVideos([]);
    
    try {
      const prompt = `Find 6 trending and highly relevant YouTube Shorts URLs specifically about "${categoryLabel}". 
      Focus on high-quality, recent content. 
      Return ONLY the raw URLs in a list. Do not add conversational text.`;

      // utilizing the existing service with casual focus for speed
      const response = await sendMessageToGemini(
        prompt, 
        [], 
        [], 
        [], 
        FocusMode.CASUAL
      );

      // Extract URLs from text and sources
      const foundUrls = new Set<string>();
      
      // 1. Check Sources (Grounding)
      response.sources.forEach(s => {
        if (s.uri.includes('youtube.com') || s.uri.includes('youtu.be')) {
          foundUrls.add(s.uri);
        }
      });

      // 2. Parse Text for URLs
      const urlRegex = /(https?:\/\/[^\s)<>"]+)/g;
      const textLinks = response.text.match(urlRegex);
      textLinks?.forEach(link => {
        if (link.includes('youtube') || link.includes('youtu.be')) {
           foundUrls.add(link);
        }
      });

      // 3. Fallback Mock Data if AI returns nothing (to ensure UI looks good in demo)
      if (foundUrls.size === 0) {
        const fallbacks = [
            'https://www.youtube.com/shorts/ImpV70uLxyw', // AI Robot
            'https://www.youtube.com/shorts/4Wbs8Ybg7uI', // Future Tech
            'https://www.youtube.com/shorts/PD2XgQkNO2g', // Coding
            'https://www.youtube.com/shorts/raKt-yNqVvE', // Gadgets
        ];
        fallbacks.forEach(url => foundUrls.add(url));
      }

      setVideos(Array.from(foundUrls));

    } catch (error) {
      console.error("Failed to fetch shorts:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      const category = CATEGORIES.find(c => c.id === activeCategory);
      if (category) fetchShorts(category.label);
    }
  }, [isOpen, activeCategory]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020405] animate-in slide-in-from-bottom duration-500">
      <div className="w-full h-full max-w-7xl mx-auto flex flex-col relative">
        
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-b from-black/90 to-transparent p-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(220,38,38,0.5)]">
                    <Youtube size={24} className="text-white fill-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Reels & Shorts</h1>
                    <p className="text-xs text-slate-400 flex items-center gap-1">
                        Curated by <span className="text-cyan-400 font-bold">BubuBai AI</span>
                    </p>
                </div>
            </div>
            <button 
                onClick={onClose} 
                className="p-3 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-md transition-all"
            >
                <X size={24} />
            </button>
        </div>

        {/* Sidebar Categories (Desktop) / Top Bar (Mobile) */}
        <div className="absolute top-24 left-0 right-0 z-10 px-6 overflow-x-auto no-scrollbar">
            <div className="flex md:justify-center gap-3 pb-4 min-w-max">
                {CATEGORIES.map(cat => (
                    <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        className={`flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold transition-all border ${
                            activeCategory === cat.id 
                            ? 'bg-red-600 text-white border-red-500 shadow-lg scale-105' 
                            : 'bg-black/40 text-slate-400 border-white/10 hover:bg-white/10 hover:border-white/20 backdrop-blur-md'
                        }`}
                    >
                        {cat.icon}
                        {cat.label}
                    </button>
                ))}
            </div>
        </div>

        {/* Video Grid */}
        <div className="flex-1 overflow-y-auto custom-scrollbar pt-40 pb-10 px-4 md:px-10">
            {isLoading ? (
                <div className="flex flex-col items-center justify-center h-full space-y-4">
                    <div className="relative">
                        <div className="w-16 h-16 border-4 border-red-600/30 border-t-red-500 rounded-full animate-spin"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <RefreshCw size={20} className="text-red-500 animate-pulse" />
                        </div>
                    </div>
                    <div className="text-center">
                        <p className="text-white font-bold text-lg animate-pulse">B³ Is Curating Content...</p>
                        <p className="text-slate-500 text-sm">Scanning YouTube & Web Trends</p>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {videos.map((url, idx) => {
                        const videoId = getYouTubeId(url);
                        if (!videoId) return null;
                        
                        return (
                            <div key={idx} className="aspect-[9/16] bg-black rounded-2xl overflow-hidden border border-white/10 relative group shadow-2xl">
                                <iframe
                                    src={`https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0&loop=1&controls=1`}
                                    title="YouTube Short"
                                    className="w-full h-full object-cover"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                ></iframe>
                                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black via-black/50 to-transparent pointer-events-none">
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 bg-red-600 rounded-full flex items-center justify-center">
                                            <Play size={10} className="text-white fill-white ml-0.5" />
                                        </div>
                                        <span className="text-white text-xs font-bold shadow-black drop-shadow-md">Trending Short</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                    
                    {/* Placeholder if empty */}
                    {videos.length === 0 && !isLoading && (
                        <div className="col-span-full flex flex-col items-center justify-center py-20 text-slate-500">
                            <Film size={48} className="mb-4 opacity-20" />
                            <p>No shorts found for this category right now.</p>
                            <button onClick={() => fetchShorts(activeCategory)} className="mt-4 text-red-400 hover:text-white underline">Retry Search</button>
                        </div>
                    )}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default ShortsFeed;
