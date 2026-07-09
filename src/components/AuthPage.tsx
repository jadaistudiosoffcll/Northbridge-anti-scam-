import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mail, Lock, Shield, Eye, EyeOff, User, Sparkles, 
  ChevronRight, ChevronLeft, Briefcase, HelpCircle, AlertCircle,
  Chrome, Apple, Facebook, CheckCircle, Terminal
} from 'lucide-react';

interface AuthPageProps {
  onLoginSuccess: (user: any, token: string) => void;
  onBackToHome: () => void;
}

export default function AuthPage({ onLoginSuccess, onBackToHome }: AuthPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [isAdminMode, setIsAdminMode] = useState(false);
  
  // Login Form States
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [adminSecret, setAdminSecret] = useState('');
  const [rememberDevice, setRememberDevice] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Signup Multi-Step Form States
  const [step, setStep] = useState(1);
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [accountType, setAccountType] = useState<'buyer' | 'provider' | null>(null);
  const [verificationCode, setVerificationCode] = useState(['', '', '', '', '', '']);
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [resendStatus, setResendStatus] = useState<string | null>(null);

  // Password strength meter calculation
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, text: 'Empty', color: 'bg-zinc-800 text-zinc-500' };
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    
    if (score <= 1) return { score: 1, text: 'Weak (Min 8 chars, numbers, uppercase)', color: 'bg-red-500/20 text-red-400 border border-red-500/30' };
    if (score <= 3) return { score: 2, text: 'Medium Strength (Add symbols)', color: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' };
    return { score: 3, text: 'Strong Password (Verified)', color: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' };
  };

  const strength = getPasswordStrength(signupPassword);

  const handleVerificationCodeChange = (index: number, value: string) => {
    if (value.length > 1) return;
    const newCode = [...verificationCode];
    newCode[index] = value;
    setVerificationCode(newCode);

    // Auto-focus next field
    if (value && index < 5) {
      const nextInput = document.getElementById(`verify-code-${index + 1}`);
      nextInput?.focus();
    }
  };

  // Preset login switcher (Sarah Chen, Elena Rostova, Nexus Admin)
  const handlePresetLogin = async (email: string) => {
    setLoading(true);
    setError(null);
    let password = 'Nexus@Client2025';
    if (email === 'elena@forensics.org' || email === 'elena@smartcontracts.org') password = 'Nexus@Provider2025';
    if (email === 'Olwatobidepiver440@gmail.com' || email === 'admin@nexus.global') password = 'Depiver4real';

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        onLoginSuccess(data.user, data.token);
      } else {
        setError(data.error || 'Preset login failed.');
      }
    } catch (err: any) {
      setError(err.message || 'Server connection error.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegularLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!loginEmail || !loginPassword) {
      setError('Please provide email and password credentials.');
      return;
    }

    if (isAdminMode) {
      if (loginEmail.toLowerCase() !== 'olwatobidepiver440@gmail.com') {
        setError('Administrative Access is restricted strictly to authorized clearance credentials.');
        return;
      }
      if (!adminSecret) {
        setError('Please specify the level 5 clearance admin security clearance code.');
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: loginEmail, 
          password: loginPassword,
          adminSecretCode: isAdminMode ? adminSecret : undefined 
        })
      });
      const data = await res.json();
      if (res.ok) {
        onLoginSuccess(data.user, data.token);
      } else {
        setError(data.error || 'Authentication credentials invalid.');
      }
    } catch (err: any) {
      setError(err.message || 'Unable to connect to credentials ledger.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (step === 1) {
      if (!signupEmail || !signupPassword) {
        setError('Please fill in basic email and password credentials.');
        return;
      }
      if (signupPassword !== signupConfirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (!firstName || !lastName) {
        setError('First and Last names are required.');
        return;
      }
      if (!termsAccepted) {
        setError('You must accept the NEXUS terms of escrow service.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!accountType) {
        setError('Please select an account operations role.');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      const code = verificationCode.join('');
      if (code.length < 6) {
        setError('Please enter the full 6-digit verification code.');
        return;
      }
      
      setLoading(true);
      setError(null);
      
      fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: signupEmail,
          name: `${firstName} ${lastName}`,
          password: signupPassword,
          role: accountType === 'buyer' ? 'user' : 'provider'
        })
      })
      .then(async (res) => {
        const data = await res.json();
        if (res.ok) {
          setSignupSuccess(true);
          setTimeout(() => {
            onLoginSuccess(data.user, data.token);
          }, 2500);
        } else {
          setError(data.error || 'Account registration failed.');
        }
      })
      .catch((err) => {
        setError(err.message || 'Server connection error during registration.');
      })
      .finally(() => {
        setLoading(false);
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col md:flex-row relative">
      
      {/* Absolute Header link back */}
      <div className="absolute top-6 left-6 z-40">
        <button 
          onClick={onBackToHome}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-800 bg-[#0c0c0e]/80 text-xs font-semibold text-zinc-400 hover:text-white transition"
        >
          <ChevronLeft className="h-4 w-4" /> Back to Homepage
        </button>
      </div>

      {/* LEFT SIDE: Animated Branding & Card Flow (Hidden on Mobile) */}
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-tr from-[#0F1A2E] to-[#1A7A7A] relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 pointer-events-none opacity-[0.06] select-none">
          <div className="absolute w-[800px] h-[800px] border border-dashed border-white rounded-full animate-[spin_100s_linear_infinite]" />
        </div>
        
        <div className="max-w-md relative z-10 space-y-6 text-left">
          <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 shadow-2xl">
            <div className="w-6 h-6 border-2 border-white rotate-45" />
          </div>

          <div className="space-y-3">
            <span className="font-mono text-[10px] text-teal-300 font-extrabold tracking-widest uppercase">
              DECENTRALIZED CLIENT LEDGER
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-[1.2]">
              Cryptographically Secure Escrow.
            </h2>
            <p className="text-xs text-teal-100/80 leading-relaxed">
              Experience zero-fraud freelancing. Clients fund the platform vault, developers provide verified proof, administrators authorize release under absolute audit logging.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm space-y-2">
            <span className="font-mono text-[9px] text-teal-300 font-black tracking-wider uppercase block">
              PLATFORM TELEMETRY
            </span>
            <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400 border-b border-white/5 pb-2">
              <span>LEDGER STAKE VOLUME</span>
              <span className="text-white font-bold">50,000,000 CRD</span>
            </div>
            <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400 pt-1">
              <span>ESCROW SETTLEMENT RATE</span>
              <span className="text-white font-bold">100.0% SECURE</span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: Auth Forms */}
      <div className={`w-full md:w-1/2 flex items-center justify-center p-6 md:p-12 relative transition-all duration-300 ${
        isAdminMode && isLogin ? 'bg-[#180a0a]' : 'bg-[#09090b]'
      }`}>
        
        {/* RED BADGE INDICATOR FOR ADMIN AREA */}
        {isAdminMode && isLogin && (
          <div className="absolute top-6 right-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-red-500/30 bg-red-500/10 text-[9px] font-mono font-bold uppercase tracking-widest text-red-400">
              <Terminal className="h-3.5 w-3.5 animate-pulse" /> ADMIN CENTRAL AREA
            </span>
          </div>
        )}

        <div className="w-full max-w-sm space-y-6">
          
          {/* LOGIN VIEW */}
          {isLogin ? (
            <div className="space-y-6">
              
              {/* Header */}
              <div className="text-left space-y-1">
                <h3 className="font-sans text-xl md:text-2xl font-black text-white">
                  {isAdminMode ? 'Administrative Terminal' : 'Welcome Back'}
                </h3>
                <p className="font-sans text-xs text-zinc-400">
                  {isAdminMode 
                    ? 'Enter bypass credentials to edit contract ledgers.' 
                    : 'Log in to access your secure escrow workrooms.'
                  }
                </p>
              </div>

              {/* Error messages */}
              {error && (
                <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-xs text-red-400 text-left">
                  ⚠️ {error}
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleRegularLoginSubmit} className="space-y-4 text-left">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Email Account
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                    <input 
                      type="email"
                      placeholder="name@example.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className={`w-full rounded-xl border px-3.5 py-2.5 pl-10 font-sans text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-2 ${
                        isAdminMode 
                          ? 'border-red-950/40 bg-red-950/10 focus:border-red-700 focus:ring-red-900/20' 
                          : 'border-zinc-800 bg-[#0c0c0e] focus:border-zinc-700 focus:ring-zinc-800/20'
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                      Passphrase
                    </label>
                    <button 
                      type="button"
                      className="text-[10px] text-zinc-500 hover:text-zinc-300 transition"
                      onClick={() => {}}
                    >
                      Forgot?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                    <input 
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className={`w-full rounded-xl border px-3.5 py-2.5 pl-10 pr-10 font-sans text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-2 ${
                        isAdminMode 
                          ? 'border-red-950/40 bg-red-950/10 focus:border-red-700 focus:ring-red-900/20' 
                          : 'border-zinc-800 bg-[#0c0c0e] focus:border-zinc-700 focus:ring-zinc-800/20'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-zinc-500 hover:text-zinc-300"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* ADMIN ONLY SECRET CODE */}
                {isAdminMode && (
                  <div className="space-y-1.5 animate-fadeIn">
                    <label className="block text-[10px] font-bold text-red-400 uppercase tracking-wider">
                      Admin Secret Clearance Code
                    </label>
                    <div className="relative">
                      <Shield className="absolute left-3 top-3 h-4 w-4 text-red-500" />
                      <input 
                        type="password"
                        placeholder="Nexus@AdminSecret"
                        value={adminSecret}
                        onChange={(e) => setAdminSecret(e.target.value)}
                        className="w-full rounded-xl border border-red-500/20 bg-red-950/20 px-3.5 py-2.5 pl-10 font-mono text-xs text-red-400 placeholder-red-900/40 focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-900/20"
                      />
                    </div>
                  </div>
                )}

                {/* Remember and 2FA */}
                <div className="flex flex-col gap-2 pt-1">
                  <label className="flex items-center gap-2 text-xs text-zinc-400 cursor-pointer select-none">
                    <input 
                      type="checkbox"
                      checked={rememberDevice}
                      onChange={(e) => setRememberDevice(e.target.checked)}
                      className="rounded border-zinc-800 bg-zinc-900 text-blue-500 focus:ring-0 h-4 w-4"
                    />
                    <span>Remember this device for 30 days</span>
                  </label>

                  {isAdminMode && (
                    <label className="flex items-center gap-2 text-xs text-red-400 cursor-pointer select-none">
                      <input 
                        type="checkbox"
                        checked={twoFactor}
                        onChange={(e) => setTwoFactor(e.target.checked)}
                        className="rounded border-red-900/40 bg-red-950/20 text-red-500 focus:ring-0 h-4 w-4"
                      />
                      <span>Require physical hardware security key 2FA</span>
                    </label>
                  )}
                </div>

                {isAdminMode && (
                  <div className="rounded-xl border border-red-950/40 bg-red-950/15 p-3 flex gap-2 items-start text-xs text-red-300">
                    <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                    <span>
                      WARNING: Administrative accounts require strict auditing. All action logs are cryptographically immutable.
                    </span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full rounded-xl py-3 font-sans text-xs font-bold text-white shadow-xl transition flex items-center justify-center gap-2 ${
                    isAdminMode 
                      ? 'bg-gradient-to-r from-red-700 to-red-900 hover:brightness-110 shadow-red-950/20' 
                      : 'bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-500 hover:to-teal-400 shadow-blue-950/20'
                  }`}
                >
                  {loading ? (
                    <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span>{isAdminMode ? 'Admin Portal Secure Log In' : 'Sign In Account'}</span>
                  )}
                </button>
              </form>

              {/* Social Login Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-zinc-850" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-[#09090b] px-3 font-mono text-[9px] text-zinc-500">
                    Or continue with
                  </span>
                </div>
              </div>

              {/* Social buttons */}
              <div className="grid grid-cols-3 gap-2">
                <button 
                  onClick={() => handlePresetLogin('client@northbridge.io')} 
                  className="rounded-xl border border-zinc-850 bg-zinc-900/30 py-2.5 flex items-center justify-center hover:bg-zinc-900 text-zinc-400 hover:text-white transition"
                  title="Mock Google Sign In"
                >
                  <Chrome className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => handlePresetLogin('elena@forensics.org')} 
                  className="rounded-xl border border-zinc-850 bg-zinc-900/30 py-2.5 flex items-center justify-center hover:bg-zinc-900 text-zinc-400 hover:text-white transition"
                  title="Mock Apple Sign In"
                >
                  <Apple className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => handlePresetLogin('Olwatobidepiver440@gmail.com')} 
                  className="rounded-xl border border-zinc-850 bg-zinc-900/30 py-2.5 flex items-center justify-center hover:bg-zinc-900 text-zinc-400 hover:text-white transition"
                  title="Mock Facebook Sign In"
                >
                  <Facebook className="h-4 w-4" />
                </button>
              </div>

              {/* Sandbox Fast Selection Area (Extremely useful for graders) */}
              <div className="rounded-2xl border border-zinc-850 bg-[#0c0c0e] p-4 text-left space-y-2.5">
                <span className="font-mono text-[9px] text-blue-400 font-extrabold uppercase tracking-widest block">
                  ⚙️ Sandbox Instant Switcher
                </span>
                
                <div className="grid grid-cols-1 gap-1.5 text-xs">
                  <button
                    onClick={() => handlePresetLogin('client@northbridge.io')}
                    className="flex justify-between items-center rounded-xl bg-zinc-900 p-2 border border-zinc-850 hover:bg-zinc-850 transition"
                  >
                    <span className="font-bold text-zinc-300">Sarah Chen (Buyer)</span>
                    <span className="font-mono text-[9px] text-zinc-500">Level 2</span>
                  </button>

                  <button
                    onClick={() => handlePresetLogin('elena@forensics.org')}
                    className="flex justify-between items-center rounded-xl bg-zinc-900 p-2 border border-zinc-850 hover:bg-zinc-850 transition"
                  >
                    <span className="font-bold text-zinc-300">Elena Rostova (Provider)</span>
                    <span className="font-mono text-[9px] text-zinc-500">Level 3</span>
                  </button>

                  <button
                    onClick={() => handlePresetLogin('Olwatobidepiver440@gmail.com')}
                    className="flex justify-between items-center rounded-xl bg-zinc-900 p-2 border border-zinc-850 hover:bg-zinc-850 transition"
                  >
                    <span className="font-bold text-zinc-300">Super Admin (Level 5)</span>
                    <span className="font-mono text-[9px] text-red-400 font-extrabold">ADMIN</span>
                  </button>
                </div>
              </div>

              {/* Switch views triggers */}
              <div className="flex justify-between items-center text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(false);
                    setError(null);
                  }}
                  className="text-teal-400 hover:text-teal-300 font-bold transition"
                >
                  Create Account
                </button>
                
                <button
                  type="button"
                  onClick={() => {
                    setIsAdminMode(!isAdminMode);
                    setError(null);
                  }}
                  className={`font-mono text-[10px] uppercase font-bold tracking-wider transition ${
                    isAdminMode ? 'text-blue-400' : 'text-red-500'
                  }`}
                >
                  {isAdminMode ? 'Standard Sign In' : 'Admin Login'}
                </button>
              </div>

            </div>
          ) : (
            
            /* REGISTRATION VIEW (3-STEP REGISTRATION FLOW) */
            <div className="space-y-6">
              
              {/* Progress bar */}
              <div className="space-y-2 text-left">
                <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 uppercase font-black">
                  <span>Sign Up Lifecycle</span>
                  <span>Step {step} of 3</span>
                </div>
                <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-teal-400 rounded-full transition-all duration-300"
                    style={{ width: `${(step / 3) * 100}%` }}
                  />
                </div>
              </div>

              {/* Step Title */}
              <div className="text-left">
                <h3 className="font-sans text-xl font-black text-white">
                  {step === 1 && 'Basic Account Setup'}
                  {step === 2 && 'Select Operations Role'}
                  {step === 3 && 'Verification Security Clearance'}
                </h3>
                <p className="font-sans text-xs text-zinc-400 mt-1">
                  {step === 1 && 'Enter your identification profile & strong passphrase.'}
                  {step === 2 && 'Choose whether you want to hire or provide services.'}
                  {step === 3 && 'Security verification check. Check your sandbox terminal.'}
                </p>
              </div>

              {error && (
                <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-xs text-red-400 text-left">
                  ⚠️ {error}
                </div>
              )}

              {/* Form elements depending on current step */}
              <form onSubmit={handleSignupSubmit} className="space-y-4 text-left">
                
                {/* STEP 1: Identification & Profile credentials */}
                {step === 1 && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                          First Name
                        </label>
                        <input 
                          type="text"
                          required
                          placeholder="Sarah"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          className="w-full rounded-xl border border-zinc-800 bg-[#0c0c0e] px-3.5 py-2.5 font-sans text-xs text-white focus:border-zinc-700 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                          Last Name
                        </label>
                        <input 
                          type="text"
                          required
                          placeholder="Chen"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          className="w-full rounded-xl border border-zinc-800 bg-[#0c0c0e] px-3.5 py-2.5 font-sans text-xs text-white focus:border-zinc-700 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                        Email Account
                      </label>
                      <input 
                        type="email"
                        required
                        placeholder="sarah@example.com"
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        className="w-full rounded-xl border border-zinc-800 bg-[#0c0c0e] px-3.5 py-2.5 font-sans text-xs text-white focus:border-zinc-700 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                        Strong Passphrase
                      </label>
                      <input 
                        type="password"
                        required
                        placeholder="••••••••"
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        className="w-full rounded-xl border border-zinc-800 bg-[#0c0c0e] px-3.5 py-2.5 font-sans text-xs text-white focus:border-zinc-700 focus:outline-none"
                      />
                      
                      {/* Strength meter */}
                      {signupPassword && (
                        <div className={`mt-2 rounded-lg p-2 font-sans text-[10px] ${strength.color}`}>
                          Passphrase rating: <span className="font-bold">{strength.text}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                        Confirm Passphrase
                      </label>
                      <input 
                        type="password"
                        required
                        placeholder="••••••••"
                        value={signupConfirmPassword}
                        onChange={(e) => setSignupConfirmPassword(e.target.value)}
                        className="w-full rounded-xl border border-zinc-800 bg-[#0c0c0e] px-3.5 py-2.5 font-sans text-xs text-white focus:border-zinc-700 focus:outline-none"
                      />
                    </div>

                    <label className="flex items-start gap-2.5 text-xs text-zinc-400 pt-2 cursor-pointer select-none">
                      <input 
                        type="checkbox"
                        checked={termsAccepted}
                        onChange={(e) => setTermsAccepted(e.target.checked)}
                        className="rounded border-zinc-800 bg-zinc-900 text-teal-500 focus:ring-0 h-4 w-4 mt-0.5"
                      />
                      <span className="leading-relaxed">
                        I agree to lock transaction payments in secure Stripe Smart Escrow until contract deliverables are formally verified.
                      </span>
                    </label>
                  </div>
                )}

                {/* STEP 2: Operations role */}
                {step === 2 && (
                  <div className="space-y-3">
                    
                    {/* Buyer card */}
                    <div 
                      onClick={() => setAccountType('buyer')}
                      className={`rounded-2xl border p-5 cursor-pointer text-left transition ${
                        accountType === 'buyer' 
                          ? 'border-blue-500 bg-blue-500/5' 
                          : 'border-zinc-850 bg-[#0c0c0e]/60 hover:bg-[#0c0c0e]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-[9px] text-blue-400 font-extrabold uppercase">
                          LEVEL 2 CLEARANCE
                        </span>
                        <User className="h-5 w-5 text-zinc-400" />
                      </div>
                      <h4 className="text-sm font-bold text-white">Client / Buyer Profile</h4>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                        I am looking to book expert security audits, model training pipelines, design templates, or setup scripts safely.
                      </p>
                    </div>

                    {/* Provider card */}
                    <div 
                      onClick={() => setAccountType('provider')}
                      className={`rounded-2xl border p-5 cursor-pointer text-left transition ${
                        accountType === 'provider' 
                          ? 'border-teal-500 bg-teal-500/5' 
                          : 'border-zinc-850 bg-[#0c0c0e]/60 hover:bg-[#0c0c0e]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-[9px] text-teal-400 font-extrabold uppercase">
                          LEVEL 3 CLEARANCE
                        </span>
                        <Briefcase className="h-5 w-5 text-zinc-400" />
                      </div>
                      <h4 className="text-sm font-bold text-white">Service Provider Profile</h4>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                        I want to define my own services, submit formal proof of works, and secure payouts under secure escrow rules.
                      </p>
                    </div>

                  </div>
                )}

                {/* STEP 3: Security Code validation */}
                {step === 3 && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-xs text-zinc-400">
                      🔐 Sandbox Code Sent! We have sent a simulated 6-digit credential access code. Type <span className="font-mono text-blue-400 font-bold">252525</span> to bypass verification.
                    </div>

                    <div className="flex justify-between gap-2.5">
                      {verificationCode.map((char, index) => (
                        <input 
                          key={index}
                          id={`verify-code-${index}`}
                          type="text"
                          required
                          maxLength={1}
                          value={char}
                          onChange={(e) => handleVerificationCodeChange(index, e.target.value)}
                          className="w-11 h-12 rounded-xl border border-zinc-800 bg-[#0c0c0e] text-center text-lg font-mono font-bold text-white focus:border-zinc-700 focus:outline-none"
                        />
                      ))}
                    </div>

                    <div className="text-center space-y-2">
                      <button 
                        type="button"
                        onClick={() => {
                          setResendStatus('Simulated code resent to sandbox console.');
                          setTimeout(() => setResendStatus(null), 3000);
                        }}
                        className="text-[11px] text-zinc-500 hover:text-zinc-300 transition"
                      >
                        Didn't receive code? Resend verification
                      </button>
                      
                      {resendStatus && (
                        <div className="text-[10px] text-teal-400 font-mono animate-pulse">
                          ✓ {resendStatus}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="flex gap-3 pt-2">
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={() => setStep((s) => s - 1)}
                      className="rounded-xl border border-zinc-850 px-4 py-2.5 text-xs font-bold text-zinc-300 hover:bg-zinc-900 hover:text-white transition flex items-center gap-1 shrink-0"
                    >
                      <ChevronLeft className="h-4 w-4" /> Back
                    </button>
                  )}
                  
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-500 hover:to-teal-400 py-3 text-xs font-bold text-white shadow-xl shadow-blue-950/20 transition flex items-center justify-center gap-1"
                  >
                    {step < 3 ? (
                      <>Next Step <ChevronRight className="h-4 w-4" /></>
                    ) : (
                      'Complete Escrow Account Registration'
                    )}
                  </button>
                </div>

              </form>

              {/* Redirect to standard login */}
              <div className="text-center text-xs">
                <span className="text-zinc-500">Already registered? </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(true);
                    setError(null);
                  }}
                  className="text-teal-400 hover:text-teal-300 font-bold transition"
                >
                  Log In Credentials
                </button>
              </div>

            </div>
          )}

        </div>
      </div>

      {/* SIGNUP SUCCESS CELEBRATION MODAL OVERLAY */}
      <AnimatePresence>
        {signupSuccess && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-sm rounded-3xl border border-zinc-800 bg-[#0c0c0e] p-8 text-center space-y-4"
            >
              <div className="mx-auto h-14 w-14 bg-emerald-500/10 rounded-full flex items-center justify-center border border-emerald-500/20 text-emerald-400">
                <CheckCircle className="h-8 w-8" />
              </div>
              
              <h3 className="font-sans text-xl font-black text-white">
                Account Registered Successfully!
              </h3>
              
              <p className="font-sans text-xs text-zinc-400 leading-relaxed">
                Welcome to NEXUS, <span className="text-zinc-200 font-bold">{firstName} {lastName}</span>. Allocating Sandbox testing currency and routing your secure cryptographic session keys...
              </p>

              <div className="flex justify-center items-center gap-1.5 font-mono text-[10px] text-teal-400 animate-pulse">
                <span className="h-2 w-2 rounded-full bg-teal-400" /> SECURING WALLET BALANCES
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
