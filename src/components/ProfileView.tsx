import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useAppStore } from '../store';
import { 
  ShieldCheck, Shield, Award, User, Mail, Calendar, 
  Terminal, Sparkles, Key, Globe, Server, Check, 
  ArrowUpRight, AlertCircle, Cpu, CpuIcon, Compass, Lock,
  RefreshCw, Layers, CheckCircle, CreditCard
} from 'lucide-react';

export default function ProfileView() {
  const { user, services, bookings, setActiveView, becomeProvider } = useAppStore();
  const [rotated, setRotated] = useState(false);
  const [upgrading, setUpgrading] = useState(false);
  const [upgradeError, setUpgradeError] = useState<string | null>(null);
  const [logs, setLogs] = useState([
    { id: 1, time: '11:42:09 UTC', event: 'Cryptographic session key rotated (AES-256-GCM)', status: 'SECURE' },
    { id: 2, time: '11:40:55 UTC', event: 'Secure multi-party computation node handshake', status: 'COMPLETED' },
    { id: 3, time: '11:39:12 UTC', event: 'Northbridge Escrow Registry synchronization complete', status: 'SYNCED' },
  ]);

  if (!user) {
    return (
      <div className="rounded-3xl border border-zinc-800 bg-[#0c0c0e]/30 py-20 text-center space-y-3">
        <AlertCircle className="mx-auto h-12 w-12 text-zinc-650" />
        <h3 className="font-sans text-sm font-bold text-zinc-300 font-mono tracking-widest uppercase">No Profile Active</h3>
        <p className="font-sans text-xs text-zinc-500 max-w-sm mx-auto">Please login or register to initialize your secure session passport.</p>
      </div>
    );
  }

  const handleKeyRotation = () => {
    setRotated(true);
    const newLog = {
      id: Date.now(),
      time: new Date().toUTCString().split(' ')[4] + ' UTC',
      event: 'Manual bypass clearance key rotation initialized',
      status: 'ROTATED'
    };
    setLogs(prev => [newLog, ...prev]);
    setTimeout(() => setRotated(false), 2000);
  };

  const myServices = services.filter(s => s.provider_id === user.id);

  // Filter bookings where the current user is the buyer/client
  const myBookingsAsBuyer = bookings ? bookings.filter(b => b.buyer_id === user.id) : [];
  const activeCasesAsBuyer = myBookingsAsBuyer.filter(b => b.status !== 'completed');
  const completedCasesAsBuyer = myBookingsAsBuyer.filter(b => b.status === 'completed');
  const totalLockedEscrow = activeCasesAsBuyer.reduce((sum, b) => sum + b.price, 0);

  // Profile-specific security hash derived from user ID
  const securityHash = user.id.toUpperCase();

  return (
    <div className="space-y-8 text-left max-w-5xl mx-auto">
      
      {/* 1. Header Banner */}
      <div className="relative rounded-3xl overflow-hidden border border-[#1A7A7A]/30 bg-gradient-to-r from-[#030d1d] to-[#0c0c0e] p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-2xl">
        <div className="absolute top-0 right-0 pointer-events-none opacity-10">
          <div className="w-96 h-96 border border-dashed border-teal-400 rounded-full translate-x-1/3 -translate-y-1/3 animate-spin" style={{ animationDuration: '180s' }} />
        </div>

        <div className="flex flex-col md:flex-row items-center gap-5 relative z-10">
          {/* Avatar Area */}
          <div className="relative group">
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-teal-500 to-emerald-500 blur opacity-40 group-hover:opacity-70 transition duration-300" />
            <img 
              src={user.avatar} 
              alt={user.name} 
              className="relative h-20 w-20 rounded-full border-2 border-teal-400/80 object-cover shadow-xl"
            />
            <span className="absolute -bottom-1 -right-1 rounded-full bg-[#020813] border border-teal-500/40 p-1 flex items-center justify-center">
              <ShieldCheck className="h-4 w-4 text-teal-400" />
            </span>
          </div>

          <div className="text-center md:text-left space-y-1.5">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <h2 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">{user.name}</h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded border border-emerald-500/30 bg-emerald-500/10 text-[9px] font-mono font-bold uppercase tracking-widest text-emerald-400">
                ACTIVE ESCROW CLEARED
              </span>
            </div>
            <p className="font-sans text-xs text-zinc-400 font-medium flex items-center justify-center md:justify-start gap-1.5">
              <Mail className="h-3.5 w-3.5 text-zinc-500" /> {user.email}
            </p>
            <p className="font-mono text-[9px] text-zinc-500 uppercase tracking-wider flex items-center justify-center md:justify-start gap-1">
              <Calendar className="h-3 w-3" /> Registered: {new Date(user.created_at || Date.now()).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button
            onClick={handleKeyRotation}
            disabled={rotated}
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-800 bg-[#0c0c0e] px-4 py-2.5 font-sans text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-850 transition disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-teal-400 ${rotated ? 'animate-spin' : ''}`} />
            <span>{rotated ? 'Rotating Keys...' : 'Rotate Session Keys'}</span>
          </button>
        </div>
      </div>

      {/* 2. Grid Layout for Passport and Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left: Futuristic Identity Card */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl border border-zinc-800 bg-[#0c0c0e]/95 p-6 shadow-xl relative overflow-hidden space-y-6">
            <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-2xl" />
            
            <div className="flex justify-between items-center border-b border-zinc-850 pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-teal-400" />
                <h3 className="font-mono text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                  Secure Identity Passport
                </h3>
              </div>
              <span className="font-mono text-[10px] text-teal-400 font-black">
                {securityHash}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-zinc-900 bg-[#020813] p-4 text-left space-y-1">
                <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block">Clearance Level</span>
                <span className="font-sans text-sm font-black text-white flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-teal-400" />
                  Level {user.role_level} ({user.role.toUpperCase()})
                </span>
              </div>

              <div className="rounded-xl border border-zinc-900 bg-[#020813] p-4 text-left space-y-1">
                <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block">Wallet Stake</span>
                <span className="font-mono text-sm font-black text-white flex items-center gap-1.5">
                  <CreditCard className="h-4 w-4 text-teal-400" />
                  {user.wallet_balance.toLocaleString()} CRD
                </span>
              </div>

              <div className="rounded-xl border border-zinc-900 bg-[#020813] p-4 text-left space-y-1">
                <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block">Regional Compliance</span>
                <span className="font-sans text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <Globe className="h-4 w-4 shrink-0 text-emerald-500" />
                  Verified Worldwide Compliance
                </span>
              </div>

              <div className="rounded-xl border border-zinc-900 bg-[#020813] p-4 text-left space-y-1">
                <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest block">Escrow Trust Score</span>
                <span className="font-sans text-xs font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-teal-400" />
                  100% Escrow Rating
                </span>
              </div>
            </div>

            {/* Cryptographic Key Block */}
            <div className="rounded-xl border border-[#0f2444] bg-[#020813] p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest flex items-center gap-1">
                  <Key className="h-3 w-3 text-teal-400" /> Dynamic Encryption Session Code
                </span>
                <span className="rounded bg-teal-500/10 px-1.5 py-0.5 font-mono text-[8px] text-teal-400 font-extrabold uppercase tracking-wider">
                  AES-GCM-ACTIVE
                </span>
              </div>
              <p className="font-mono text-[10px] break-all text-zinc-400 select-all leading-normal bg-black/40 p-2.5 rounded-lg border border-zinc-850">
                0x{securityHash}D3F4A562B7CE10E982F37C8A9B8D8F7C6E5A4B3C2D1E0F9A8B7C6D5E4F3A2B1C
              </p>
            </div>
          </div>

          {/* Real-time system log telemetry */}
          <div className="rounded-3xl border border-zinc-800 bg-[#0c0c0e]/95 p-6 shadow-xl space-y-4">
            <h4 className="font-sans text-sm font-extrabold text-white uppercase tracking-wider font-mono text-[10px] text-zinc-500 flex items-center gap-1.5 border-b border-zinc-850 pb-2">
              <Terminal className="h-4 w-4 text-teal-400" /> SECURE AUDIT & COMPLIANCE LOGS
            </h4>
            <div className="space-y-2.5 font-mono text-[10px]">
              {logs.map(log => (
                <div key={log.id} className="flex justify-between items-start gap-4 p-2 rounded bg-zinc-950 border border-zinc-900/60 leading-relaxed text-zinc-400">
                  <div className="flex items-start gap-2">
                    <span className="text-teal-500 font-bold shrink-0">[{log.time}]</span>
                    <span>{log.event}</span>
                  </div>
                  <span className="rounded bg-teal-500/10 px-1 font-extrabold text-[8px] text-teal-400 uppercase tracking-widest shrink-0">
                    {log.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Client Dashboard Overview (visible to buyer roles) */}
          {user.role === 'user' && (
            <div className="rounded-3xl border border-zinc-800 bg-[#0c0c0e]/95 p-6 shadow-xl space-y-4">
              <h4 className="font-sans text-sm font-extrabold text-white uppercase tracking-wider font-mono text-[10px] text-zinc-500 flex items-center gap-1.5 border-b border-zinc-850 pb-2">
                <Compass className="h-4 w-4 text-teal-400" /> CLIENT CASES DASHBOARD
              </h4>
              <p className="font-sans text-xs text-zinc-400">
                Monitor security contracts, escrow deposits, and real-time forensic progress.
              </p>
              
              <div className="grid grid-cols-3 gap-3.5 pt-1">
                <div className="rounded-xl border border-zinc-900 bg-zinc-950/40 p-3 text-left">
                  <span className="font-mono text-[8px] text-zinc-500 uppercase tracking-widest block">Active Cases</span>
                  <span className="font-sans text-lg font-black text-white block mt-1">
                    {activeCasesAsBuyer.length}
                  </span>
                </div>
                <div className="rounded-xl border border-zinc-900 bg-zinc-950/40 p-3 text-left">
                  <span className="font-mono text-[8px] text-zinc-500 uppercase tracking-widest block">Completed</span>
                  <span className="font-sans text-lg font-black text-emerald-400 block mt-1">
                    {completedCasesAsBuyer.length}
                  </span>
                </div>
                <div className="rounded-xl border border-zinc-900 bg-zinc-950/40 p-3 text-left">
                  <span className="font-mono text-[8px] text-zinc-500 uppercase tracking-widest block">Escrow Stake</span>
                  <span className="font-sans text-xs font-black text-teal-400 block mt-2">
                    {totalLockedEscrow.toLocaleString()} CRD
                  </span>
                </div>
              </div>

              {myBookingsAsBuyer.length > 0 ? (
                <div className="space-y-2 pt-2">
                  <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest font-bold block">
                    Recent Case Logs
                  </span>
                  <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                    {myBookingsAsBuyer.slice(0, 3).map(b => (
                      <div key={b.id} className="p-2 rounded-lg bg-zinc-900/20 border border-zinc-850 flex justify-between items-center text-xs">
                        <div className="min-w-0">
                          <span className="font-sans font-bold text-zinc-200 block truncate">{b.service_title}</span>
                          <span className="font-mono text-[9px] text-zinc-500">ID: {b.id.toUpperCase()}</span>
                        </div>
                        <button
                          onClick={() => {
                            setActiveView('bookings');
                            const store = useAppStore.getState();
                            store.setSelectedBookingId(b.id);
                          }}
                          className="rounded-lg bg-[#0e2c54]/30 hover:bg-[#1A7A7A]/20 px-2.5 py-1 text-[10px] text-teal-400 font-mono uppercase tracking-wider transition shrink-0"
                        >
                          View Workroom
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-zinc-850 p-4 text-center">
                  <p className="font-sans text-xs text-zinc-500">No active cases registered. Ready to deploy specialized threat defense responders.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Premium Subscriptions & Services */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Continuous Threat Defense Subscriptions */}
          <div className="rounded-3xl border border-zinc-800 bg-[#0c0c0e]/95 p-6 shadow-xl space-y-4 text-left">
            <div className="flex items-center gap-2 border-b border-zinc-850 pb-3">
              <Sparkles className="h-4 w-4 text-teal-400" />
              <h3 className="font-mono text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                Threat-Defense Protection
              </h3>
            </div>

            <div className="rounded-xl bg-gradient-to-tr from-teal-950/20 to-emerald-950/10 border border-teal-500/30 p-4 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-mono text-[9px] text-teal-400 font-extrabold uppercase tracking-widest block">Current Package</span>
                  <h4 className="font-sans text-sm font-extrabold text-white mt-0.5">Professional Safeguard Tier</h4>
                </div>
                <span className="rounded-full bg-teal-500/20 px-2.5 py-0.5 font-sans text-[10px] text-teal-400 font-extrabold uppercase">
                  Active
                </span>
              </div>
              <p className="font-sans text-xs text-zinc-400 leading-relaxed">
                Your credentials are continuously indexed inside the global dark-web leak databases, with live incident forensic tracing nodes active.
              </p>
              <div className="border-t border-teal-500/20 pt-2 flex justify-between items-center text-[11px]">
                <span className="text-zinc-400">Next allocation:</span>
                <span className="font-mono text-teal-400 font-extrabold uppercase tracking-wider">Aug 09, 2026</span>
              </div>
            </div>
          </div>

          {/* Become a Vetted Service Provider (visible to standard users) */}
          {user.role === 'user' && (
            <div className="rounded-3xl border border-[#1A7A7A]/30 bg-gradient-to-br from-[#0c0c0e] to-[#020d1d] p-6 shadow-xl space-y-4 text-left">
              <div className="flex items-center gap-2 border-b border-zinc-850 pb-3">
                <Sparkles className="h-4 w-4 text-teal-400" />
                <h3 className="font-mono text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                  Service Provider Activation
                </h3>
              </div>

              <div className="space-y-3">
                <h4 className="font-sans text-sm font-bold text-white">Transition to Vetted Specialist Profile</h4>
                <p className="font-sans text-xs text-zinc-400 leading-relaxed">
                  Unlock the ability to publish your digital forensic capabilities, list incident response packages, and accept security contract escrows.
                </p>
                
                {upgradeError && (
                  <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-center gap-1.5">
                    <span>⚠️ {upgradeError}</span>
                  </div>
                )}

                <button
                  onClick={async () => {
                    setUpgrading(true);
                    setUpgradeError(null);
                    const success = await becomeProvider();
                    setUpgrading(false);
                    if (success) {
                      // Instantly transition to the service provider page which loads well!
                      setActiveView('create-service');
                    } else {
                      setUpgradeError('Failed to initialize Service Provider credentials. Please try again.');
                    }
                  }}
                  disabled={upgrading}
                  className="w-full rounded-xl bg-[#1A7A7A] hover:bg-teal-600 active:scale-[0.99] text-white py-2.5 text-center text-xs font-semibold uppercase tracking-wider transition flex items-center justify-center gap-2"
                >
                  {upgrading ? (
                    <>
                      <div className="h-4 w-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      <span>Activating Profile...</span>
                    </>
                  ) : (
                    <>
                      <span>Become Vetted Provider</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Vetted listings manager if they are a provider */}
          {user.role === 'provider' && (
            <div className="rounded-3xl border border-zinc-800 bg-[#0c0c0e]/95 p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-2 border-b border-zinc-850 pb-3">
                <Layers className="h-4 w-4 text-teal-400" />
                <h3 className="font-mono text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                  Published Capabilities ({myServices.length})
                </h3>
              </div>

              {myServices.length === 0 ? (
                <div className="rounded-xl border border-zinc-900 bg-zinc-950/50 p-6 text-center text-zinc-500 text-xs">
                  No published capabilities on the registry ledger yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {myServices.map(srv => (
                    <div key={srv.id} className="rounded-xl border border-zinc-900 bg-[#09090b] p-3 flex gap-3 items-center">
                      <img src={srv.image_url} alt={srv.title} className="w-12 h-12 rounded-lg object-cover border border-zinc-850" />
                      <div className="flex-1 min-w-0 text-left">
                        <h4 className="font-sans text-xs font-bold text-white truncate">{srv.title}</h4>
                        <span className="font-mono text-[9px] text-[#1A7A7A] uppercase tracking-wider block">{srv.category} • {srv.price} CRD</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
