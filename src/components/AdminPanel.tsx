import React, { useEffect, useState } from 'react';
import { useAppStore } from '../store';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ShieldCheck, ShieldAlert, Ban, Check, Trash2, Coins, TrendingUp, Users, Package, FileClock, Search } from 'lucide-react';

export default function AdminPanel() {
  const { 
    adminMetrics, 
    adminLogs, 
    fetchAdminMetrics, 
    services, 
    fetchServices, 
    moderateService, 
    banUser, 
    user,
    scamAlerts,
    fetchScamAlerts,
    createScamAlert,
    deleteScamAlert,
    anonymousReports,
    fetchAdminAnonymousReports
  } = useAppStore();

  const [banningUserId, setBanningUserId] = useState('');
  const [banReason, setBanReason] = useState('');
  const [showBanModal, setShowBanModal] = useState(false);

  // Form states for threat alert publishing
  const [alertTitle, setAlertTitle] = useState('');
  const [alertDescription, setAlertDescription] = useState('');
  const [alertSeverity, setAlertSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('high');
  const [alertCategory, setAlertCategory] = useState('Deepfake Fraud');
  const [isUrgentBanner, setIsUrgentBanner] = useState(false);
  const [alertSubmitting, setAlertSubmitting] = useState(false);
  const [alertSuccess, setAlertSuccess] = useState(false);

  useEffect(() => {
    fetchAdminMetrics();
    fetchServices();
    fetchScamAlerts();
    fetchAdminAnonymousReports();
  }, []);

  const handlePublishAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertTitle || !alertDescription) return;

    setAlertSubmitting(true);
    setAlertSuccess(false);

    try {
      const payload = {
        title: alertTitle,
        description: alertDescription,
        severity: alertSeverity,
        category: alertCategory,
        is_urgent_banner: isUrgentBanner
      };
      const success = await createScamAlert(payload);
      if (success) {
        setAlertSuccess(true);
        setAlertTitle('');
        setAlertDescription('');
        setIsUrgentBanner(false);
        setTimeout(() => setAlertSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Error creating scam alert:', err);
    } finally {
      setAlertSubmitting(false);
    }
  };

  const handleModerate = async (serviceId: string, action: 'available' | 'unavailable', resetFlags: boolean) => {
    await moderateService(serviceId, action, resetFlags);
  };

  const handleBan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!banningUserId || !banReason.trim()) return;

    await banUser(banningUserId, banReason);
    setShowBanModal(false);
    setBanningUserId('');
    setBanReason('');
  };

  if (!adminMetrics) {
    return (
      <div className="flex h-96 items-center justify-center text-slate-400 gap-3 bg-[#09090b]">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-teal-500 border-t-transparent" />
        <span className="font-mono text-xs uppercase tracking-widest">Loading Northbridge Intelligence Admin metrics...</span>
      </div>
    );
  }

  const COLORS = ['#14b8a6', '#0f766e', '#4f46e5', '#0ea5e9'];

  return (
    <div className="space-y-6 pb-20 text-left bg-[#09090b] min-h-screen">
      {/* Admin Title Card */}
      <div className="flex flex-col gap-2 rounded-xl border border-teal-500/20 bg-[#18181b] p-5 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-teal-500/5 blur-3xl" />
        <div className="flex items-center gap-2.5 z-10">
          <ShieldCheck className="h-5 w-5 text-teal-400" />
          <h2 className="font-sans text-base font-black text-white uppercase tracking-wider">
            Northbridge Security & Threat Intelligence Command
          </h2>
        </div>
        <p className="font-sans text-xs text-zinc-300 leading-relaxed z-10">
          Logged in as lead system developer: <strong className="text-white">Depiver Oluwatobi Remilekun</strong>. All moderation actions, account suspension triggers, and escrow cancellations are tracked in the platform security audit log.
        </p>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Platform Revenue Stake', value: `${adminMetrics.totalRevenue.toLocaleString()} CRD`, desc: 'Total contract volume', icon: Coins, color: 'text-teal-400' },
          { label: 'Collected Admin Fees', value: `${adminMetrics.platformFees.toLocaleString()} CRD`, desc: '10% collected upon settlement', icon: TrendingUp, color: 'text-emerald-400' },
          { label: 'Active Escrow Funds', value: `${adminMetrics.activeEscrow.toLocaleString()} CRD`, desc: 'Held in secure wallet', icon: ShieldAlert, color: 'text-yellow-400' },
          { label: 'Total Marketplace Members', value: adminMetrics.totalUsers.toString(), desc: 'Vetted and verified users', icon: Users, color: 'text-teal-400' }
        ].map((m, idx) => {
          const Icon = m.icon;
          return (
            <div key={idx} className="rounded-xl border border-zinc-800 bg-[#0c0c0e] p-4 relative overflow-hidden shadow">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9px] text-zinc-400 uppercase tracking-widest font-black">{m.label}</span>
                <Icon className={`h-4 w-4 ${m.color}`} />
              </div>
              <div className="mt-2.5 font-sans text-lg font-black text-white">{m.value}</div>
              <p className="font-sans text-[10px] text-zinc-500 mt-1">{m.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Recharts Analytics Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Revenue/Escrow Curve */}
        <div className="lg:col-span-2 rounded-xl border border-zinc-800 bg-[#0c0c0e]/60 p-5 shadow">
          <h3 className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest font-black mb-4">
            Escrow Settlement Activity Curve (Credits)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={adminMetrics.monthlyRevenue}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="month" stroke="#71717a" fontSize={10} />
                <YAxis stroke="#71717a" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0c0c0e', borderColor: '#27272a', fontSize: 11, color: '#fff' }} />
                <Area type="monotone" dataKey="revenue" stroke="#14b8a6" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                <Area type="monotone" dataKey="fees" stroke="#38bdf8" strokeWidth={2} fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category distribution */}
        <div className="rounded-xl border border-zinc-800 bg-[#0c0c0e]/60 p-5 shadow">
          <h3 className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest font-black mb-4">
            Incident Class Distribution
          </h3>
          <div className="h-60 w-full flex items-center justify-center">
            {adminMetrics.categoryDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={adminMetrics.categoryDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    nameKey="category"
                  >
                    {adminMetrics.categoryDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0c0c0e', borderColor: '#27272a', fontSize: 11, color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <span className="text-zinc-500 font-sans text-xs">No active category logs</span>
            )}
          </div>
          <div className="flex flex-wrap gap-2 justify-center mt-2">
            {adminMetrics.categoryDistribution.map((c, idx) => (
              <div key={idx} className="flex items-center gap-1.5 text-[10px]">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                <span className="text-zinc-400 font-mono">{c.category} ({c.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECURITY WARNINGS & INTELLIGENCE CENTER (ADMIN CRUD) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Create/Edit Alert Form */}
        <div className="lg:col-span-1 rounded-xl border border-zinc-800 bg-[#0c0c0e]/60 p-5 space-y-4 shadow text-left">
          <h3 className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest font-black flex items-center gap-1.5 border-b border-zinc-800 pb-2">
            <ShieldAlert className="h-4 w-4 text-red-400" /> Issue Cyber Threat Alert
          </h3>
          
          <form onSubmit={handlePublishAlert} className="space-y-3 text-xs">
            <div>
              <label className="block font-mono text-[9px] text-zinc-400 uppercase tracking-wider mb-1">Threat Alert Title</label>
              <input
                type="text"
                required
                placeholder="e.g. AI-Generated WhatsApp Audio Scam"
                value={alertTitle}
                onChange={(e) => setAlertTitle(e.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-[#020813] px-3 py-2 text-white placeholder-zinc-600 focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-mono text-[9px] text-zinc-400 uppercase tracking-wider mb-1">Threat Severity</label>
                <select
                  value={alertSeverity}
                  onChange={(e) => setAlertSeverity(e.target.value as any)}
                  className="w-full rounded-lg border border-zinc-800 bg-[#020813] px-2 py-2 text-white focus:border-teal-500 focus:outline-none"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div>
                <label className="block font-mono text-[9px] text-zinc-400 uppercase tracking-wider mb-1">Category Class</label>
                <select
                  value={alertCategory}
                  onChange={(e) => setAlertCategory(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-[#020813] px-2 py-2 text-white focus:border-teal-500 focus:outline-none"
                >
                  <option value="Deepfake Fraud">Deepfake Fraud</option>
                  <option value="Smart Contracts">Smart Contracts</option>
                  <option value="Phishing Campaign">Phishing Campaign</option>
                  <option value="Incident Reporting">Incident Reporting</option>
                  <option value="Government Impersonation">Gov Impersonation</option>
                  <option value="Employment Scams">Employment Scams</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[9px] text-zinc-400 uppercase tracking-wider mb-1">Narrative Details</label>
              <textarea
                required
                rows={3}
                placeholder="Describe tactical indicators, scammer behavior, and recommended defensive checklists."
                value={alertDescription}
                onChange={(e) => setAlertDescription(e.target.value)}
                className="w-full rounded-lg border border-[#0f2444] bg-[#020813] px-3 py-2 text-white placeholder-zinc-600 focus:border-teal-500 focus:outline-none resize-none"
              />
            </div>

            <div className="flex items-center gap-2 py-1">
              <input
                type="checkbox"
                id="isUrgentBanner"
                checked={isUrgentBanner}
                onChange={(e) => setIsUrgentBanner(e.target.checked)}
                className="rounded border-[#0f2444] bg-[#020813] text-teal-500 focus:ring-0"
              />
              <label htmlFor="isUrgentBanner" className="font-mono text-[9px] text-zinc-300 uppercase tracking-wider select-none cursor-pointer">
                Promote to Global Urgent Banner
              </label>
            </div>

            {alertSuccess && (
              <div className="rounded-lg bg-emerald-500/15 border border-emerald-500/20 p-2.5 text-emerald-400 text-center text-[10px] font-bold font-mono uppercase">
                Threat Broadcast Successful!
              </div>
            )}

            <button
              type="submit"
              disabled={alertSubmitting}
              className="w-full rounded-lg bg-[#1A7A7A] border border-teal-400/20 py-2.5 font-mono text-[10px] font-bold uppercase text-white hover:bg-teal-600 transition disabled:opacity-50"
            >
              {alertSubmitting ? 'Broadcasting...' : 'Publish Active Threat Warning'}
            </button>
          </form>
        </div>

        {/* Right: Active Threats list & User Anonymous Reports */}
        <div className="lg:col-span-2 rounded-xl border border-[#0f2444] bg-[#030d1d]/60 p-5 space-y-4 shadow flex flex-col justify-between text-left">
          <div>
            <h3 className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest font-black border-b border-[#0f2444]/60 pb-2">
              Active Warning Indices ({scamAlerts.length})
            </h3>
            <div className="max-h-48 overflow-y-auto rounded-lg border border-[#0f2444] mt-2.5 divide-y divide-[#0f2444]/60 bg-[#020813]/40">
              {scamAlerts.length === 0 ? (
                <div className="p-4 text-center text-zinc-500 text-xs font-sans">No active warning parameters.</div>
              ) : (
                scamAlerts.map((alert) => (
                  <div key={alert.id} className="p-3 flex items-center justify-between gap-4 text-left hover:bg-zinc-900/30">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full px-1.5 py-0.5 font-mono text-[8px] font-black uppercase ${
                          alert.severity === 'critical' ? 'bg-red-500/20 text-red-400' : 'bg-zinc-850 text-zinc-400'
                        }`}>
                          {alert.severity}
                        </span>
                        <span className="font-sans font-bold text-zinc-200 text-xs">{alert.title}</span>
                      </div>
                      <p className="font-sans text-[11px] text-zinc-400 leading-relaxed mt-1 line-clamp-1">{alert.description}</p>
                    </div>
                    <button
                      onClick={async () => {
                        if (confirm('Permanently delete this security threat record?')) {
                          await deleteScamAlert(alert.id);
                        }
                      }}
                      className="rounded p-1 text-red-400 hover:bg-red-500/20 transition shrink-0"
                      title="Delete alert"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="border-t border-[#0f2444]/60 pt-4">
            <h3 className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest font-black">
              User-Submitted Anonymous Incident Telemetry ({anonymousReports?.length || 0})
            </h3>
            <div className="max-h-48 overflow-y-auto rounded-lg border border-[#0f2444] mt-2 divide-y divide-[#0f2444]/60 bg-[#020813]/40">
              {(!anonymousReports || anonymousReports.length === 0) ? (
                <div className="p-4 text-center text-zinc-500 text-xs font-sans">No recent telemetry reports submitted by clients.</div>
              ) : (
                anonymousReports.map((rep) => (
                  <div key={rep.id} className="p-3 text-left hover:bg-zinc-900/30">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="rounded bg-teal-500/10 border border-teal-500/20 px-1.5 py-0.5 font-mono text-[8px] text-teal-400 uppercase tracking-widest">
                          {rep.category}
                        </span>
                        <h4 className="font-sans font-bold text-white text-xs mt-1.5">{rep.scam_title}</h4>
                      </div>
                      <button
                        onClick={() => {
                          setAlertTitle(`ALERT: ${rep.scam_title}`);
                          setAlertDescription(`Core Vector: ${rep.description}\n\nTactical Details: ${rep.scammer_details}`);
                          setAlertCategory(rep.category);
                          setAlertSeverity('high');
                        }}
                        className="rounded bg-teal-500/10 hover:bg-teal-500 border border-teal-500/20 hover:border-transparent px-2 py-1 text-[9px] font-mono font-bold uppercase text-teal-300 hover:text-white transition"
                        title="Promote report to global active alerts"
                      >
                        Promote Warning
                      </button>
                    </div>
                    <p className="font-sans text-[11px] text-zinc-400 leading-relaxed mt-1">{rep.description}</p>
                    <div className="flex flex-col gap-0.5 font-mono text-[9px] text-zinc-500 mt-2 border-t border-zinc-900 pt-1.5">
                      <span>Tactical Indicators: <strong className="text-zinc-400">{rep.scammer_details}</strong></span>
                      <span>Encounter Date: {rep.date_encountered} • Logged: {new Date(rep.created_at).toLocaleString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Moderation Section */}
      <div className="rounded-xl border border-[#0f2444] bg-[#030d1d]/60 p-5 space-y-4 shadow">
        <h3 className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest font-black">
          Decentralized Service Listings Moderation
        </h3>
        
        <div className="overflow-x-auto rounded-lg border border-[#0f2444]">
          <table className="w-full text-left font-sans text-xs">
            <thead className="bg-[#030d1d]/90 font-mono text-[9px] uppercase tracking-wider text-zinc-400 border-b border-[#0f2444]">
              <tr>
                <th className="p-3.5">Service Listing</th>
                <th className="p-3.5">Provider</th>
                <th className="p-3.5">Report Flags</th>
                <th className="p-3.5">Availability</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0f2444]/60">
              {services.map((s) => (
                <tr key={s.id} className="hover:bg-zinc-900/30">
                  <td className="p-3.5 font-semibold text-zinc-200">
                    <div>
                      <div className="font-sans font-bold text-white text-xs">{s.title}</div>
                      <span className="text-[10px] text-zinc-400 font-mono">{s.category} • {s.price} CRD</span>
                    </div>
                  </td>
                  <td className="p-3.5 text-zinc-350 font-sans">{s.provider_name}</td>
                  <td className="p-3.5">
                    <span className={`inline-block rounded px-1.5 py-0.5 font-mono text-[9px] font-black uppercase ${
                      s.flags_count > 0 ? 'bg-red-500/20 text-red-400' : 'bg-zinc-850 text-zinc-500'
                    }`}>
                      {s.flags_count} flags
                    </span>
                  </td>
                  <td className="p-3.5">
                    <span className={`rounded px-2 py-0.5 text-[9px] font-mono uppercase font-black ${
                      s.availability_status === 'available' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                    }`}>
                      {s.availability_status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-2">
                    <button
                      onClick={() => handleModerate(s.id, s.availability_status === 'available' ? 'unavailable' : 'available', false)}
                      className="rounded border border-zinc-800 bg-[#09090b] px-2.5 py-1 text-[10px] text-zinc-300 hover:bg-teal-600 hover:text-white transition font-mono uppercase"
                    >
                      Toggle Lock
                    </button>
                    {s.flags_count > 0 && (
                      <button
                        onClick={() => handleModerate(s.id, 'available', true)}
                        className="rounded bg-emerald-500/20 text-emerald-400 px-2.5 py-1 text-[10px] font-black hover:bg-emerald-500/30 font-mono uppercase"
                      >
                        Clear Flags
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* User banning & Audit logs */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: User suspension */}
        <div className="rounded-xl border border-zinc-800 bg-[#0c0c0e]/60 p-5 space-y-4 shadow">
          <h3 className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest font-black">
            Banning & Suspension Vault
          </h3>
          <p className="font-sans text-xs text-zinc-400 leading-relaxed">
            Select a target user to strip of credentials. Suspended users will be forced back to Level 1 (Guest) permissions and all active listings locked.
          </p>

          <button
            onClick={() => setShowBanModal(true)}
            className="w-full rounded-lg bg-red-500/10 border border-red-500/20 py-2.5 font-sans text-xs font-bold text-red-400 hover:bg-red-500/20 flex items-center justify-center gap-1.5"
          >
            <Ban className="h-4 w-4" /> Trigger Administrative Ban
          </button>
        </div>

        {/* Right: Security Audit log */}
        <div className="lg:col-span-2 rounded-xl border border-zinc-800 bg-[#0c0c0e]/60 p-5 space-y-4 shadow">
          <h3 className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest font-black flex items-center gap-1.5">
            <FileClock className="h-4 w-4 text-teal-400" /> Platform Security Audit Trail (Immutable)
          </h3>
          <div className="max-h-72 overflow-y-auto rounded-lg border border-zinc-800 divide-y divide-zinc-800/60">
            {adminLogs.slice().reverse().map((l) => (
              <div key={l.id} className="p-3.5 text-left text-xs leading-relaxed hover:bg-zinc-900/30">
                <div className="flex justify-between font-mono text-[9px] text-zinc-500 uppercase">
                  <span>Admin: {l.admin_name} ({l.action})</span>
                  <span>{new Date(l.created_at).toLocaleString()}</span>
                </div>
                <p className="mt-1 font-sans text-zinc-300 font-medium">{l.details}</p>
                <div className="font-mono text-[8px] text-zinc-500 mt-1">Target Account ID: {l.target_id}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ban user modal popup */}
      {showBanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-[#0c0c0e] p-6 shadow-2xl text-left">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <h3 className="font-sans text-base font-bold text-white flex items-center gap-2">
                <Ban className="h-5 w-5 text-red-500" /> Administrative Ban User
              </h3>
              <button
                onClick={() => setShowBanModal(false)}
                className="rounded-lg p-1 text-zinc-450 hover:text-white text-lg"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleBan} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
                  Select Target User Profile
                </label>
                <select
                  required
                  value={banningUserId}
                  onChange={(e) => setBanningUserId(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-[#020813] px-3.5 py-2.5 font-sans text-xs text-white focus:border-red-800 focus:outline-none"
                >
                  <option value="">-- Choose User Account --</option>
                  <option value="user-provider-1">Alex Rivera (alex@northbridge.io)</option>
                  <option value="user-provider-2">Elena Rostova (elena@forensics.org)</option>
                  <option value="user-buyer-1">Sarah Chen (client@northbridge.io)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
                  Suspension Reason Statement
                </label>
                <textarea
                  required
                  rows={3}
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  placeholder="Repeated violation of security audit requirements or fraudulent escrow actions..."
                  className="w-full rounded-lg border border-zinc-800 bg-[#020813] px-3.5 py-2.5 font-sans text-xs text-white placeholder-zinc-500 focus:border-red-800 focus:outline-none"
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowBanModal(false)}
                  className="rounded-lg border border-zinc-800 px-4 py-2 font-sans text-xs font-semibold text-zinc-300 hover:bg-[#020813]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-red-600 px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-white hover:bg-red-700"
                >
                  Execute Ban
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
