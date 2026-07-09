import React, { useEffect, useState } from 'react';
import { useAppStore } from './store';
import Navigation from './components/Navigation';
import ServiceCard from './components/ServiceCard';
import BookingModal from './components/BookingModal';
import ChatSection from './components/ChatSection';
import AdminPanel from './components/AdminPanel';
import CreateService from './components/CreateService';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import ServiceDetailModal from './components/ServiceDetailModal';
import ProfileView from './components/ProfileView';
import { Service } from './types';
import { Search, Compass, Briefcase, ChevronRight, MessageSquare, Info, Sparkles, AlertCircle, X } from 'lucide-react';
import ScamAlertWidget from './components/ScamAlertWidget';
import OnboardingTour from './components/OnboardingTour';

export default function App() {
  const {
    user,
    setAuth,
    services,
    fetchServices,
    bookings,
    fetchBookings,
    activeView,
    setActiveView,
    selectedBookingId,
    setSelectedBookingId,
    fetchConfig,
    configStatus,
    scamAlerts,
    fetchScamAlerts,
    urgentAlert,
    fetchUrgentAlert
  } = useAppStore();

  // State managers
  const [preAuthView, setPreAuthView] = useState<'landing' | 'auth'>('landing');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [dismissedUrgentBanner, setDismissedUrgentBanner] = useState(false);
  
  // Modal tracking states
  const [selectedServiceForDetail, setSelectedServiceForDetail] = useState<Service | null>(null);
  const [selectedServiceForBook, setSelectedServiceForBook] = useState<Service | null>(null);

  useEffect(() => {
    fetchConfig();
    fetchScamAlerts();
    fetchUrgentAlert();
    
    // Check auto authentication in sandbox
    const token = localStorage.getItem('nexus_token');
    const autoLogin = async () => {
      if (!token) {
        // Leave in landing page if no token (no fetchServices for guest)
        return;
      }
      try {
        const res = await fetch('/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) {
          setAuth(data.user, token);
          fetchServices();
          fetchBookings();
        } else {
          // If token stale, clear and let browse anonymously
          localStorage.removeItem('nexus_token');
        }
      } catch (err) {
        console.error('Auto login error:', err);
      }
    };
    autoLogin();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchServices(search, selectedCategory);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    fetchServices(search, category);
  };

  const activeBooking = bookings.find(b => b.id === selectedBookingId);
  const categories = ['All', 'Smart Contracts', 'AI Engineering', 'UI/UX Design', 'Infrastructure'];

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 selection:bg-zinc-800 selection:text-zinc-100">
      {user ? (
        <>
          {/* Authenticated Application with Sidebar Navigation */}
          <Navigation />

          <main className="mx-auto max-w-7xl px-4 pb-24 pt-4 sm:px-6 md:pl-72">
            
            {/* Global Urgent Threat Intelligence Broadcast Banner */}
            {urgentAlert && urgentAlert.is_active && !dismissedUrgentBanner && (
              <div className="mb-6 overflow-hidden rounded-2xl border border-red-500/30 bg-red-500/10 p-3.5 flex items-center justify-between gap-4 text-left shadow-lg shadow-red-500/5">
                <div className="flex items-center gap-3">
                  <span className="relative flex h-3 w-3 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                  </span>
                  <div className="flex-1">
                    <span className="font-mono text-[9px] font-black text-red-400 uppercase tracking-widest block">CRITICAL SEC INTEL ALERT</span>
                    <span className="font-sans text-xs text-red-200 leading-snug">{urgentAlert.message}</span>
                  </div>
                </div>
                <button 
                  onClick={() => setDismissedUrgentBanner(true)}
                  className="rounded-lg p-1 text-red-400/60 hover:bg-red-500/20 hover:text-red-200 transition shrink-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Sandbox environment notice */}
            {configStatus && (
              <div className="mb-6 rounded-2xl border border-zinc-800 bg-[#0c0c0e]/60 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-left">
                <div className="flex items-center gap-2.5 text-xs">
                  <Info className="h-4 w-4 text-zinc-400 shrink-0" />
                  <span className="text-zinc-300">
                    {configStatus.message}{' '}
                    <span className="text-zinc-400 font-mono text-[10px] uppercase tracking-wider bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800">
                      Safe Sandbox Mode
                    </span>
                  </span>
                </div>
                <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest shrink-0 flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 text-blue-400 animate-pulse" /> Live Settlement Enabled
                </div>
              </div>
            )}

            {/* View Switcher Router */}
            {activeView === 'marketplace' && (
              <div className="space-y-8 text-left">
                {/* Full-width Scam Alert Dashboard Widget */}
                <ScamAlertWidget />

                {/* Services Catalog Section */}
                <div className="space-y-6 pt-4 border-t border-zinc-800/40">
                  <div className="flex flex-col gap-1">
                    <h3 className="font-sans text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                      <Compass className="h-4 w-4 text-[#1A7A7A]" />
                      Verified Incident Response & Protection Marketplace
                    </h3>
                    <p className="text-xs text-zinc-400">Deploy verified specialists to secure your accounts, audit contracts, and recover assets.</p>
                  </div>

                  {/* Search Bar / Category Filter */}
                  <div className="flex flex-col gap-4 md:flex-row md:items-center justify-between">
                    <form onSubmit={handleSearch} className="flex flex-1 max-w-lg gap-2">
                      <div className="relative flex-1">
                        <Search className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
                        <input
                          type="text"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Search smart audits, model training, gas saving..."
                          className="w-full rounded-xl border border-zinc-800 bg-[#0c0c0e] py-2.5 pl-10 pr-4 font-sans text-xs text-zinc-100 placeholder-zinc-500 focus:border-zinc-700 focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        className="rounded-xl bg-[#0c0c0e] border border-zinc-800 px-4 text-xs font-semibold hover:bg-zinc-800/50 text-zinc-300"
                      >
                        Search
                      </button>
                    </form>

                    {/* Categories Pills */}
                    <div className="flex flex-wrap gap-1.5 justify-start">
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => handleCategoryChange(cat)}
                          className={`rounded-xl px-3 py-1.5 font-sans text-xs font-semibold border transition ${
                            selectedCategory === cat
                              ? 'bg-[#1A7A7A]/20 border-[#1A7A7A]/40 text-[#1A7A7A]'
                              : 'bg-[#0c0c0e] border-zinc-800/60 text-zinc-400 hover:bg-[#1A7A7A]/10 hover:text-zinc-200'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Services Grid */}
                  {services.length === 0 ? (
                    <div className="rounded-3xl border border-zinc-800 bg-[#0c0c0e]/30 py-20 text-center space-y-3">
                      <Compass className="mx-auto h-12 w-12 text-zinc-650 animate-spin" style={{ animationDuration: '6s' }} />
                      <h3 className="font-sans text-sm font-bold text-zinc-300">No Services Found</h3>
                      <p className="font-sans text-xs text-zinc-500 max-w-sm mx-auto">Try typing another query or selecting different categories.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {services.map((s) => (
                        <ServiceCard
                          key={s.id}
                          service={s}
                          onBookClick={(srv) => setSelectedServiceForDetail(srv)} // Open detailed page view first
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeView === 'bookings' && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3 text-left">
                
                {/* Bookings List Left Side */}
                <div className="md:col-span-1 space-y-3">
                  <h3 className="font-sans text-sm font-black text-white flex items-center gap-1.5">
                    <Briefcase className="h-4 w-4 text-blue-500" /> Active Contracts Ledger
                  </h3>

                  {bookings.length === 0 ? (
                    <div className="rounded-2xl border border-zinc-800 bg-[#0c0c0e]/40 p-8 text-center text-zinc-500 text-xs">
                      No active contract bookings registered.
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-[70vh] overflow-y-auto pr-1">
                      {bookings.map((b) => {
                        const isSelected = b.id === selectedBookingId;
                        return (
                          <button
                            key={b.id}
                            onClick={() => {
                              setSelectedBookingId(b.id);
                              // Trigger mark as read in store
                              const store = useAppStore.getState();
                              store.markMessagesRead(b.id);
                            }}
                            className={`w-full rounded-2xl border text-left p-4 transition-all ${
                              isSelected
                                ? 'bg-zinc-800 border-zinc-700 shadow-md'
                                : 'bg-[#0c0c0e]/60 border-zinc-900 hover:bg-[#0c0c0e]'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="font-mono text-[8px] text-zinc-500 uppercase tracking-widest">
                                ID: {b.id.toUpperCase()}
                              </span>
                              <span className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${
                                b.status === 'requested'
                                  ? 'bg-amber-500/10 text-amber-400'
                                  : b.status === 'in_progress'
                                  ? 'bg-blue-500/10 text-blue-400'
                                  : b.released_at
                                  ? 'bg-emerald-500/10 text-emerald-400'
                                  : 'bg-purple-500/10 text-purple-400'
                              }`}>
                                {b.status === 'in_progress' ? 'active' : b.status}
                              </span>
                            </div>

                            <h4 className="font-sans text-xs font-bold text-white line-clamp-1">{b.service_title}</h4>
                            
                            <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-400 border-t border-zinc-800 pt-2.5">
                              <span>Rate: {b.price} CRD</span>
                              <span className="flex items-center gap-1 font-semibold text-zinc-200">
                                Open Chat <ChevronRight className="h-3 w-3" />
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Active Chat/Workroom Right Side */}
                <div className="md:col-span-2">
                  {activeBooking ? (
                    <ChatSection
                      booking={activeBooking}
                      onBackClick={() => setSelectedBookingId(null)}
                    />
                  ) : (
                    <div className="hidden h-[60vh] flex-col items-center justify-center rounded-3xl border border-zinc-800 bg-[#0c0c0e]/30 text-zinc-500 gap-3 md:flex">
                      <MessageSquare className="h-10 w-10 text-zinc-700" />
                      <span className="font-sans text-xs">Select a contract from the left ledger to open its smart settlement workroom.</span>
                    </div>
                  )}
                </div>

              </div>
            )}

            {activeView === 'create-service' && <CreateService />}

            {activeView === 'profile' && <ProfileView />}

            {activeView === 'admin' && <AdminPanel />}
          </main>
        </>
      ) : (
        /* VISITOR VISUAL HOME (PRE-AUTH EXPERIENCES) */
        preAuthView === 'landing' ? (
          <LandingPage
            services={services}
            onGetStarted={() => setPreAuthView('auth')}
            onLogin={() => setPreAuthView('auth')}
            onBrowseServices={(searchQuery, category) => {
              if (searchQuery) setSearch(searchQuery);
              if (category) setSelectedCategory(category);
              setPreAuthView('auth');
            }}
          />
        ) : (
          <AuthPage
            onLoginSuccess={(usr, tok) => {
              setAuth(usr, tok);
              fetchServices();
              fetchBookings();
              if (usr.role_level >= 4) {
                setActiveView('admin');
              } else {
                setActiveView('marketplace');
              }
            }}
            onBackToHome={() => setPreAuthView('landing')}
          />
        )
      )}

      {/* SERVICE DETAIL POPUP PAGE OVERLAY */}
      {selectedServiceForDetail && (
        <ServiceDetailModal
          service={selectedServiceForDetail}
          onClose={() => setSelectedServiceForDetail(null)}
          onBookClick={(srv) => {
            setSelectedServiceForDetail(null);
            setSelectedServiceForBook(srv);
          }}
        />
      )}

      {/* CHECKOUT MODAL POPUP */}
      {selectedServiceForBook && (
        <BookingModal
          service={selectedServiceForBook}
          onClose={() => setSelectedServiceForBook(null)}
          onSuccess={() => {
            setSelectedServiceForBook(null);
            setActiveView('bookings');
          }}
        />
      )}

      {/* ONBOARDING TOUR FOR FIRST LOGIN */}
      <OnboardingTour />
    </div>
  );
}
