import React, { useState } from 'react';
import { Service } from '../types';
import { useAppStore } from '../store';
import { getServiceTrustMetrics } from './ServiceCard';
import { 
  Star, ShieldCheck, Clock, User, Check, X, Calendar as CalendarIcon, 
  ChevronDown, ChevronRight, MessageSquare, CreditCard, Award, Sparkles,
  ArrowRight, ThumbsUp
} from 'lucide-react';

interface ServiceDetailModalProps {
  service: Service;
  onClose: () => void;
  onBookClick: (service: Service) => void;
}

export default function ServiceDetailModal({ service, onClose, onBookClick }: ServiceDetailModalProps) {
  const { user, setActiveView, bookings, setSelectedBookingId } = useAppStore();
  const [activeImage, setActiveImage] = useState(0);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [duration, setDuration] = useState(1);
  const [faqOpen, setFaqOpen] = useState<number | null>(null);
  const [helpfulRatings, setHelpfulRatings] = useState<Record<string, number>>({});
  const [sortReviews, setSortReviews] = useState('recent');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Multi-image mockup
  const images = [
    service.image_url,
    "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80"
  ];

  const timeSlots = ['09:00 AM', '11:00 AM', '02:00 PM', '04:00 PM'];

  // Base price, platform fee (10%), total computation
  const basePrice = service.price * duration;
  const platformFee = basePrice * 0.10;
  const totalPrice = basePrice + platformFee;

  const handleHelpfulClick = (reviewId: string) => {
    setHelpfulRatings(prev => ({
      ...prev,
      [reviewId]: (prev[reviewId] || 0) + 1
    }));
  };

  const handleContactProvider = async () => {
    // Automatically switch to bookings/chat if we find an active booking with this provider
    const existingContract = bookings.find(b => b.provider_id === service.provider_id);
    if (existingContract) {
      setSelectedBookingId(existingContract.id);
      setActiveView('bookings');
      onClose();
    } else {
      // Just set a status message that they should initiate a booking first to start a contract settlement workroom
      setStatusMsg(`To chat with ${service.provider_name}, please click 'Lock Escrow & Pay' to initialize a smart settlement workroom contract.`);
    }
  };

  const mockReviews = [
    {
      id: 'r-1',
      author: 'Alistair Thorne',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      stars: 5,
      date: 'June 28, 2026',
      title: 'Flawless execution and zero gas overhead',
      comment: 'Absolutely phenomenal auditor! They identified three high-risk vulnerabilities on our DeFi reentrancy lock and optimized gas costs by 22%. Unmatched tech precision.'
    },
    {
      id: 'r-2',
      author: 'Chloe Vance',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      stars: 5,
      date: 'May 14, 2026',
      title: 'Highly modular and documented designs',
      comment: 'Delivered an elegant, high-contrast dark theme dashboard with thorough responsive styles. Highly recommend for any Web3 or modern interface projects.'
    }
  ];

  const serviceFaqs = [
    {
      q: "What credentials do you hold for this work?",
      a: "I have over 6 years of core systems auditing experience, with formal certifications from top-tier security networks. All my work is checked with automated symbolic verifiers."
    },
    {
      q: "What if we need post-delivery revisions?",
      a: "The smart escrow contract includes 48 hours of post-delivery support for security patches or styling corrections to ensure total client satisfaction."
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 overflow-y-auto">
      <div className="w-full max-w-5xl rounded-3xl border border-zinc-800 bg-[#09090b] shadow-2xl relative flex flex-col max-h-[92vh] overflow-hidden text-left">
        
        {/* Absolute header buttons */}
        <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
          <button
            onClick={onClose}
            className="rounded-xl border border-zinc-800 bg-[#0c0c0e]/90 p-2.5 text-zinc-400 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Container */}
        <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8">
          
          {/* Header titles */}
          <div className="space-y-2 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border border-blue-500/30 bg-blue-500/10 text-[9px] font-mono font-bold uppercase tracking-widest text-blue-400">
              <Award className="h-3 w-3" /> VERIFIED MARKETPLACE OFFER
            </span>
            <h1 className="text-xl md:text-3xl font-extrabold text-white tracking-tight">
              {service.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
              <span className="bg-zinc-900 border border-zinc-800 px-2.5 py-0.5 rounded font-mono uppercase text-[9px] font-bold text-zinc-300">
                {service.category}
              </span>
              {(() => {
                const metrics = getServiceTrustMetrics(service.id);
                return (
                  <div className="flex items-center text-amber-400 gap-1">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="text-white font-bold font-sans">{metrics.score.toFixed(1)}</span>
                    <span className="text-zinc-400">({metrics.jobs} completed cases)</span>
                  </div>
                );
              })()}
              <span>•</span>
              <span className="text-zinc-500">Listed on {new Date(service.created_at || '2026-01-01').toLocaleDateString()}</span>
            </div>
          </div>

          {/* Grid Layout: Left Content, Right Booking/Provider Sticky */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left side: Images, Description, reviews, FAQs */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* Image Carousel */}
              <div className="space-y-3">
                <div className="relative rounded-2xl overflow-hidden bg-black/40 border border-zinc-800 h-64 md:h-96">
                  <img 
                    src={images[activeImage]} 
                    alt={service.title}
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Category overlay banner */}
                  <span className="absolute bottom-4 left-4 rounded-xl border border-blue-500/30 bg-black/60 px-3 py-1 font-mono text-[10px] font-bold text-blue-400 uppercase tracking-widest backdrop-blur-md">
                    Secured Escrow Vault Active
                  </span>
                </div>

                {/* Thumbnails */}
                <div className="flex gap-2">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(idx)}
                      className={`h-16 w-24 rounded-xl overflow-hidden border transition ${
                        activeImage === idx ? 'border-teal-500 scale-102 bg-zinc-900' : 'border-zinc-850 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="Thumbnail" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Description Section */}
              <div className="space-y-3 border-t border-zinc-850 pt-6">
                <h3 className="font-sans text-sm font-bold text-white uppercase tracking-wider font-mono text-[10px] text-zinc-500">
                  Service Description
                </h3>
                
                <p className={`font-sans text-xs md:text-sm text-zinc-300 leading-relaxed ${
                  isDescExpanded ? '' : 'line-clamp-4'
                }`}>
                  {service.description} This professional capability represents elite delivery standards. I will analyze, structure, and provide high-fidelity outcomes optimized for performance under absolute security clearance guidelines. 
                  All parameters will be verified prior to release. Includes clean code comments, architecture diagrams, and fully integrated test suites.
                </p>

                <button
                  onClick={() => setIsDescExpanded(!isDescExpanded)}
                  className="text-xs font-bold text-teal-400 hover:text-teal-300 transition"
                >
                  {isDescExpanded ? 'Read Less' : 'Read Full Description'}
                </button>
              </div>

              {/* What is included checklist */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-zinc-850 pt-6">
                <div className="space-y-3">
                  <h4 className="font-sans text-xs font-bold text-white uppercase tracking-wider font-mono text-[10px] text-zinc-500">
                    What's Included
                  </h4>
                  <ul className="space-y-2 text-xs text-zinc-400">
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-500 shrink-0" /> Full technical audit check logs
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-500 shrink-0" /> Formal specifications & formal verification report
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-500 shrink-0" /> Direct Slack/NEXUS settlement workroom communications
                    </li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <h4 className="font-sans text-xs font-bold text-white uppercase tracking-wider font-mono text-[10px] text-zinc-500">
                    Requirements from Client
                  </h4>
                  <ul className="space-y-2 text-xs text-zinc-400">
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-teal-500 shrink-0" /> Thorough source documentation
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-teal-500 shrink-0" /> Clearly defined milestone expectations
                    </li>
                  </ul>
                </div>
              </div>

              {/* Reviews Aggregation & Reviews Feed */}
              <div className="space-y-4 border-t border-zinc-850 pt-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h3 className="font-sans text-xs font-bold text-white uppercase tracking-wider font-mono text-[10px] text-zinc-500">
                    Client Escrow Reviews
                  </h3>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-400 font-mono">Sort by:</span>
                    <select 
                      value={sortReviews}
                      onChange={(e) => setSortReviews(e.target.value)}
                      className="rounded bg-zinc-900 border border-zinc-850 px-2 py-1 font-sans text-xs text-zinc-300 focus:outline-none"
                    >
                      <option value="recent">Most Recent</option>
                      <option value="helpful">Most Helpful</option>
                    </select>
                  </div>
                </div>

                {/* Ratings aggregation chart mockup */}
                <div className="rounded-2xl border border-zinc-850 bg-[#0c0c0e]/60 p-5 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                  <div className="text-center space-y-1">
                    <div className="text-4xl font-extrabold text-white">4.9★</div>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">Overall Escrow Score</p>
                    <div className="flex justify-center text-amber-400">
                      <Star className="h-3 w-3 fill-current" /><Star className="h-3 w-3 fill-current" /><Star className="h-3 w-3 fill-current" /><Star className="h-3 w-3 fill-current" /><Star className="h-3 w-3 fill-current" />
                    </div>
                  </div>

                  <div className="md:col-span-2 space-y-1.5">
                    {[
                      { star: '5★', pct: 'w-[95%]', val: '95%' },
                      { star: '4★', pct: 'w-[4%]', val: '4%' },
                      { star: '3★', pct: 'w-[1%]', val: '1%' },
                      { star: '2★', pct: 'w-[0%]', val: '0%' },
                      { star: '1★', pct: 'w-[0%]', val: '0%' }
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 text-xs text-zinc-500 font-mono">
                        <span className="w-5">{item.star}</span>
                        <div className="flex-1 h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                          <div className={`h-full bg-teal-500 rounded-full ${item.pct}`} />
                        </div>
                        <span className="w-8 text-right">{item.val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Reviews Feed */}
                <div className="space-y-4">
                  {mockReviews.map((rev) => (
                    <div key={rev.id} className="rounded-2xl border border-zinc-850 bg-[#0c0c0e]/30 p-4 space-y-3 text-left">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2.5">
                          <img src={rev.avatar} alt={rev.author} className="h-8 w-8 rounded-full border border-zinc-800" />
                          <div>
                            <h5 className="font-sans text-xs font-bold text-white">{rev.author}</h5>
                            <span className="font-mono text-[9px] text-zinc-500 uppercase">{rev.date} • Verified Purchase</span>
                          </div>
                        </div>

                        <div className="flex items-center text-amber-400">
                          {Array.from({ length: rev.stars }).map((_, i) => (
                            <Star key={i} className="h-3.5 w-3.5 fill-current" />
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <h6 className="font-sans text-xs font-bold text-zinc-200">{rev.title}</h6>
                        <p className="font-sans text-xs text-zinc-400 leading-relaxed">{rev.comment}</p>
                      </div>

                      <div className="flex items-center gap-1.5 pt-1.5 border-t border-zinc-850/40">
                        <button
                          onClick={() => handleHelpfulClick(rev.id)}
                          className="flex items-center gap-1 text-[10px] text-zinc-500 hover:text-zinc-300 transition"
                        >
                          <ThumbsUp className="h-3 w-3" /> Helpful ({helpfulRatings[rev.id] || 0})
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

              </div>

              {/* FAQs accordion */}
              <div className="space-y-3 border-t border-zinc-850 pt-6">
                <h3 className="font-sans text-xs font-bold text-white uppercase tracking-wider font-mono text-[10px] text-zinc-500 mb-2">
                  Frequently Asked Questions
                </h3>

                <div className="space-y-2">
                  {serviceFaqs.map((faq, idx) => {
                    const isOpen = faqOpen === idx;
                    return (
                      <div key={idx} className="rounded-xl border border-zinc-850 bg-zinc-900/10">
                        <button
                          onClick={() => setFaqOpen(isOpen ? null : idx)}
                          className="w-full flex items-center justify-between p-4 text-xs font-bold text-zinc-200 focus:outline-none"
                        >
                          <span>{faq.q}</span>
                          <span>{isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}</span>
                        </button>
                        {isOpen && (
                          <div className="px-4 pb-4 text-xs text-zinc-400 leading-relaxed border-t border-zinc-850/40 pt-2">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Right side: Sticky Provider & Booking Settings */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Sticky Provider Widget Card */}
              <div className="rounded-2xl border border-zinc-800 bg-[#0c0c0e] p-5 text-left space-y-4">
                <div className="flex items-center gap-3">
                  <img 
                    src={service.provider_avatar} 
                    alt={service.provider_name}
                    className="h-12 w-12 rounded-full border border-zinc-800 object-cover"
                  />
                  <div>
                    <h4 className="font-sans text-sm font-bold text-white flex items-center gap-1">
                      {service.provider_name}
                      <span className="inline-flex items-center justify-center rounded-full bg-emerald-500/10 p-0.5 border border-emerald-500/30 text-emerald-400" title="Vetted Service Provider">
                        <Check className="h-3 w-3" />
                      </span>
                    </h4>
                    <span className="font-mono text-[9px] text-zinc-500 uppercase block">Level 3 Provider</span>
                  </div>
                </div>

                <div className="space-y-2 border-t border-zinc-850 pt-3 text-xs text-zinc-400">
                  <div className="flex justify-between">
                    <span>Response Rate:</span>
                    <span className="text-white font-bold">100% / 2 hours</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Completed Contracts:</span>
                    <span className="text-white font-bold">54 settlements</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Member Since:</span>
                    <span className="text-white font-bold">Jan 2023</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button 
                    onClick={handleContactProvider}
                    className="rounded-xl border border-zinc-850 bg-zinc-900/50 py-2.5 text-center font-sans text-xs font-bold text-zinc-300 hover:text-white hover:bg-zinc-850 transition flex items-center justify-center gap-1"
                  >
                    <MessageSquare className="h-3.5 w-3.5" /> Contact
                  </button>
                  <button 
                    onClick={() => setStatusMsg(`Showing profile detail tab for ${service.provider_name}. All their listings are verified on the main platform ledger.`)}
                    className="rounded-xl border border-zinc-850 bg-zinc-900/50 py-2.5 text-center font-sans text-xs font-bold text-zinc-300 hover:text-white hover:bg-zinc-850 transition"
                  >
                    View Profile
                  </button>
                </div>
              </div>

              {/* Booking Configuration Card */}
              <div className="rounded-2xl border border-zinc-800 bg-[#0c0c0e] p-5 text-left space-y-4">
                <h3 className="font-mono text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest block border-b border-zinc-850 pb-2">
                  🔒 Smart Booking Configurations
                </h3>

                {statusMsg && (
                  <div className="rounded-xl border border-teal-500/20 bg-teal-500/10 p-3.5 text-xs text-teal-300 animate-fadeIn">
                    {statusMsg}
                  </div>
                )}

                {errorMsg && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-xs text-red-400 animate-fadeIn">
                    {errorMsg}
                  </div>
                )}

                <div className="space-y-3.5 text-xs">
                  {/* Select target delivery date */}
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <CalendarIcon className="h-3.5 w-3.5 text-teal-500" /> Contract Target Date
                    </label>
                    <input 
                      type="date"
                      required
                      value={selectedDate}
                      onChange={(e) => {
                        setSelectedDate(e.target.value);
                        setErrorMsg('');
                      }}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full rounded-xl border border-zinc-850 bg-[#09090b] px-3 py-2 font-mono text-xs text-white focus:outline-none"
                    />
                  </div>

                  {/* Hour slots selection */}
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-teal-500" /> Preferred Hour Slot
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {timeSlots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedTime(slot)}
                          className={`rounded-lg border px-2 py-1.5 text-center transition font-mono text-[10px] ${
                            selectedTime === slot 
                              ? 'border-teal-500 bg-teal-500/10 text-white' 
                              : 'border-zinc-850 bg-[#09090b] text-zinc-400 hover:bg-zinc-900'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quantity duration selection multiplier slider */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                        Contract Quantity (Multiplier)
                      </label>
                      <span className="font-mono text-white font-bold">{duration}x scope</span>
                    </div>
                    <input 
                      type="range"
                      min="1"
                      max="10"
                      value={duration}
                      onChange={(e) => setDuration(Number(e.target.value))}
                      className="w-full accent-teal-500 bg-zinc-900 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Detailed Fee Breakdowns */}
                  <div className="rounded-xl border border-zinc-850 bg-zinc-950 p-3 space-y-2 font-mono text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Service Base Scope</span>
                      <span className="text-zinc-300">{basePrice} CRD</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Platform Fee (10%)</span>
                      <span className="text-teal-400">+{platformFee} CRD</span>
                    </div>
                    <div className="flex justify-between border-t border-zinc-850/60 pt-2 text-xs font-extrabold text-white">
                      <span>Total Secure Stake</span>
                      <span>{totalPrice} CRD</span>
                    </div>
                  </div>

                  {/* Action button triggers Booking checkout directly */}
                  <button
                    onClick={() => {
                      if (!selectedDate) {
                        setErrorMsg('Please specify the contract target date before proceeding.');
                        return;
                      }
                      onBookClick(service);
                    }}
                    className="w-full rounded-xl bg-gradient-to-r from-teal-600 to-emerald-500 hover:from-teal-500 hover:to-emerald-400 py-3 text-center text-xs font-black text-white shadow-xl shadow-teal-950/20 transition hover:scale-[1.01] active:scale-100 flex items-center justify-center gap-1"
                  >
                    <CreditCard className="h-4 w-4" /> Lock Escrow & Pay <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
