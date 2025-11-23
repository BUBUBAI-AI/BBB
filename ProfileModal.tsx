
import React, { useState } from 'react';
import { X, Camera, Sparkles, Loader2, Check, User, Wand2 } from 'lucide-react';
import { generateImage } from '../services/geminiService';
import { UserProfile } from '../types';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onSave: (updatedProfile: UserProfile) => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, userProfile, onSave }) => {
  const [name, setName] = useState(userProfile.name);
  const [bio, setBio] = useState(userProfile.bio);
  const [avatar, setAvatar] = useState(userProfile.avatar);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGeneratingAvatar, setIsGeneratingAvatar] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleGenerateAvatar = async () => {
    if (!aiPrompt) return;
    setIsGeneratingAvatar(true);
    try {
      // Enhanced prompt to ensure good avatar results
      const fullPrompt = `A professional, artistic profile picture avatar for a user. Style: ${aiPrompt}. High quality, centered, vibrant colors, digital art style.`;
      const image = await generateImage(fullPrompt);
      setAvatar(image);
    } catch (error) {
      console.error("Failed to generate avatar", error);
      alert("AI Generation failed. Please try a different prompt.");
    } finally {
      setIsGeneratingAvatar(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') setAvatar(reader.result);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      const updatedProfile: UserProfile = {
        ...userProfile,
        name,
        bio,
        avatar
      };
      onSave(updatedProfile);
      setIsSaving(false);
      onClose();
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-[#0a1116] border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-[#05080a]">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-cyan-900/30 flex items-center justify-center text-cyan-400">
                <User size={18} />
             </div>
             <h2 className="text-xl font-bold text-white tracking-tight">Modify Profile</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar">
           {/* Avatar Section */}
           <div className="flex flex-col items-center mb-8">
              <div className="relative w-28 h-28 rounded-full bg-[#0f1820] border-2 border-dashed border-slate-700 flex items-center justify-center overflow-hidden group mb-6 shadow-[0_0_30px_rgba(8,145,178,0.2)]">
                {avatar ? (
                  <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User size={40} className="text-slate-600" />
                )}
                
                <input type="file" id="profile-avatar-upload" className="hidden" onChange={handleFileSelect} accept="image/*" />
                <label htmlFor="profile-avatar-upload" className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center cursor-pointer transition-all duration-300">
                  <Camera size={24} className="text-white mb-1" />
                  <span className="text-[10px] text-slate-300 uppercase tracking-wider font-bold">Upload</span>
                </label>
              </div>
              
              <div className="w-full bg-[#0f1820] p-4 rounded-xl border border-white/5">
                <label className="text-[10px] font-bold text-cyan-400 mb-2 block flex items-center gap-2 tracking-widest uppercase">
                  <Wand2 size={12} /> Generate Avatar with AI
                </label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={aiPrompt} 
                    onChange={(e) => setAiPrompt(e.target.value)} 
                    className="flex-1 bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:border-cyan-500/50 outline-none placeholder-slate-600"
                    placeholder="e.g. Futuristic cyberpunk warrior..."
                  />
                  <button 
                    onClick={handleGenerateAvatar}
                    disabled={isGeneratingAvatar || !aiPrompt}
                    className="bg-cyan-700 hover:bg-cyan-600 text-white px-3 py-2 rounded-lg flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isGeneratingAvatar ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Display Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  className="w-full bg-[#05080a] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-cyan-500/50 outline-none transition-all focus:bg-black/40"
                  placeholder="Your Name"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Bio / Status</label>
                <textarea 
                  value={bio} 
                  onChange={(e) => setBio(e.target.value)} 
                  rows={3}
                  className="w-full bg-[#05080a] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-cyan-500/50 outline-none transition-all resize-none focus:bg-black/40"
                  placeholder="Tell us about yourself..."
                />
              </div>
            </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/5 bg-[#05080a] flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors"
          >
            Discard
          </button>
          <button 
            onClick={handleSave}
            disabled={isSaving || !name}
            className="bg-gradient-to-r from-cyan-600 to-teal-600 hover:brightness-110 text-white font-bold py-2 px-6 rounded-xl shadow-[0_0_20px_rgba(8,145,178,0.3)] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            Save Profile
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
