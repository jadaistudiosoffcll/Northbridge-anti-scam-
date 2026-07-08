import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Search, 
  ThumbsUp, 
  TrendingUp, 
  ChevronDown, 
  ChevronUp, 
  CheckCircle2, 
  Clock, 
  Globe, 
  Plus, 
  AlertOctagon,
  Bell,
  HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ScamAlertWidget() {
  const { 
    scamAlerts, 
    fetchScamAlerts, 
    upvoteScamAlert, 
    user,
    submitAnonymousReport 
  } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expandedAlertId, setExpandedAlertId] = useState<string | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportTitle, setReportTitle] = useState('');
  const [reportCategory, setReportCategory] = useState('AI Engineering');
  const [reportDesc, setReportDesc] = useState('');
  const [reportScammer, setReportScammer] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchScamAlerts();
  }, []);

  const handleUpvote = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await upvoteScamAlert(id);
  };

  const categories = ['All', 'AI Engineering', 'Smart Contracts', 'Infrastructure', 'Incident Reporting', 'Legal Advice'];

  const filteredAlerts = scamAlerts.filter(alert => {
    const matchesSearch = alert.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          alert.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || alert.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Calculate Threat Score based on severity and upvotes
  const activeCriticalCount = scamAlerts.filter(a => a.severity === 'critical').length;
  const activeHighCount = scamAlerts.filter(a => a.severity === 'high').length;
  const totalReportsCount = scamAlerts.reduce((acc, curr) => acc + (curr.reports_count || 1), 0);
  
  let overallThreatLevel: 'low' | 'medium' | 'high' | 'critical' = 'medium';
  let gaugePercentage = 45;
  let threatColor = 'text-yellow-500 border-yellow-500/20 bg-yellow-500/10';
  let threatBg = 'from-yellow-500/20 to-transparent';

  if (activeCriticalCount > 0) {
    overallThreatLevel = 'critical';
    gaugePercentage = 95;
    threatColor = 'text-red-500 border-red-500/30 bg-red-500/10';
    threatBg = 'from-red-500/35 to-transparent';
  } else if (activeHighCount > 1 || totalReportsCount > 70) {
    overallThreatLevel = 'high';
    gaugePercentage = 78;
    threatColor = 'text-orange-500 border-orange-500/30 bg-orange-500/10';
    threatBg = 'from-orange-500/30 to-transparent';
  } else if (totalReportsCount < 20) {
    overallThreatLevel = 'low';
    gaugePercentage = 22;
    threatColor = 'text-teal-500 border-teal-500/20 bg-teal-500/10';
    threatBg = 'from-teal-500/20 to-transparent';
  }

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTitle || !reportDesc) return;
    setSubmitting(true);
    try {
      const payload = {
        scam_title: reportTitle,
        category: reportCategory,
        description: reportDesc,
        scammer_details: reportScammer,
        date_encountered: new Date().toISOString().split('T')[0]
      };
      const ok = await submitAnonymousReport(payload);
      if (ok) {
        setSubmitSuccess(true);
        setReportTitle('');
        setReportDesc('');
        setReportScammer('');
        setTimeout(() => {
          setSubmitSuccess(false);
          setShowReportModal(false);
        }, 3500);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="scam-alert-dashboard-container" className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      {/* LEFT: THREAT GAUGE & SUBMISSION BUTTON */}
      <div id="threat-gauge-panel" className="lg:col-span-1 bg-slate-900/90 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden backdrop-blur-md">
        {/* Glow ambient background based on level */}
        <div className={`absolute top-0 right-0 w-48 h-48 bg-gradient-radial ${threatBg} rounded-full blur-3xl opacity-50 -mr-12 -mt-12 pointer-events-none`} />

        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-sans font-medium text-slate-100 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-teal-400" />
              Threat Sentinel Engine
            </h3>
            <span className="font-mono text-xs text-slate-400">v2.6.4</span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed mb-6">
            Analyzing global fraud telemetry, phishing patterns, ledger transactions, and verified reports submitted by Northbridge investigators.
          </p>

          {/* Interactive dial gauge */}
          <div className="relative w-full max-w-[200px] mx-auto aspect-square flex flex-col items-center justify-center mb-6">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              {/* Back Circle */}
              <circle 
                cx="50" 
                cy="50" 
                r="40" 
                className="stroke-slate-800" 
                strokeWidth="8" 
                fill="transparent" 
              />
              {/* Threat Gauge Meter */}
              <circle 
                cx="50" 
                cy="50" 
                r="40" 
                className={`transition-all duration-1000 ease-out ${
                  overallThreatLevel === 'critical' ? 'stroke-red-500' :
                  overallThreatLevel === 'high' ? 'stroke-orange-500' :
                  overallThreatLevel === 'medium' ? 'stroke-yellow-500' : 'stroke-teal-500'
                }`} 
                strokeWidth="8" 
                fill="transparent" 
                strokeDasharray="251.2"
                strokeDashoffset={251.2 - (251.2 * gaugePercentage) / 100}
                strokeLinecap="round"
              />
            </svg>

            {/* Dial Center text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-sans text-xs tracking-wider text-slate-400 uppercase">Risk Level</span>
              <span className={`font-sans font-bold text-2xl tracking-tight uppercase ${
                overallThreatLevel === 'critical' ? 'text-red-500 animate-pulse' :
                overallThreatLevel === 'high' ? 'text-orange-500' :
                overallThreatLevel === 'medium' ? 'text-yellow-500' : 'text-teal-400'
              }`}>
                {overallThreatLevel}
              </span>
              <span className="font-mono text-[10px] text-slate-400 mt-0.5">{gaugePercentage}% Severity</span>
            </div>
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex justify-between items-center bg-slate-950/50 px-3 py-2 rounded-lg border border-slate-800/40">
              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                <AlertOctagon className="w-3.5 h-3.5 text-red-500" />
                Critical Threat Vectors
              </span>
              <span className="font-mono text-xs font-semibold text-red-500">{activeCriticalCount}</span>
            </div>
            <div className="flex justify-between items-center bg-slate-950/50 px-3 py-2 rounded-lg border border-slate-800/40">
              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-orange-500" />
                High Severity Vectors
              </span>
              <span className="font-mono text-xs font-semibold text-orange-500">{activeHighCount}</span>
            </div>
            <div className="flex justify-between items-center bg-slate-950/50 px-3 py-2 rounded-lg border border-slate-800/40">
              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-teal-400" />
                Active Telemetry Feeds
              </span>
              <span className="font-mono text-xs font-semibold text-teal-400">{scamAlerts.length} Sources</span>
            </div>
          </div>
        </div>

        <button 
          id="btn-report-scam-modal"
          onClick={() => setShowReportModal(true)}
          className="w-full mt-4 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-sans font-medium text-sm py-2.5 px-4 rounded-xl shadow-lg transition-all duration-300 flex items-center justify-center gap-2 border border-red-500/20 active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Report Anonymous Incident
        </button>
      </div>

      {/* RIGHT 2 COLS: SCAM ALERT FEED AND FILTER */}
      <div id="alerts-feed-panel" className="lg:col-span-2 bg-slate-900/90 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between backdrop-blur-md">
        <div>
          {/* HEADER SECTION */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-sans font-medium text-slate-100 text-lg flex items-center gap-2">
                <Bell className="w-5 h-5 text-red-500 animate-bounce" />
                Trending Scam Threat Stream
              </h2>
              <p className="text-xs text-slate-400">Live indicators based on reported cybersecurity fraud cases.</p>
            </div>

            {/* SEARCH */}
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input 
                id="search-scams"
                type="text"
                placeholder="Search cyber threats..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 text-slate-200 pl-9 pr-4 py-2 rounded-xl text-xs focus:outline-none focus:border-teal-500 placeholder-slate-500 transition-all"
              />
            </div>
          </div>

          {/* CATEGORY TABS */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-4 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-sans font-medium transition-all whitespace-nowrap border ${
                  selectedCategory === cat 
                    ? 'bg-teal-500/10 border-teal-500/30 text-teal-400' 
                    : 'bg-slate-950/50 border-slate-800/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* FEED CONTAINER */}
          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
            <AnimatePresence mode="popLayout">
              {filteredAlerts.length === 0 ? (
                <div className="text-center py-12 bg-slate-950/30 rounded-xl border border-slate-800/40">
                  <ShieldAlert className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                  <p className="text-xs text-slate-400">No active threat listings match your current filters.</p>
                </div>
              ) : (
                filteredAlerts.map(alert => {
                  const isExpanded = expandedAlertId === alert.id;
                  
                  // Style configurations based on severity
                  const badgeStyles = 
                    alert.severity === 'critical' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                    alert.severity === 'high' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                    alert.severity === 'medium' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' :
                    'bg-teal-500/10 text-teal-400 border-teal-500/20';

                  return (
                    <motion.div
                      id={`scam-card-${alert.id}`}
                      key={alert.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      onClick={() => setExpandedAlertId(isExpanded ? null : alert.id)}
                      className={`border rounded-xl p-4 cursor-pointer transition-all ${
                        isExpanded 
                          ? 'bg-slate-950/90 border-slate-700/80 shadow-md' 
                          : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-950/70 hover:border-slate-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`text-[9px] px-2 py-0.5 rounded-full font-mono font-medium border uppercase tracking-wider ${badgeStyles}`}>
                              {alert.severity}
                            </span>
                            <span className="text-[10px] text-slate-400 font-sans font-medium uppercase tracking-wider bg-slate-900 border border-slate-800/60 px-2 py-0.5 rounded">
                              {alert.category}
                            </span>
                          </div>

                          <h4 className="font-sans font-medium text-slate-200 text-sm tracking-tight pt-1">
                            {alert.title}
                          </h4>
                        </div>

                        {/* UPVOTE & ARROW ACTIONS */}
                        <div className="flex items-center gap-2">
                          <button
                            id={`btn-upvote-${alert.id}`}
                            onClick={(e) => handleUpvote(alert.id, e)}
                            className="flex items-center gap-1 bg-slate-900 border border-slate-800/60 hover:bg-slate-850 hover:border-slate-700 hover:text-teal-400 text-slate-400 px-2 py-1 rounded-lg text-[10px] transition-all"
                          >
                            <ThumbsUp className="w-3 h-3" />
                            <span>{alert.upvotes || 0}</span>
                          </button>
                          
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-slate-400" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-400" />
                          )}
                        </div>
                      </div>

                      {/* COLLAPSIBLE DETAILS */}
                      {isExpanded && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-4 pt-3 border-t border-slate-800/80 space-y-3 cursor-default"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {alert.description}
                          </p>

                          {/* SYSTEM RECOMMENDATIONS */}
                          <div className="bg-slate-900/60 border border-slate-800/50 rounded-lg p-3">
                            <h5 className="text-[10px] uppercase font-mono tracking-wider text-teal-400 font-semibold mb-2 flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
                              Expert Mitigation Checklist:
                            </h5>
                            <ul className="space-y-1.5">
                              {alert.severity === 'critical' ? (
                                <>
                                  <li className="text-xs text-slate-400 flex items-start gap-1.5">
                                    <span className="text-red-500 font-bold mt-0.5">•</span>
                                    <span>Initiate immediate vocal code words or multi-channel approval for any wire transfer requested via audio call.</span>
                                  </li>
                                  <li className="text-xs text-slate-400 flex items-start gap-1.5">
                                    <span className="text-red-500 font-bold mt-0.5">•</span>
                                    <span>Quarantine inbound communications displaying suspect source headers or unusual execution deadlines.</span>
                                  </li>
                                </>
                              ) : alert.severity === 'high' ? (
                                <>
                                  <li className="text-xs text-slate-400 flex items-start gap-1.5">
                                    <span className="text-orange-500 font-bold mt-0.5">•</span>
                                    <span>Do NOT input seed phrases, credential secrets or private passwords into any browser interfaces whatsoever.</span>
                                  </li>
                                  <li className="text-xs text-slate-400 flex items-start gap-1.5">
                                    <span className="text-orange-500 font-bold mt-0.5">•</span>
                                    <span>Audit npm/github build actions and avoid compiling external files received from third-party recruitment avenues.</span>
                                  </li>
                                </>
                              ) : (
                                <>
                                  <li className="text-xs text-slate-400 flex items-start gap-1.5">
                                    <span className="text-yellow-500 font-bold mt-0.5">•</span>
                                    <span>Double check reporting URIs before committing funds or transmitting personally identifying identification files.</span>
                                  </li>
                                  <li className="text-xs text-slate-400 flex items-start gap-1.5">
                                    <span className="text-yellow-500 font-bold mt-0.5">•</span>
                                    <span>Enable hardware-level security keys (FIDO2) on primary communication assets to block session harvests.</span>
                                  </li>
                                </>
                              )}
                            </ul>
                          </div>

                          {/* AUDIT META */}
                          <div className="flex flex-wrap items-center gap-4 text-[10px] text-slate-500 font-mono">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Reported: {new Date(alert.created_at).toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <Globe className="w-3 h-3" />
                              Risk Scope: High/Global
                            </span>
                            <span className="flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3 text-amber-500/80" />
                              Reports Triggered: {alert.reports_count || 12}
                            </span>
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-800/40 flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <span>Telemetry Stream Active</span>
          <span>Settle smart contracts securely on Northbridge.</span>
        </div>
      </div>

      {/* REPORT SCAM MODAL */}
      <AnimatePresence>
        {showReportModal && (
          <div id="anonymous-report-modal" className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-600 via-amber-500 to-teal-400" />
              
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-sans font-medium text-slate-100 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-red-500" />
                  File Secure Anonymous Threat Incident
                </h3>
                <button 
                  id="btn-close-report-modal"
                  onClick={() => setShowReportModal(false)}
                  className="text-slate-400 hover:text-slate-200 transition-colors p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {submitSuccess ? (
                <div className="text-center py-12 space-y-4">
                  <div className="w-16 h-16 bg-teal-500/10 border border-teal-500/20 text-teal-400 rounded-full flex items-center justify-center mx-auto mb-2">
                    <CheckCircle2 className="w-8 h-8 animate-pulse" />
                  </div>
                  <h4 className="font-sans font-medium text-slate-100">Threat Broadcast Received!</h4>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                    Thank you. Your threat details are securely cached. Our lead investigator (Depiver) will review the telemetry to map potential links and protect the platform.
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono">
                    Session S-2026 Secured. Initializing cryptographic anonymization...
                  </p>
                </div>
              ) : (
                <form onSubmit={handleReportSubmit} className="space-y-4">
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Your details are stripped and filtered. To unlock complete evidentiary tracing or schedule a consult with a digital forensics provider, please register or login first.
                  </p>

                  <div className="space-y-1">
                    <label className="text-[11px] font-sans font-medium text-slate-300">Scam/Threat Name *</label>
                    <input 
                      id="input-scam-title"
                      type="text"
                      required
                      placeholder="e.g., WhatsApp Crypto Recovery Agent Promo"
                      value={reportTitle}
                      onChange={(e) => setReportTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-red-500 transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[11px] font-sans font-medium text-slate-300">Incident Category</label>
                      <select 
                        id="select-scam-category"
                        value={reportCategory}
                        onChange={(e) => setReportCategory(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-red-500 transition-colors"
                      >
                        <option value="AI Engineering">AI Engineering</option>
                        <option value="Smart Contracts">Smart Contracts</option>
                        <option value="Infrastructure">Infrastructure</option>
                        <option value="Incident Reporting">Incident Reporting</option>
                        <option value="Legal Advice">Legal Advice</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-sans font-medium text-slate-300">Scammer Details / Web Link</label>
                      <input 
                        id="input-scam-details"
                        type="text"
                        placeholder="e.g., @tg_handle, fake_site.io, wallet address"
                        value={reportScammer}
                        onChange={(e) => setReportScammer(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-red-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-sans font-medium text-slate-300">Detailed Description *</label>
                    <textarea 
                      id="input-scam-desc"
                      required
                      rows={4}
                      placeholder="Describe exactly what they said, payment methods requested, wallet addresses, and warning signs..."
                      value={reportDesc}
                      onChange={(e) => setReportDesc(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-red-500 transition-colors resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-[10px] text-slate-500 font-mono">
                    <span>IP MASKED: true</span>
                    <span>Symmetric Telemetry Encryption</span>
                  </div>

                  <div className="flex justify-end gap-3">
                    <button
                      id="btn-cancel-report"
                      type="button"
                      onClick={() => setShowReportModal(false)}
                      className="bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 font-sans font-medium text-xs px-4 py-2 rounded-xl transition-all"
                    >
                      Discard
                    </button>
                    <button
                      id="btn-submit-report"
                      type="submit"
                      disabled={submitting}
                      className="bg-red-600 hover:bg-red-500 text-white font-sans font-medium text-xs px-5 py-2 rounded-xl shadow-lg transition-all active:scale-95 disabled:opacity-50"
                    >
                      {submitting ? 'Transmitting...' : 'Dispatch Threat Tip'}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Simple Helper X close icon
function X({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
