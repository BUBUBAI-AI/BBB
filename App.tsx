
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import Sidebar from './components/Sidebar';
import MessageList from './components/MessageList';
import InputArea from './components/InputArea';
import LiveCallOverlay from './components/LiveCallOverlay';
import HistoryModal from './components/HistoryModal';
import ProfileModal from './components/ProfileModal';
import AboutModal from './components/AboutModal';
import ShortsFeed from './components/ShortsFeed';
import NewsFeed from './components/NewsFeed';
import AuthPage from './components/AuthPage';
import MoodWidget from './components/MoodWidget';
import BrainstormBoard from './components/BrainstormBoard';
import { Message, Role, FocusMode, UsageStats, ChatSession, CallLog, CustomPersona, UserProfile, MoodAnalysis } from './types';
import { sendMessageToGemini, generateImage, generateVideo } from './services/geminiService';
import { arrayBufferToBase64, decodeAudioData } from './services/audioUtils';
import { Menu } from 'lucide-react';

// Limit Constants
const LIMITS = {
  IMAGE: 20,
  VIDEO: 4
};

// Security Constants
const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 Minutes

function App() {
  // Auth State
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const [focusMode, setFocusMode] = useState<FocusMode>(FocusMode.CASUAL);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [isAutoReadEnabled, setIsAutoReadEnabled] = useState(true);
  const [isIncognito, setIsIncognito] = useState(false);
  const [isMoodCoreEnabled, setIsMoodCoreEnabled] = useState(true);

  // History State
  const [showHistory, setShowHistory] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatSession[]>([]);
  const [callHistory, setCallHistory] = useState<CallLog[]>([]);

  // Feed States
  const [isShortsFeedOpen, setIsShortsFeedOpen] = useState(false);
  const [isNewsFeedOpen, setIsNewsFeedOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isMoodWidgetOpen, setIsMoodWidgetOpen] = useState(false);
  const [isBrainstormOpen, setIsBrainstormOpen] = useState(false);

  // Mood State
  const [moodAnalysis, setMoodAnalysis] = useState<MoodAnalysis | null>(null);

  // Voice State (Text-to-Speech)
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');

  // Live Call State
  const [isLiveCallActive, setIsLiveCallActive] = useState(false);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [isLiveMicOn, setIsLiveMicOn] = useState(true);
  const [liveVolume, setLiveVolume] = useState(0);
  const [liveStartTime, setLiveStartTime] = useState<number>(0);
  const [livePersona, setLivePersona] = useState<'ranjan' | 'sindhu' | 'custom'>('ranjan');
  const [liveLanguage, setLiveLanguage] = useState<string>('English');
  const [customPersona, setCustomPersona] = useState<CustomPersona>({ name: 'Custom AI', description: 'A helpful assistant.' });
  
  // Refs for Live Call
  const liveSessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const outputContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  
  // Ref for mic state to avoid stale closures in audio processor
  const isLiveMicOnRef = useRef(true);

  // Inactivity Timer Ref
  const inactivityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Usage Stats
  const [usageStats, setUsageStats] = useState<UsageStats>({
    date: new Date().toISOString().split('T')[0],
    imageCount: 0,
    videoCount: 0
  });

  // Sync Mic Ref
  useEffect(() => {
    isLiveMicOnRef.current = isLiveMicOn;
  }, [isLiveMicOn]);

  // Initialize Session
  useEffect(() => {
    // Check Local Storage for Session
    const storedUser = localStorage.getItem('b3_user_profile');
    if (storedUser) {
        setUserProfile(JSON.parse(storedUser));
    }

    // Load Stats
    const savedStats = localStorage.getItem('b3_usage_stats');
    const today = new Date().toISOString().split('T')[0];
    
    if (savedStats) {
      const parsed: UsageStats = JSON.parse(savedStats);
      if (parsed.date === today) {
        setUsageStats(parsed);
      } else {
        const newStats = { date: today, imageCount: 0, videoCount: 0 };
        setUsageStats(newStats);
        localStorage.setItem('b3_usage_stats', JSON.stringify(newStats));
      }
    } else {
      localStorage.setItem('b3_usage_stats', JSON.stringify(usageStats));
    }

    // Load History
    const savedChatHistory = localStorage.getItem('b3_chat_history');
    const savedCallHistory = localStorage.getItem('b3_call_history');
    if (savedChatHistory) setChatHistory(JSON.parse(savedChatHistory));
    if (savedCallHistory) setCallHistory(JSON.parse(savedCallHistory));
  }, []);

  const handleLoginSuccess = (profile: UserProfile) => {
    setUserProfile(profile);
    localStorage.setItem('b3_user_profile', JSON.stringify(profile));
  };

  const handleLogout = useCallback(() => {
     setUserProfile(null);
     localStorage.removeItem('b3_user_profile');
     setMessages([]);
     setIsSidebarOpen(false);
  }, []);

  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    inactivityTimerRef.current = setTimeout(() => {
        if (userProfile) {
            console.log("Session Timeout - Locking");
        }
    }, INACTIVITY_TIMEOUT);
  }, [userProfile]);

  // Activity Listeners
  useEffect(() => {
    const events = ['mousemove', 'keydown', 'click', 'scroll'];
    const handler = () => resetInactivityTimer();

    events.forEach(event => window.addEventListener(event, handler));
    resetInactivityTimer(); // Start timer

    return () => {
      events.forEach(event => window.removeEventListener(event, handler));
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    };
  }, [resetInactivityTimer]);


  const handleUpdateProfile = (updatedProfile: UserProfile) => {
    setUserProfile(updatedProfile);
    localStorage.setItem('b3_user_profile', JSON.stringify(updatedProfile));
  };

  const updateUsage = (type: 'image' | 'video') => {
    setUsageStats(prev => {
      const newStats = {
        ...prev,
        imageCount: type === 'image' ? prev.imageCount + 1 : prev.imageCount,
        videoCount: type === 'video' ? prev.videoCount + 1 : prev.videoCount,
      };
      localStorage.setItem('b3_usage_stats', JSON.stringify(newStats));
      return newStats;
    });
  };

  const saveCallToHistory = (durationSeconds: number) => {
    if (isIncognito) return; // Privacy check

    const newLog: CallLog = {
      id: uuidv4(),
      date: new Date().toISOString(),
      durationSeconds,
      status: durationSeconds > 0 ? 'completed' : 'failed'
    };
    setCallHistory(prev => {
      const updated = [newLog, ...prev];
      localStorage.setItem('b3_call_history', JSON.stringify(updated));
      return updated;
    });
  };

  const archiveCurrentChat = () => {
    if (messages.length === 0 || isIncognito) return;
    
    const firstUserMsg = messages.find(m => m.role === Role.USER);
    const title = firstUserMsg ? firstUserMsg.text.substring(0, 40) + (firstUserMsg.text.length > 40 ? '...' : '') : 'New Conversation';
    const lastMsg = messages[messages.length - 1].text.substring(0, 60) + '...';

    const newSession: ChatSession = {
      id: uuidv4(),
      title: title,
      date: new Date().toISOString(),
      preview: lastMsg,
      messageCount: messages.length,
      messages: messages 
    };

    setChatHistory(prev => {
      const updated = [newSession, ...prev];
      localStorage.setItem('b3_chat_history', JSON.stringify(updated));
      return updated;
    });

    setMessages([]);
  };

  const handleLoadChat = (sessionId: string) => {
    const session = chatHistory.find(s => s.id === sessionId);
    if (session && session.messages) {
      setMessages(session.messages);
      setShowHistory(false);
      setIsSidebarOpen(false);
    }
  };

  const handleClearHistory = () => {
    setChatHistory([]);
    setCallHistory([]);
    localStorage.removeItem('b3_chat_history');
    localStorage.removeItem('b3_call_history');
  };

  const loadVoices = useCallback(() => {
    const voices = window.speechSynthesis.getVoices();
    setAvailableVoices(voices);

    if (voices.length > 0) {
      if (selectedVoiceURI) {
        const selected = voices.find(v => v.voiceURI === selectedVoiceURI);
        if (selected) setVoice(selected);
      } else {
        const maleVoice = 
          voices.find(v => v.name.includes('Google US English Male')) || 
          voices.find(v => v.name.includes('Microsoft David')) ||
          voices.find(v => v.name.includes('Daniel')) || 
          voices.find(v => v.name.toLowerCase().includes('male')) ||
          voices[0];
        
        if (maleVoice) {
          setVoice(maleVoice);
          setSelectedVoiceURI(maleVoice.voiceURI);
        }
      }
    }
  }, [selectedVoiceURI]);

  useEffect(() => {
    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, [loadVoices]);

  const handleVoiceChange = (uri: string) => {
    setSelectedVoiceURI(uri);
    const selected = availableVoices.find(v => v.voiceURI === uri);
    if (selected) setVoice(selected);
  };

  const speak = useCallback((text: string) => {
    if (!voice) return;
    window.speechSynthesis.cancel();
    const cleanText = text
      .replace(/[*#_`\[\]]/g, '')
      .replace(/https?:\/\/\S+/g, 'link')
      .replace(/\(http[^)]+\)/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.voice = voice;
    utterance.pitch = 0.9; 
    utterance.rate = 1.0;
    utterance.volume = 1.0;
    window.speechSynthesis.speak(utterance);
  }, [voice]);

  const lastMessageRef = useRef<string | null>(null);
  useEffect(() => {
    const lastMsg = messages[messages.length - 1];
    if (isVoiceEnabled && isAutoReadEnabled && lastMsg && lastMsg.role === Role.MODEL && lastMsg.id !== lastMessageRef.current && !isLoading && !lastMsg.isMediaGenerating) {
      lastMessageRef.current = lastMsg.id;
      speak(lastMsg.text);
    }
  }, [messages, isLoading, speak, isVoiceEnabled, isAutoReadEnabled]);

  // --- Gemini Live Implementation ---
  const startLiveCall = async () => {
    if (messages.length > 0) archiveCurrentChat();

    setIsLiveCallActive(true);
    setIsLiveConnected(false);
    setIsLiveMicOn(true);
    isLiveMicOnRef.current = true;
    setLiveStartTime(Date.now());
    setIsSidebarOpen(false);
    
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        console.error("API Key Missing");
        endLiveCall();
        return;
    }

    const ai = new GoogleGenAI({ apiKey });
    
    // Initialize AudioContexts early to capture user gesture
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    
    // Re-create contexts if closed or create new ones
    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
        audioContextRef.current = new AudioContextClass({ sampleRate: 16000 });
    }
    if (!outputContextRef.current || outputContextRef.current.state === 'closed') {
        outputContextRef.current = new AudioContextClass({ sampleRate: 24000 });
    }
    
    // Resume immediately (critical for browser autoplay policies)
    try {
        if (audioContextRef.current?.state === 'suspended') {
            await audioContextRef.current.resume();
        }
        if (outputContextRef.current?.state === 'suspended') {
            await outputContextRef.current.resume();
        }
    } catch (e) {
        console.error("Audio Context Resume Error:", e);
    }

    nextStartTimeRef.current = 0;

    try {
      // Request mic permission and stream
      const stream = await navigator.mediaDevices.getUserMedia({ 
          audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true
          } 
      });
      
      let voiceName = 'Fenrir'; // Default Male
      let systemPrompt = '';
      
      const userName = userProfile?.name || 'Operator';
      const trainingLore = "You are BububAI, a next-generation intelligent assistant embedded with advanced autonomous decision-making and privacy protocols.";

      // Improved Language Instruction - Making it very explicit
      const languageInstruction = `
      IMPORTANT CONFIGURATION:
      The user's preferred language is: ${liveLanguage}.
      You MUST converse fluently in ${liveLanguage} unless the user explicitly switches languages.
      Even if the user says "Hello" in English, respond in ${liveLanguage} if appropriate or transition quickly to ${liveLanguage}.
      `;

      if (livePersona === 'sindhu') {
        voiceName = 'Aoede';
        systemPrompt = `${trainingLore} You are SINDHU. A beautiful, charming, and sweet female AI assistant. Speak naturally, warmly, and with a bit of liveliness. Address the user as "${userName}". ${languageInstruction}`;
      } else if (livePersona === 'custom') {
         voiceName = 'Kore';
         systemPrompt = `${trainingLore} YOU ARE ACTING AS: ${customPersona.name}. DESCRIPTION: ${customPersona.description}. Speak in character. User is ${userName}. ${languageInstruction}`;
      } else {
        systemPrompt = `${trainingLore} You are BububAI (B³), also known as Ranjan. A bold, intelligent, and clear male AI assistant. Address the user as "${userName}". ${languageInstruction}`;
      }

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            console.log("Live Session Connected");
            setIsLiveConnected(true);
            
            if (audioContextRef.current) {
                // Setup Input Stream
                const source = audioContextRef.current.createMediaStreamSource(stream);
                inputSourceRef.current = source;
                
                // Use ScriptProcessor for raw PCM access (Worklet is better but this is simpler for single file)
                const processor = audioContextRef.current.createScriptProcessor(4096, 1, 1);
                processorRef.current = processor;

                processor.onaudioprocess = (e) => {
                    // CRITICAL: Use ref to check mic state dynamically to avoid stale closures
                    if (!isLiveMicOnRef.current) return; 

                    const inputData = e.inputBuffer.getChannelData(0);
                    
                    // Calculate volume for visualizer
                    let sum = 0;
                    for (let i = 0; i < inputData.length; i++) {
                        sum += Math.abs(inputData[i]);
                    }
                    const vol = (sum / inputData.length) * 5000;
                    setLiveVolume(vol > 100 ? 100 : vol);

                    // Convert Float32 to Int16 PCM
                    const pcmData = new Int16Array(inputData.length);
                    for (let i = 0; i < inputData.length; i++) {
                        const s = Math.max(-1, Math.min(1, inputData[i]));
                        pcmData[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
                    }
                    
                    // Encode to Base64
                    const uint8 = new Uint8Array(pcmData.buffer);
                    const base64 = arrayBufferToBase64(uint8.buffer);
                    
                    // Send to Gemini
                    sessionPromise.then((session) => {
                        session.sendRealtimeInput({ media: { mimeType: 'audio/pcm;rate=16000', data: base64 } });
                    });
                };
                
                source.connect(processor);
                processor.connect(audioContextRef.current.destination);
            }
          },
          onmessage: async (msg: LiveServerMessage) => {
            // Handle Audio Output
            const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData && outputContextRef.current) {
                const binaryString = atob(audioData);
                const bytes = new Uint8Array(binaryString.length);
                for (let i = 0; i < binaryString.length; i++) {
                    bytes[i] = binaryString.charCodeAt(i);
                }
                const audioBuffer = await decodeAudioData(bytes, outputContextRef.current, 24000, 1);
                const source = outputContextRef.current.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outputContextRef.current.destination);
                
                const currentTime = outputContextRef.current.currentTime;
                if (nextStartTimeRef.current < currentTime) {
                    nextStartTimeRef.current = currentTime;
                }
                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += audioBuffer.duration;
                
                // Simulate talking volume for output
                setLiveVolume(Math.random() * 50 + 20); 
            }
            
            if (msg.serverContent?.turnComplete) {
               setLiveVolume(0);
            }
          },
          onclose: () => {
              console.log("Session Closed");
              setIsLiveConnected(false);
          },
          onerror: (err) => {
              console.error("Live Session Error", err);
              // Do not immediately close on minor errors, but log them
              if (err instanceof ErrorEvent || (err as any).message?.includes("close")) {
                  endLiveCall();
              }
          }
        },
        config: {
           responseModalities: [Modality.AUDIO],
           speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName } }
           },
           systemInstruction: systemPrompt
        }
      });
      liveSessionRef.current = sessionPromise;
    } catch (e) {
      console.error("Failed to start live session", e);
      alert("Could not connect to microphone or server. Please check permissions.");
      endLiveCall();
    }
  };

  const endLiveCall = () => {
    setIsLiveCallActive(false);
    setIsLiveConnected(false);
    setLiveVolume(0);
    const duration = Math.floor((Date.now() - liveStartTime) / 1000);
    if (duration > 0 && isLiveConnected) saveCallToHistory(duration);
    
    // Cleanup Audio Nodes
    if (inputSourceRef.current) {
        inputSourceRef.current.disconnect();
        inputSourceRef.current = null;
    }
    if (processorRef.current) {
        processorRef.current.disconnect();
        processorRef.current = null;
    }
    if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
    }
    if (outputContextRef.current) {
        outputContextRef.current.close();
        outputContextRef.current = null;
    }
    
    // Cleanup Session
    if (liveSessionRef.current) {
        liveSessionRef.current.then((session: any) => {
            try {
                session.close();
            } catch(e) {
                console.log("Error closing session", e);
            }
        });
        liveSessionRef.current = null;
    }
  };

  const toggleLiveMic = () => setIsLiveMicOn(!isLiveMicOn);

  const handleSendMessage = async (text: string, images: string[], videos: string[]) => {
    window.speechSynthesis.cancel();
    resetInactivityTimer(); // User is active

    const userMessage: Message = {
      id: uuidv4(),
      role: Role.USER,
      text: text,
      images: images,
      videos: videos,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // PASS moodAnalysis STATE to service
      const response = await sendMessageToGemini(
        text,
        images,
        videos,
        messages,
        focusMode,
        livePersona === 'custom' ? customPersona : undefined,
        moodAnalysis // Pass the detected mood
      );

      const botMessageId = uuidv4();
      let botMessage: Message = {
        id: botMessageId,
        role: Role.MODEL,
        text: response.text,
        timestamp: new Date(),
        sources: response.sources,
      };

      setMessages((prev) => [...prev, botMessage]);

      if (response.toolCall) {
        const { name, args } = response.toolCall;
        setMessages(prev => prev.map(m => m.id === botMessageId ? { ...m, isMediaGenerating: true } : m));

        if (name === 'generate_image') {
          if (usageStats.imageCount >= LIMITS.IMAGE) {
             setMessages(prev => prev.map(m => m.id === botMessageId ? { ...m, isMediaGenerating: false, text: m.text + "\n\n(System: Daily Image Limit Reached)" } : m));
          } else {
            try {
              const base64Img = await generateImage(args.prompt);
              updateUsage('image');
              setMessages(prev => prev.map(m => m.id === botMessageId ? { ...m, isMediaGenerating: false, generatedImage: base64Img } : m));
            } catch (e) {
              setMessages(prev => prev.map(m => m.id === botMessageId ? { ...m, isMediaGenerating: false, text: m.text + "\n\n(System: Failed to generate image)" } : m));
            }
          }
        } else if (name === 'generate_video') {
           const hasKey = (window as any).aistudio && await (window as any).aistudio.hasSelectedApiKey();
           if (!hasKey && (window as any).aistudio) await (window as any).aistudio.openSelectKey();

           if (usageStats.videoCount >= LIMITS.VIDEO) {
              setMessages(prev => prev.map(m => m.id === botMessageId ? { ...m, isMediaGenerating: false, text: m.text + "\n\n(System: Daily Video Limit Reached)" } : m));
           } else {
              try {
                const videoUri = await generateVideo(args.prompt);
                updateUsage('video');
                setMessages(prev => prev.map(m => m.id === botMessageId ? { ...m, isMediaGenerating: false, generatedVideo: videoUri } : m));
              } catch (e) {
                setMessages(prev => prev.map(m => m.id === botMessageId ? { ...m, isMediaGenerating: false, text: m.text + "\n\n(System: Failed to generate video)" } : m));
              }
           }
        }
      }
    } catch (error) {
      const errorMessage: Message = {
        id: uuidv4(),
        role: Role.MODEL,
        text: "Secure Channel Interrupted. Please retry.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMoodDetected = (analysis: MoodAnalysis) => {
    setMoodAnalysis(analysis);
    // Optionally create a system message or notification
  };

  if (!userProfile) {
     return <AuthPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex h-screen bg-[#020405] text-slate-200 overflow-hidden selection:bg-cyan-900 selection:text-white" style={moodAnalysis ? { '--mood-color': moodAnalysis.colorHex } as React.CSSProperties : {}}>
      
      <LiveCallOverlay 
        isActive={isLiveCallActive} 
        isConnected={isLiveConnected}
        onEndCall={endLiveCall} 
        isMicOn={isLiveMicOn}
        toggleMic={toggleLiveMic}
        volumeLevel={liveVolume}
        persona={livePersona === 'custom' ? 'ranjan' : livePersona} 
        language={liveLanguage}
      />

      <HistoryModal 
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        chatHistory={chatHistory}
        callHistory={callHistory}
        onClearHistory={handleClearHistory}
        onLoadChat={handleLoadChat}
      />

      <ShortsFeed 
        isOpen={isShortsFeedOpen}
        onClose={() => setIsShortsFeedOpen(false)}
      />

      <NewsFeed 
        isOpen={isNewsFeedOpen}
        onClose={() => setIsNewsFeedOpen(false)}
      />

      <AboutModal 
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />

      <MoodWidget
        isOpen={isMoodWidgetOpen}
        onClose={() => setIsMoodWidgetOpen(false)}
        onMoodDetected={handleMoodDetected}
        currentAnalysis={moodAnalysis}
      />

      <BrainstormBoard 
        isOpen={isBrainstormOpen}
        onClose={() => setIsBrainstormOpen(false)}
      />

      {userProfile && (
        <ProfileModal 
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          userProfile={userProfile}
          onSave={handleUpdateProfile}
        />
      )}

      <Sidebar 
        focusMode={focusMode} 
        setFocusMode={setFocusMode}
        isOpen={isSidebarOpen}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        isVoiceEnabled={isVoiceEnabled}
        toggleVoice={() => {
          const newState = !isVoiceEnabled;
          setIsVoiceEnabled(newState);
          if (!newState) window.speechSynthesis.cancel();
        }}
        isAutoReadEnabled={isAutoReadEnabled}
        toggleAutoRead={() => setIsAutoReadEnabled(!isAutoReadEnabled)}
        availableVoices={availableVoices}
        selectedVoiceURI={selectedVoiceURI}
        onVoiceChange={handleVoiceChange}
        startLiveCall={startLiveCall}
        onHistoryClick={() => setShowHistory(true)}
        onShortsClick={() => {
            setIsShortsFeedOpen(true);
            setIsSidebarOpen(false);
        }}
        onNewsClick={() => {
            setIsNewsFeedOpen(true);
            setIsSidebarOpen(false);
        }}
        onAboutClick={() => {
            setIsAboutOpen(true);
            setIsSidebarOpen(false);
        }}
        onBrainstormClick={() => {
            setIsBrainstormOpen(true);
            setIsSidebarOpen(false);
        }}
        livePersona={livePersona}
        setLivePersona={setLivePersona}
        liveLanguage={liveLanguage}
        setLiveLanguage={setLiveLanguage}
        isIncognito={isIncognito}
        toggleIncognito={() => setIsIncognito(!isIncognito)}
        customPersona={customPersona}
        setCustomPersona={setCustomPersona}
        userProfile={userProfile}
        onLogout={handleLogout}
        onEditProfile={() => setIsProfileModalOpen(true)}
        isMoodCoreEnabled={isMoodCoreEnabled}
        toggleMoodCore={() => setIsMoodCoreEnabled(!isMoodCoreEnabled)}
      />

      <main className="flex-1 flex flex-col relative w-full">
        {/* Mood Indicator */}
        {moodAnalysis && (
            <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-transparent via-current to-transparent opacity-50 z-20" style={{ color: moodAnalysis.colorHex }}></div>
        )}
        
        <div className="md:hidden flex items-center p-4 border-b border-white/5 bg-[#020405]/80 backdrop-blur-md relative z-10">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 text-slate-400 hover:text-cyan-400"
          >
            <Menu size={24} />
          </button>
          <span className="ml-3 font-semibold text-white tracking-tight">BubuBai (B³)</span>
          
          {moodAnalysis ? (
             <span className="ml-auto text-xs px-2 py-1 rounded-full border bg-black/30 flex items-center gap-1" style={{ borderColor: moodAnalysis.colorHex, color: moodAnalysis.colorHex }}>
                {moodAnalysis.emoji} {moodAnalysis.mood}
             </span>
          ) : (
            <span className="ml-auto text-xs text-cyan-400 bg-cyan-950/30 px-2 py-1 rounded-full border border-cyan-800/30">
                {focusMode}
            </span>
          )}
        </div>

        <div className="flex-1 relative overflow-hidden flex flex-col">
          
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
             <div className="absolute top-[-15%] right-[-10%] w-[600px] h-[600px] bg-cyan-900/10 rounded-full blur-[120px] opacity-60 transition-colors duration-1000" style={moodAnalysis ? { backgroundColor: `${moodAnalysis.colorHex}20` } : {}}></div>
             <div className="absolute bottom-[-15%] left-[-10%] w-[600px] h-[600px] bg-teal-900/10 rounded-full blur-[120px] opacity-50 transition-colors duration-1000" style={moodAnalysis ? { backgroundColor: `${moodAnalysis.colorHex}15` } : {}}></div>
          </div>

          <MessageList 
            messages={messages} 
            isLoading={isLoading} 
            onSpeak={speak}
            onSuggestionClick={(text) => handleSendMessage(text, [], [])}
          />
          
          <InputArea 
            onSendMessage={handleSendMessage} 
            isLoading={isLoading} 
            onStartLiveCall={startLiveCall}
            onOpenMoodWidget={isMoodCoreEnabled ? () => setIsMoodWidgetOpen(true) : undefined}
          />
          
          {messages.length > 0 && !isIncognito && (
            <button
              onClick={archiveCurrentChat}
              className="absolute top-4 right-4 z-10 p-2 bg-[#0f1820] hover:bg-cyan-900/30 text-slate-400 hover:text-cyan-400 rounded-lg border border-white/5 hover:border-cyan-800/30 transition-all text-xs font-medium flex items-center gap-2 shadow-lg"
              title="Start New Chat & Archive"
            >
              <span className="hidden md:inline">New Chat</span>
              <div className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px]">+</div>
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
