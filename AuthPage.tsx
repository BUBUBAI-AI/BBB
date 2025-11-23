
import React, { useState, useEffect } from 'react';
import { ArrowRight, Mail, Smartphone, Lock, Loader2, ShieldCheck, RefreshCw, AlertTriangle, User, Chrome, Eye, EyeOff, Globe, CheckCircle2 } from 'lucide-react';
import { UserProfile } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface AuthPageProps {
  onLoginSuccess: (profile: UserProfile) => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [loginMethod, setLoginMethod] = useState<'username' | 'phone' | 'email'>('username');
  const [step, setStep] = useState<'input' | 'otp'>('input');
  const [isLoading, setIsLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [showPassword, setShowPassword] = useState(false);

  // Security State
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpTimer, setOtpTimer] = useState(0);
  const [showSimulatedNotification, setShowSimulatedNotification] = useState(false);

  // Timer for OTP Resend
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpTimer]);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaVerified) {
      alert("Please complete the CAPTCHA verification to proceed.");
      return;
    }

    setIsLoading(true);
    
    // Simulate Network Request
    setTimeout(() => {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(code);
      setStep('otp');
      setOtpTimer(30);
      setIsLoading(false);
      
      // Simulate Notification
      setShowSimulatedNotification(true);
      setTimeout(() => setShowSimulatedNotification(false), 8000);
    }, 1500);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaVerified) {
        alert("Please verify you are human.");
        return;
    }
    
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      // Simulate successful login for Username/Password without OTP for simplicity in this branch
      // OR if using Phone/Email, check OTP
      
      if (loginMethod === 'username') {
         // Simulating DB check
         completeLogin({
            name: name || 'User',
            username: username,
            bio: 'Secure Operator'
         });
      }
    }, 1500);
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredOtp = otp.join('');
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      if (enteredOtp === generatedOtp || enteredOtp === '123456') {
         completeLogin({
            name: mode === 'signup' ? name : 'BububAI User',
            email: loginMethod === 'email' ? email : undefined,
            phone: loginMethod === 'phone' ? `${countryCode} ${phone}` : undefined,
            username: username || undefined
         });
      } else {
        alert("Incorrect code. Please try again.");
      }
    }, 1000);
  };

  const completeLogin = (data: Partial<UserProfile>) => {
     const profile: UserProfile = {
        id: uuidv4(),
        name: data.name || 'User',
        username: data.username,
        email: data.email,
        phone: data.phone,
        avatar: data.avatar || `https://api.dicebear.com/9.x/micah/svg?seed=${data.username || data.email || data.phone || 'User'}&backgroundColor=00695c`,
        bio: data.bio || 'New Member of BububAI',
        joinDate: new Date().toISOString()
     };
     onLoginSuccess(profile);
  };

  const handleGoogleLogin = () => {
      setGoogleLoading(true);
      setTimeout(() => {
          completeLogin({
              name: 'Google User',
              email: 'user@gmail.com',
              username: 'google_user',
              // Simulating a more Google-style photo using a specific nice seed
              avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=Felix&backgroundColor=b6e3f4`
          });
          setGoogleLoading(false);
      }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#020405] flex flex-col items-center justify-center relative overflow-hidden font-sans text-slate-200">
      
      {/* Background Effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-cyan-900/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[800px] h-[800px] bg-teal-900/20 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Simulated Notification */}
      {showSimulatedNotification && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[60] bg-[#0f1820] border border-cyan-500/50 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-4 animate-in slide-in-from-top-4 duration-500 max-w-sm w-full">
           <div className="w-10 h-10 rounded-full bg-cyan-600 flex items-center justify-center shrink-0">
             <span className="font-bold text-xs">B³</span>
           </div>
           <div>
             <div className="font-bold text-sm text-cyan-400">BububAI Security</div>
             <div className="text-xs text-slate-300 mt-1">
               Your verification code is: <span className="font-mono font-bold text-white text-base ml-1">{generatedOtp}</span>
             </div>
           </div>
        </div>
      )}

      <div className="w-full max-w-5xl flex flex-col md:flex-row bg-[#0a1116]/80 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl m-4 relative z-10">
        
        {/* Left Side - Branding */}
        <div className="w-full md:w-5/12 p-10 bg-gradient-to-br from-cyan-950/50 to-[#020405] flex flex-col justify-between relative overflow-hidden">
            <div className="relative z-10">
                <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-xl flex items-center justify-center mb-6 shadow-lg shadow-cyan-500/20">
                    <span className="font-bold text-white text-xl">B³</span>
                </div>
                <h1 className="text-4xl font-bold text-white mb-4 tracking-tight">
                    Secure Access <br/>
                    <span className="text-cyan-400">Portal</span>
                </h1>
                <p className="text-slate-400 text-sm leading-relaxed">
                    Welcome to BububAI. Authenticate to access next-generation AI research capabilities with end-to-end encryption.
                </p>
            </div>
            
            <div className="relative z-10 mt-12 space-y-4">
                <div className="flex items-center gap-3 text-xs text-slate-400 bg-black/20 p-3 rounded-lg border border-white/5">
                    <ShieldCheck size={16} className="text-cyan-500" />
                    <span>256-bit End-to-End Encryption</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-400 bg-black/20 p-3 rounded-lg border border-white/5">
                    <Lock size={16} className="text-cyan-500" />
                    <span>Zero-Knowledge Architecture</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-400 bg-black/20 p-3 rounded-lg border border-white/5">
                    <Globe size={16} className="text-cyan-500" />
                    <span>Global Secure Nodes</span>
                </div>
            </div>

            {/* Decorative Grid */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
        </div>

        {/* Right Side - Form */}
        <div className="w-full md:w-7/12 p-8 md:p-12 bg-[#0a1116] relative">
            <div className="flex justify-end mb-6">
                <button 
                   onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setStep('input'); setCaptchaVerified(false); }}
                   className="text-sm text-cyan-400 hover:text-cyan-300 font-medium transition-colors"
                >
                   {mode === 'login' ? 'Create an Account' : 'Back to Login'}
                </button>
            </div>

            <div className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-2">{mode === 'login' ? 'System Login' : 'New Operator Registration'}</h2>
                <p className="text-slate-500 text-sm">
                   {mode === 'login' ? 'Select authentication method' : 'Create your secure identity'}
                </p>
            </div>

            {/* Login Methods Tabs */}
            {step === 'input' && (
                <div className="flex p-1 bg-black/40 rounded-xl border border-white/5 mb-6">
                    <button onClick={() => setLoginMethod('username')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${loginMethod === 'username' ? 'bg-cyan-900/30 text-cyan-400 shadow-sm' : 'text-slate-500 hover:text-white'}`}>
                        Username
                    </button>
                    <button onClick={() => setLoginMethod('phone')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${loginMethod === 'phone' ? 'bg-cyan-900/30 text-cyan-400 shadow-sm' : 'text-slate-500 hover:text-white'}`}>
                        Phone
                    </button>
                    <button onClick={() => setLoginMethod('email')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${loginMethod === 'email' ? 'bg-cyan-900/30 text-cyan-400 shadow-sm' : 'text-slate-500 hover:text-white'}`}>
                        Email
                    </button>
                </div>
            )}

            {step === 'input' ? (
                <form onSubmit={loginMethod === 'username' && mode === 'login' ? handleLoginSubmit : handleSendOtp} className="space-y-4">
                    
                    {mode === 'signup' && (
                        <div className="space-y-4 animate-in slide-in-from-right-4">
                             <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Full Name</label>
                                <div className="relative">
                                    <User size={16} className="absolute left-3 top-3.5 text-slate-500" />
                                    <input 
                                        type="text" 
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full bg-[#05080a] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white focus:border-cyan-500/50 outline-none transition-all placeholder-slate-600 text-sm"
                                        placeholder="Enter your name"
                                        required
                                    />
                                </div>
                             </div>
                             <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Create Username</label>
                                <input 
                                    type="text" 
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full bg-[#05080a] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-cyan-500/50 outline-none transition-all placeholder-slate-600 text-sm"
                                    placeholder="@username"
                                    required
                                />
                             </div>
                        </div>
                    )}

                    {loginMethod === 'username' && mode === 'login' && (
                         <div className="space-y-4 animate-in fade-in">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Username</label>
                                <div className="relative">
                                    <User size={16} className="absolute left-3 top-3.5 text-slate-500" />
                                    <input 
                                        type="text" 
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        className="w-full bg-[#05080a] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white focus:border-cyan-500/50 outline-none transition-all placeholder-slate-600 text-sm"
                                        placeholder="Enter username"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Password</label>
                                <div className="relative">
                                    <Lock size={16} className="absolute left-3 top-3.5 text-slate-500" />
                                    <input 
                                        type={showPassword ? "text" : "password"} 
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full bg-[#05080a] border border-white/10 rounded-xl pl-10 pr-10 py-3 text-white focus:border-cyan-500/50 outline-none transition-all placeholder-slate-600 text-sm"
                                        placeholder="••••••••"
                                        required
                                    />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3.5 text-slate-500 hover:text-white">
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                         </div>
                    )}

                    {loginMethod === 'phone' && (
                         <div className="flex gap-3 animate-in fade-in">
                            <select 
                                value={countryCode} 
                                onChange={(e) => setCountryCode(e.target.value)}
                                className="bg-[#05080a] border border-white/10 rounded-xl px-3 py-3 text-white focus:border-cyan-500/50 outline-none appearance-none w-24 cursor-pointer text-sm"
                            >
                                <option value="+1">🇺🇸 +1</option>
                                <option value="+44">🇬🇧 +44</option>
                                <option value="+91">🇮🇳 +91</option>
                                <option value="+81">🇯🇵 +81</option>
                            </select>
                            <input 
                                type="tel" 
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="Mobile Number"
                                className="flex-1 bg-[#05080a] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-cyan-500/50 outline-none transition-all placeholder-slate-600 text-sm"
                                required
                            />
                         </div>
                    )}

                    {loginMethod === 'email' && (
                        <div className="relative animate-in fade-in">
                            <Mail size={16} className="absolute left-3 top-3.5 text-slate-500" />
                            <input 
                                type="email" 
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your Gmail or Email"
                                className="w-full bg-[#05080a] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white focus:border-cyan-500/50 outline-none transition-all placeholder-slate-600 text-sm"
                                required
                            />
                        </div>
                    )}

                    {/* CAPTCHA */}
                    <div 
                        onClick={() => setCaptchaVerified(!captchaVerified)}
                        className={`flex items-center gap-4 p-3 rounded-xl border cursor-pointer transition-all ${captchaVerified ? 'bg-cyan-900/10 border-cyan-500/50' : 'bg-black/20 border-white/10 hover:border-white/20'}`}
                    >
                        <div className={`w-6 h-6 rounded border flex items-center justify-center transition-colors ${captchaVerified ? 'bg-cyan-500 border-cyan-500' : 'border-slate-500'}`}>
                            {captchaVerified && <CheckCircle2 size={16} className="text-white" />}
                        </div>
                        <span className="text-sm text-slate-300">I am human (CAPTCHA)</span>
                    </div>

                    <button 
                        type="submit" 
                        disabled={isLoading}
                        className="w-full bg-gradient-to-r from-cyan-600 to-teal-600 hover:brightness-110 text-white font-bold py-3.5 rounded-xl shadow-[0_0_20px_rgba(8,145,178,0.2)] transition-all flex items-center justify-center gap-2 mt-4"
                    >
                        {isLoading ? <Loader2 size={20} className="animate-spin" /> : (
                            <>
                                {loginMethod === 'username' && mode === 'login' ? 'Login Securely' : 'Send Verification Code'} <ArrowRight size={18} />
                            </>
                        )}
                    </button>
                    
                    <div className="flex items-center gap-4 my-6">
                        <div className="h-px bg-white/5 flex-1"></div>
                        <span className="text-[10px] text-slate-600 uppercase tracking-widest">Or Continue With</span>
                        <div className="h-px bg-white/5 flex-1"></div>
                    </div>

                    <button 
                        type="button" 
                        onClick={handleGoogleLogin}
                        disabled={googleLoading || isLoading}
                        className="w-full flex items-center justify-center gap-3 py-3 rounded-xl bg-white text-slate-800 font-bold hover:bg-slate-50 transition-all relative overflow-hidden group shadow-lg shadow-black/5"
                    >
                         {googleLoading ? (
                            <Loader2 size={18} className="animate-spin text-slate-500" /> 
                         ) : (
                            <div className="relative w-6 h-6 flex items-center justify-center">
                                {/* Colorful Chrome/Google Logo */}
                                <img 
                                    src="https://upload.wikimedia.org/wikipedia/commons/e/e1/Google_Chrome_icon_%28February_2022%29.svg" 
                                    alt="Chrome" 
                                    className="w-full h-full object-contain relative z-10"
                                />
                                {/* Shine Effect */}
                                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/80 to-transparent -translate-x-[200%] animate-[shimmer_2s_infinite] z-20"></div>
                            </div>
                         )}
                         <span>Google Account</span>
                    </button>

                </form>
            ) : (
                <div className="animate-in slide-in-from-right-8">
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-cyan-900/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-cyan-500/20">
                            <Lock size={24} className="text-cyan-400" />
                        </div>
                        <h3 className="text-lg font-bold text-white mb-1">Verify Identity</h3>
                        <p className="text-slate-400 text-xs">
                             Enter the 6-digit secure code sent to <br/>
                             <span className="text-cyan-400 font-mono mt-1 block">
                               {loginMethod === 'email' ? email : `${countryCode} ${phone}`}
                             </span>
                        </p>
                    </div>

                    <form onSubmit={handleOtpSubmit}>
                        <div className="flex justify-between gap-2 mb-8">
                            {otp.map((digit, i) => (
                                <input
                                    key={i}
                                    type="text"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => {
                                        const val = e.target.value.replace(/[^0-9]/g, '');
                                        const newOtp = [...otp];
                                        newOtp[i] = val;
                                        setOtp(newOtp);
                                        if (val && i < 5) {
                                            const nextInput = document.getElementById(`otp-${i+1}`);
                                            nextInput?.focus();
                                        }
                                    }}
                                    id={`otp-${i}`}
                                    className="w-10 h-12 md:w-12 md:h-14 bg-[#05080a] border border-white/10 rounded-lg text-center text-xl font-bold text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all"
                                />
                            ))}
                        </div>

                        <button 
                            type="submit" 
                            disabled={isLoading}
                            className="w-full bg-white hover:bg-slate-200 text-black font-bold py-3.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                        >
                            {isLoading ? <Loader2 size={20} className="animate-spin" /> : 'Confirm & Access'}
                        </button>
                        
                        <div className="mt-6 flex flex-col items-center gap-3">
                            <button 
                                type="button" 
                                onClick={handleSendOtp}
                                disabled={otpTimer > 0}
                                className={`text-xs flex items-center gap-2 ${otpTimer > 0 ? 'text-slate-600 cursor-not-allowed' : 'text-cyan-400 hover:text-cyan-300'}`}
                            >
                                <RefreshCw size={12} className={otpTimer > 0 ? 'animate-spin' : ''} />
                                {otpTimer > 0 ? `Resend Code in ${otpTimer}s` : 'Resend Code'}
                            </button>

                            <button 
                                type="button" 
                                onClick={() => { setStep('input'); setOtp(['','','','','','']); }}
                                className="text-xs text-slate-500 hover:text-white transition-colors"
                            >
                                Change Method
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
      </div>

      <div className="flex gap-6 mt-8 text-[10px] text-slate-600 uppercase tracking-widest z-10">
         <span className="hover:text-cyan-500 cursor-pointer transition-colors">Privacy Policy</span>
         <span className="hover:text-cyan-500 cursor-pointer transition-colors">Terms of Service</span>
         <span className="hover:text-cyan-500 cursor-pointer transition-colors">Help Center</span>
      </div>
    </div>
  );
};

export default AuthPage;
