
import React, { useState } from 'react';
import { X, MessageSquare, Phone, Clock, Calendar, Trash2, ChevronRight, RotateCcw, Search } from 'lucide-react';
import { ChatSession, CallLog } from '../types';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  chatHistory: ChatSession[];
  callHistory: CallLog[];
  onClearHistory: () => void;
  onLoadChat?: (id: string) => void;
}

const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  chatHistory,
  callHistory,
  onClearHistory,
  onLoadChat
}) => {
  const [activeTab, setActiveTab] = useState<'chats' | 'calls'>('chats');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredChats = chatHistory.filter(chat => 
    chat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.preview.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredCalls = callHistory.filter(call => 
    formatDate(call.date).toLowerCase().includes(searchQuery.toLowerCase()) ||
    (call.status === 'completed' ? 'Conversation with Ranjan' : 'Connection Failed / Missed').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl h-[80vh] bg-[#0a1116] border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-[#05080a]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-900 to-teal-800 rounded-lg flex items-center justify-center border border-white/10">
              <span className="text-white font-bold">B³</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">History</h2>
              <p className="text-slate-500 text-xs">Your interactions with BubuBai</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="px-4 pt-4 pb-2 bg-[#05080a]">
           <div className="relative">
              <Search size={16} className="absolute left-3 top-3 text-slate-500" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={activeTab === 'chats' ? "Search conversations..." : "Search calls by date or status..."}
                className="w-full bg-[#0f1820] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 outline-none transition-all placeholder-slate-600"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-3 text-slate-500 hover:text-white"
                >
                  <X size={14} />
                </button>
              )}
           </div>
        </div>

        {/* Tabs */}
        <div className="flex px-4 pb-2 gap-2 bg-[#05080a] border-b border-white/5">
          <button
            onClick={() => setActiveTab('chats')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all ${
              activeTab === 'chats' 
                ? 'bg-cyan-900/20 text-cyan-400 border border-cyan-800/30' 
                : 'text-slate-500 hover:bg-white/5'
            }`}
          >
            <MessageSquare size={16} />
            Chat History
          </button>
          <button
            onClick={() => setActiveTab('calls')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all ${
              activeTab === 'calls' 
                ? 'bg-teal-900/20 text-teal-400 border border-teal-800/30' 
                : 'text-slate-500 hover:bg-white/5'
            }`}
          >
            <Phone size={16} />
            Call Logs
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
          
          {/* Chat History List */}
          {activeTab === 'chats' && (
            <div className="space-y-3">
              {filteredChats.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-500 py-12">
                  <MessageSquare size={48} className="mb-4 opacity-20" />
                  <p>{searchQuery ? 'No chats found matching your search.' : 'No previous chats found.'}</p>
                </div>
              ) : (
                filteredChats.map((chat) => (
                  <button 
                    key={chat.id} 
                    onClick={() => onLoadChat && onLoadChat(chat.id)}
                    className="w-full text-left group p-4 bg-[#0f1820] border border-white/5 hover:border-cyan-500/30 rounded-xl transition-all hover:bg-[#16222e] relative"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium text-slate-200 line-clamp-1 group-hover:text-cyan-400 transition-colors">{chat.title}</h3>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1 bg-black/20 px-2 py-1 rounded-full shrink-0 ml-2">
                        <Calendar size={10} />
                        {formatDate(chat.date)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400 line-clamp-2 mb-3">{chat.preview}</p>
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>{chat.messageCount} messages</span>
                      <div className="flex items-center gap-1 text-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity">
                        <RotateCcw size={12} />
                        <span>Restore Chat</span>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}

          {/* Call History List */}
          {activeTab === 'calls' && (
            <div className="space-y-3">
              {filteredCalls.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-500 py-12">
                  <Phone size={48} className="mb-4 opacity-20" />
                  <p>{searchQuery ? 'No calls found matching your search.' : 'No calls recorded yet.'}</p>
                </div>
              ) : (
                filteredCalls.map((call) => (
                  <div key={call.id} className="group p-4 bg-[#0f1820] border border-white/5 hover:border-teal-800/30 rounded-xl transition-all cursor-default">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium text-slate-200">Voice Call Session</h3>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1 bg-black/20 px-2 py-1 rounded-full">
                        <Calendar size={10} />
                        {formatDate(call.date)}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-3 mb-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          call.status === 'completed' ? 'bg-teal-900/20 text-teal-400' : 'bg-red-900/20 text-red-400'
                        }`}>
                          <Phone size={14} className={call.status === 'completed' ? '' : 'rotate-[135deg]'} />
                        </div>
                        <div className="text-sm text-slate-400">
                           {call.status === 'completed' 
                             ? 'Conversation with Ranjan' 
                             : 'Connection Failed / Missed'}
                        </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <div className="flex items-center gap-1">
                        <Clock size={12} />
                        <span>{formatDuration(call.durationSeconds)}</span>
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity text-teal-500 flex items-center gap-1">
                        <span>Log Only</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/5 bg-[#05080a] flex justify-between items-center">
          <span className="text-[10px] text-slate-600">
             History is stored locally. No audio is recorded.
          </span>
          <button 
            onClick={onClearHistory}
            className="flex items-center gap-2 px-3 py-1.5 text-xs text-red-400 hover:bg-red-900/10 rounded-lg transition-colors"
          >
            <Trash2 size={12} />
            Clear All History
          </button>
        </div>
      </div>
    </div>
  );
};

export default HistoryModal;
