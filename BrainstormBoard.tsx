
import React, { useState, useRef, useEffect } from 'react';
import { X, Plus, Sparkles, Lightbulb, Users, Trophy, Play, Pause, Save, RotateCcw, PenTool, LayoutGrid } from 'lucide-react';
import { StickyNote } from '../types';
import { getBrainstormSuggestions } from '../services/geminiService';
import { v4 as uuidv4 } from 'uuid';

interface BrainstormBoardProps {
  isOpen: boolean;
  onClose: () => void;
}

const COLORS = [
  'bg-yellow-300', // Yellow
  'bg-cyan-300',   // Cyan
  'bg-pink-300',   // Pink
  'bg-lime-300',   // Green
  'bg-orange-300'  // Orange
];

const BrainstormBoard: React.FC<BrainstormBoardProps> = ({ isOpen, onClose }) => {
  const [topic, setTopic] = useState('Future of AI Interfaces');
  const [notes, setNotes] = useState<StickyNote[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isChallengeActive, setIsChallengeActive] = useState(false);
  const [timer, setTimer] = useState(60);
  const [score, setScore] = useState(0);
  const [showInput, setShowInput] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');

  // Challenge Timer
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isChallengeActive && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setIsChallengeActive(false);
    }
    return () => clearInterval(interval);
  }, [isChallengeActive, timer]);

  const addNote = (text: string, author: 'user' | 'ai') => {
    const newNote: StickyNote = {
      id: uuidv4(),
      text,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      author,
      rotation: Math.random() * 6 - 3, // Random rotation -3 to 3 deg
      likes: 0
    };
    setNotes(prev => [...prev, newNote]);
    if (isChallengeActive && author === 'user') {
        setScore(prev => prev + 10);
    }
  };

  const handleAICollaborate = async () => {
    setIsGenerating(true);
    try {
        const suggestions = await getBrainstormSuggestions(topic, notes);
        suggestions.forEach(s => addNote(s, 'ai'));
    } catch (e) {
        console.error("Brainstorm failed", e);
    } finally {
        setIsGenerating(false);
    }
  };

  const handleUserAdd = () => {
    if (newNoteText.trim()) {
        addNote(newNoteText, 'user');
        setNewNoteText('');
        setShowInput(false);
    }
  };

  const toggleChallenge = () => {
    if (isChallengeActive) {
        setIsChallengeActive(false);
        setTimer(60);
    } else {
        setIsChallengeActive(true);
        setScore(0);
        setTimer(60);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-[#1a1a1a] flex flex-col animate-in zoom-in-95 duration-300 font-sans">
      
      {/* Navbar */}
      <div className="bg-[#111] border-b border-white/10 px-6 py-4 flex items-center justify-between shadow-xl relative z-10">
          <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-lg shadow-purple-900/30">
                  <PenTool className="text-white" size={20} />
              </div>
              <div>
                  <h1 className="text-white font-bold text-lg tracking-tight">Quantum Canvas</h1>
                  <input 
                    type="text" 
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="bg-transparent border-none text-slate-400 text-sm focus:text-white focus:outline-none w-64"
                    placeholder="Enter Brainstorm Topic..."
                  />
              </div>
          </div>

          <div className="flex items-center gap-4">
              {/* Gamification Bar */}
              <div className={`flex items-center gap-3 px-4 py-2 rounded-full border transition-all ${isChallengeActive ? 'bg-amber-900/20 border-amber-500/50' : 'bg-white/5 border-white/10'}`}>
                  {isChallengeActive ? (
                      <>
                        <span className="text-amber-400 font-mono font-bold">{timer}s</span>
                        <div className="h-4 w-px bg-amber-500/30"></div>
                        <span className="text-white font-bold text-sm">Score: {score}</span>
                      </>
                  ) : (
                      <span className="text-slate-400 text-xs flex items-center gap-2">
                        <Trophy size={14} /> Ready to Play?
                      </span>
                  )}
                  <button onClick={toggleChallenge} className="p-1 rounded-full hover:bg-white/10 text-white transition-colors">
                      {isChallengeActive ? <Pause size={14} /> : <Play size={14} />}
                  </button>
              </div>

              <div className="h-6 w-px bg-white/10 mx-2"></div>

              <button 
                onClick={handleAICollaborate}
                disabled={isGenerating}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-600 to-teal-600 hover:brightness-110 text-white rounded-lg font-bold text-sm shadow-lg shadow-cyan-900/20 transition-all disabled:opacity-50"
              >
                  {isGenerating ? <Sparkles className="animate-spin" size={16} /> : <Sparkles size={16} />}
                  <span>AI Spark</span>
              </button>

              <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors">
                  <X size={24} />
              </button>
          </div>
      </div>

      {/* Board Area */}
      <div className="flex-1 relative overflow-hidden bg-[#1a1a1a] p-8 overflow-y-auto custom-scrollbar">
          {/* Grid Background */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>

          {/* Empty State */}
          {notes.length === 0 && (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 pointer-events-none opacity-50">
                 <LayoutGrid size={64} className="mb-4" />
                 <p className="text-lg font-medium">The canvas is empty.</p>
                 <p className="text-sm">Add a note or ask AI to spark ideas.</p>
             </div>
          )}

          {/* Notes Grid - Simple Masonry-like Flex */}
          <div className="flex flex-wrap gap-6 justify-center content-start min-h-full pb-20">
              {notes.map((note) => (
                  <div 
                    key={note.id}
                    className={`relative w-64 h-64 p-6 shadow-xl flex flex-col justify-between transition-transform hover:scale-105 hover:z-20 animate-in zoom-in duration-300 cursor-move group ${note.color}`}
                    style={{ transform: `rotate(${note.rotation}deg)` }}
                  >
                      <div className="font-handwriting text-slate-900 text-xl font-medium leading-relaxed" style={{ fontFamily: '"Comic Sans MS", "Chalkboard SE", sans-serif' }}>
                          {note.text}
                      </div>
                      <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center gap-1">
                              {note.author === 'ai' && (
                                  <span className="bg-black/10 px-2 py-0.5 rounded text-[10px] font-bold text-slate-800 uppercase flex items-center gap-1">
                                      <Sparkles size={10} /> AI
                                  </span>
                              )}
                          </div>
                          <button className="text-slate-700/50 hover:text-slate-900 transition-colors">
                              <Users size={16} />
                          </button>
                      </div>
                      {/* Pin Graphic */}
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-red-500 shadow-sm border border-black/20 z-10"></div>
                  </div>
              ))}
          </div>

          {/* Floating Action Button */}
          <div className="fixed bottom-8 right-8 flex flex-col gap-4 items-end">
              {showInput && (
                  <div className="bg-white p-4 rounded-2xl shadow-2xl w-80 mb-2 animate-in slide-in-from-bottom-10">
                      <textarea
                        autoFocus
                        value={newNoteText}
                        onChange={(e) => setNewNoteText(e.target.value)}
                        placeholder="Type your idea..."
                        className="w-full h-32 resize-none outline-none text-slate-800 text-lg font-medium placeholder-slate-400"
                        onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleUserAdd(); }}}
                      />
                      <div className="flex justify-end gap-2 mt-2">
                          <button onClick={() => setShowInput(false)} className="px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-100 rounded-lg">Cancel</button>
                          <button onClick={handleUserAdd} className="px-4 py-1.5 text-sm bg-black text-white rounded-lg font-bold hover:bg-slate-800">Add Note</button>
                      </div>
                  </div>
              )}
              
              <button 
                onClick={() => setShowInput(!showInput)}
                className="w-16 h-16 rounded-full bg-white text-black shadow-2xl shadow-white/20 flex items-center justify-center hover:scale-110 transition-transform"
              >
                  <Plus size={32} />
              </button>
          </div>
      </div>
    </div>
  );
};

export default BrainstormBoard;
