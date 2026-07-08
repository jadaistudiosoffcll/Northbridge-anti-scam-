import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, ArrowRight, ArrowLeft, Star, CheckCircle, ShieldCheck, 
  Clock, Coins, UserCheck, MessageSquare, ChevronDown, ChevronRight,
  Sparkles, Shield, User, HelpCircle, Mail, ExternalLink,
  Lock, Zap, Award, AlertTriangle, ShieldAlert, Check, RefreshCw
} from 'lucide-react';
import { useAppStore } from '../store';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: (role?: 'client' | 'provider' | 'admin') => void;
  onBrowseServices: (searchQuery?: string, category?: string) => void;
  services: any[];
}

export default function LandingPage({ onGetStarted, onLogin, onBrowseServices, services }: LandingPageProps) {
  const { submitAnonymousReport } = useAppStore();
  
  const [searchVal, setSearchVal] = useState('');
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  
  // Floating Anon Report State
  const [showAnonReport, setShowAnonReport] = useState(false);
  const [anonTitle, setAnonTitle] = useState('');
  const [anonCategory, setAnonCategory] = useState('AI Engineering');
  const [anonDesc, setAnonDesc] = useState('');
  const [anonScammer, setAnonScammer] = useState('');
  const [anonSubmitting, setAnonSubmitting] = useState(false);
  const [anonSuccess, setAnonSuccess] = useState(false);
  
  // Featured services carousel state
  const [currentSlide, setCurrentSlide] = useState(0);
  const carouselServices = services.length > 0 ? services : [
    {
      id: 'srv-1',
      title: 'Digital Forensics Specialist - Scam Asset Tracing',
      price: 850,
      provider_name: 'Elena Rostova',
      provider_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      category: 'Digital Forensics',
      image_url: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=600&q=80',
      description: 'Comprehensive trace of stolen cryptocurrency assets, fraudulent wire routes, and transaction paths. Includes blockchain mapping and police-ready reports.'
    },
    {
      id: 'srv-2',
      title: 'Fraud Incident Reporting & Law Enforcement Filing Assistance',
      price: 450,
      provider_name: 'Alex Rivera (ScamShield)',
      provider_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      category: 'Incident Reporting',
      image_url: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=600&q=80',
      description: 'Drafting structured profiles and filings for regulatory agencies like the FBI IC3 and FTC to expedite immediate banking freeze requests.'
    },
    {
      id: 'srv-3',
      title: 'Corporate Scam Awareness & Threat Audit',
      price: 1200,
      provider_name: 'Alex Rivera (ScamShield)',
      provider_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      category: 'Scam Prevention',
      image_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
      description: 'Enterprise defense against modern social engineering, business email compromise, deepfake routing scams, and operational phishing risk audits.'
    },
    {
      id: 'srv-4',
      title: 'Identity Theft Recovery & Legal Advisory',
      price: 350,
      provider_name: 'Elena Rostova',
      provider_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      category: 'Legal Advice',
      image_url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80',
      description: 'Restore compromised credentials, freeze fraudulent credit bureaus, set fraud alerts, and complete regulatory identity theft affidavits.'
    }
  ];

  // Testimonial Carousel State
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const testimonials = [
    {
      quote: "After losing my retirement funds to a recovery scam, Elena traced the transactions directly to a centralized wallet and worked with law enforcement to recover over 65%. Northbridge saved my family.",
      name: "Marcus Aurelius",
      title: "Scam Recovery Beneficiary",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80",
      company: "Private Client"
    },
    {
      quote: "Our business was hit by an Executive Email impersonation attempt. Alex Rivera audited our banking rules, implemented strict fraud filters, and trained our team. We feel highly secure now.",
      name: "Sarah Chen",
      title: "Operations Director",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
      company: "Chen Design Studio"
    },
    {
      quote: "Creating a formal report with FBI-compliant guidelines is stressful. Alex Rivera compiled our dossier so perfectly that the compliance bank froze the fraud account within 4 hours.",
      name: "Arthur Pendragon",
      title: "Incident Victim",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
      company: "Corporate Finance"
    }
  ];

  // Auto scroll featured services
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % Math.max(1, carouselServices.length - 2));
    }, 5000);
    return () => clearInterval(timer);
  }, [carouselServices.length]);

  // Auto scroll testimonials
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onBrowseServices(searchVal);
  };

  const faqItems = [
    {
      q: "What is Northbridge Intelligence?",
      a: "Northbridge Intelligence is a specialized, scam-awareness & incident-reporting services marketplace. We connect individuals and businesses with vetted anti-fraud experts, digital forensics analysts, and legal advisors who guide victims through scam prevention, structured reporting, and asset tracking."
    },
    {
      q: "How does the secure escrow system protect me?",
      a: "To eliminate 'recovery scams' (fraudsters who demand upfront fees and vanish), Northbridge uses a strict, secure escrow vault. When you book a specialist, your credits are held safely by the platform. Payout is only released to the specialist after they upload verifiable proof of work (such as investigation reports, filed affidavits, or asset traces) and you approve it."
    },
    {
      q: "Who are the verified experts on Northbridge?",
      a: "Our network consists of vetted specialists in digital forensics, former law enforcement advisors, anti-phishing architects, and identity restoration attorneys. Each provider has undergone background checks and certification verification by our administration."
    },
    {
      q: "How does the incident reporting flow operate?",
      a: "When you book a specialist, you enter our secure Active Settlement Workroom. There, you can privately share evidence, coordinate the drafting of regulatory filing documents (like IC3, FTC, or Action Fraud), and view real-time automated progress emails sent to your registered inbox."
    },
    {
      q: "What if the forensic report or trace is insufficient?",
      a: "If the provided deliverables do not meet the standards or agreed criteria, you can initiate a dispute directly in the Settlement Workroom. This freezes the escrow funds, and an administrator with Level 5 clearance will manually review the communication log, files, and evidence to decide the outcome."
    },
    {
      q: "How are fees calculated?",
      a: "Our platform takes a standard 10% platform service fee upon successful completion of a contract. This fee supports vetted provider acquisition and maintains our secure sandbox ledger. The remaining 90% goes directly to the specialist."
    },
    {
      q: "Can I register as an anti-scam specialist?",
      a: "Yes! If you are a certified digital forensics analyst, legal advisor, or cybersecurity specialist, you can apply. During registration, select the 'Provider' role to submit your expertise credentials and certifications for administrative review."
    },
    {
      q: "How do I fund my wallet for services?",
      a: "To fund your wallet, simply subscribe to one of our premium tiers (Starter, Professional, Enterprise) by clicking '⚡ Upgrade' in the navigation bar. Subscriptions allocate monthly credits, allowing worldwide simulator-backed billing."
    }
  ];

  const quickCategories = ['All', 'Scam Prevention', 'Incident Reporting', 'Legal Advice', 'Digital Forensics', 'Identity Recovery'];

  return (
    <div className="bg-[#020813] text-[#e2e8f0] font-sans selection:bg-[#1A7A7A] selection:text-white overflow-x-hidden min-h-screen">
      
      {/* HEADER NAVBAR */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-[#0f1d3a] bg-[#020813]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-tr from-[#0a2e5c] to-[#1A7A7A] rounded-lg flex items-center justify-center shadow-lg border border-[#1A7A7A]/30">
              <ShieldCheck className="h-5 w-5 text-teal-400" />
            </div>
            <div className="flex flex-col text-left">
              <span className="font-sans font-black text-sm tracking-widest text-white leading-tight">NORTHBRIDGE</span>
              <span className="font-sans font-bold text-[9px] text-[#1A7A7A] uppercase tracking-wider leading-none">Intelligence</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-mono uppercase tracking-wider text-zinc-400">
            <a href="#about" className="hover:text-teal-400 transition">Mission</a>
            <a href="#why-choose" className="hover:text-teal-400 transition">Benefits</a>
            <a href="#how-it-works" className="hover:text-teal-400 transition">How It Works</a>
            <a href="#testimonials" className="hover:text-teal-400 transition">Victim Stories</a>
            <a href="#faq" className="hover:text-teal-400 transition">FAQ</a>
          </nav>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => onLogin()} 
              className="px-4 py-2 text-xs font-mono uppercase tracking-wider text-zinc-300 hover:text-teal-400 transition"
              id="login_nav_btn"
            >
              Sign In
            </button>
            <button 
              onClick={onGetStarted} 
              className="rounded-lg bg-gradient-to-r from-[#0d3b66] to-[#1A7A7A] hover:from-[#1A7A7A] hover:to-teal-500 px-4 py-2 text-xs font-bold font-mono uppercase tracking-wider text-white shadow-lg shadow-teal-500/10 transition hover:scale-[1.02] border border-teal-400/20"
              id="get_started_nav_btn"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* 1. HERO SECTION */}
      <section className="relative min-h-screen flex flex-col justify-center items-center pt-24 pb-16 px-4 text-center overflow-hidden bg-radial from-[#041a35] via-[#020813] to-[#020813]" id="about">
        {/* Parallax Background Glows */}
        <div className="absolute top-1/4 left-1/4 h-80 w-80 rounded-full bg-[#1A7A7A]/10 blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl animate-pulse" />
        
        {/* Slow rotating floating elements */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.05] select-none flex items-center justify-center">
          <div className="w-[900px] h-[900px] border border-dashed border-[#1A7A7A] rounded-full animate-[spin_180s_linear_infinite]" />
          <div className="absolute w-[600px] h-[600px] border border-[#1A7A7A] rounded-full animate-[spin_100s_linear_infinite_reverse]" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto space-y-6">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-teal-500/30 bg-[#1A7A7A]/10 text-xs font-mono font-bold uppercase tracking-widest text-teal-400">
            <ShieldAlert className="h-3.5 w-3.5 text-teal-400 animate-bounce" /> Scam Incident Protection & Verification Portal
          </span>
          
          <h1 className="font-sans text-5xl md:text-7xl font-black text-white tracking-tight leading-[1.05] max-w-4xl mx-auto">
            Spot. Report.<br/>
            <span className="bg-gradient-to-r from-teal-400 via-[#1A7A7A] to-blue-400 bg-clip-text text-transparent">
              Recover.
            </span>
          </h1>
          
          <p className="font-sans text-sm md:text-base text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            The trusted marketplace for scam prevention, structured incident reporting, and verified recovery guidance. Work with vetted forensics and fraud experts securely under credit-backed escrow protection.
          </p>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <button 
              onClick={onGetStarted}
              className="rounded-lg bg-gradient-to-r from-[#1a5b8c] to-[#1A7A7A] hover:from-[#1A7A7A] hover:to-teal-500 px-6 py-3.5 text-xs font-mono uppercase tracking-widest font-extrabold text-white shadow-xl shadow-teal-500/20 transition hover:scale-[1.03] border border-teal-300/30"
              id="hero_cta_get_started"
            >
              Get Started Now <ArrowRight className="inline h-4 w-4 ml-1" />
            </button>
            <a 
              href="#why-choose"
              className="rounded-lg border border-[#0f2d50] bg-[#020813]/60 px-6 py-3.5 text-xs font-mono uppercase tracking-widest font-extrabold text-zinc-300 hover:text-white hover:bg-[#071329] hover:border-teal-500/40 transition"
              id="hero_cta_learn_more"
            >
              Learn More
            </a>
          </div>

          {/* Search bar & quick categories */}
          <div className="max-w-3xl mx-auto pt-12 space-y-4">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center p-1.5 rounded-xl border border-[#0f2d50] bg-[#030d1d]/90 shadow-2xl">
              <Search className="h-5 w-5 text-teal-500 ml-3.5 shrink-0" />
              <input 
                type="text" 
                placeholder="Search scams, tracing, forensics, recovery guidance..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="flex-1 bg-transparent px-3 py-3 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none"
              />
              <button 
                type="submit"
                className="rounded-lg bg-[#0a2240] hover:bg-[#1A7A7A] border border-[#1A7A7A]/30 px-5 py-2.5 text-xs font-bold text-white transition shrink-0 font-mono uppercase"
              >
                Find Expert
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-500">
              <span className="font-mono uppercase tracking-wider text-[10px] font-black">Categories:</span>
              {quickCategories.slice(1).map((cat) => (
                <button
                  key={cat}
                  onClick={() => onBrowseServices('', cat)}
                  className="px-3 py-1 rounded-full border border-[#0f2343] bg-[#030c1a]/50 hover:bg-[#1A7A7A] hover:text-white transition text-[10px] font-mono"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED CAROUSEL SECTION */}
      <section className="py-24 border-y border-[#0f1d3a] bg-[#030b1b]/90 relative" id="featured-listings">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div className="text-left space-y-1.5">
              <span className="font-mono text-[10px] text-teal-400 font-extrabold tracking-widest uppercase block">
                SCAM-AWARE BADGED ADVISORIES
              </span>
              <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
                Featured Incident & Forensics Services
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => setCurrentSlide((prev) => (prev > 0 ? prev - 1 : prev))}
                className="p-2.5 rounded-lg border border-[#0f2343] bg-[#041228] hover:bg-[#1A7A7A] text-zinc-400 hover:text-white transition"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button 
                onClick={() => setCurrentSlide((prev) => (prev < Math.max(1, carouselServices.length - 2) ? prev + 1 : prev))}
                className="p-2.5 rounded-lg border border-[#0f2343] bg-[#041228] hover:bg-[#1A7A7A] text-zinc-400 hover:text-white transition"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="relative overflow-hidden pr-1">
            <div 
              className="flex gap-6 transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${currentSlide * 340}px)` }}
            >
              {carouselServices.map((service, idx) => (
                <div 
                  key={service.id || idx}
                  onClick={() => onGetStarted()}
                  className="w-[320px] shrink-0 group relative rounded-xl border border-[#0f2445] bg-[#030e22] p-5 transition-all duration-300 hover:border-[#1A7A7A]/50 hover:bg-[#041533] hover:shadow-[0_12px_40px_rgba(0,0,0,0.6)] hover:scale-[1.02] cursor-pointer"
                >
                  <div className="relative h-44 w-full rounded-lg overflow-hidden bg-black/40 border border-[#0f2445]">
                    <img 
                      src={service.image_url} 
                      alt={service.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-2.5 top-2.5 rounded border border-teal-500/40 bg-[#020813]/90 px-2.5 py-0.5 font-mono text-[9px] font-bold text-teal-400 uppercase tracking-widest backdrop-blur-sm">
                      {service.category}
                    </span>
                    <span className="absolute right-2.5 top-2.5 rounded border border-yellow-500/40 bg-yellow-500/10 px-2.5 py-0.5 font-mono text-[8px] font-bold text-yellow-400 uppercase tracking-widest backdrop-blur-sm flex items-center gap-1">
                      <ShieldAlert className="h-3 w-3" /> SCAM-AWARE BADGE
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-left">
                    <h4 className="font-sans text-sm font-bold text-white line-clamp-2 min-h-[40px]">
                      {service.title}
                    </h4>
                    
                    <p className="font-sans text-[11px] text-zinc-400 leading-relaxed line-clamp-3 min-h-[48px]">
                      {service.description}
                    </p>

                    <div className="flex items-center gap-1 text-amber-500 text-xs py-1">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      <Star className="h-3.5 w-3.5 fill-current" />
                      <Star className="h-3.5 w-3.5 fill-current" />
                      <Star className="h-3.5 w-3.5 fill-current" />
                      <Star className="h-3.5 w-3.5 fill-current" />
                      <span className="text-zinc-500 font-mono text-[9px] ml-1">VETTED EXPERT</span>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#0f2343] pt-3.5 mt-3">
                      <div className="flex items-center gap-2">
                        <img 
                          src={service.provider_avatar} 
                          alt={service.provider_name}
                          className="h-6 w-6 rounded-full border border-[#1A7A7A]/30 object-cover"
                        />
                        <span className="text-zinc-300 text-[11px] font-semibold">{service.provider_name}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[9px] text-zinc-500 font-mono block leading-none">STAKE</span>
                        <span className="text-xs font-mono font-black text-teal-400">{service.price} CRD</span>
                      </div>
                    </div>

                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onGetStarted();
                      }}
                      className="w-full mt-4 bg-[#1A7A7A]/10 hover:bg-[#1A7A7A] border border-[#1A7A7A]/30 text-teal-400 group-hover:text-white font-mono text-[9px] uppercase tracking-widest font-bold py-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Lock className="w-3 h-3 text-teal-400 group-hover:text-white" /> Register to View & Hire
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center gap-1.5 mt-8">
            {Array.from({ length: Math.max(1, carouselServices.length - 1) }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  currentSlide === idx ? 'w-6 bg-teal-500' : 'w-1.5 bg-zinc-800'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. WHY CHOOSE NORTHBRIDGE */}
      <section className="py-24 bg-[#020813]" id="why-choose">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-16">
          <div className="max-w-xl mx-auto space-y-2.5">
            <span className="font-mono text-[10px] text-teal-400 font-bold tracking-widest uppercase block">
              PLATFORM GUARANTEE
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Why Choose Northbridge?
            </h2>
            <p className="text-sm text-zinc-400">
              We provide structural protection against recovery fraudsters and offer direct access to real forensics specialists.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
            {[
              {
                icon: ShieldAlert,
                title: "Vetted Fraud Experts",
                desc: "We manually verify the identity, certifications, and expertise of each forensics and incident response specialist.",
                badge: "🛡️ VERIFIED EXPERTS"
              },
              {
                icon: Lock,
                title: "Secure Reporting",
                desc: "Your data is locked in encrypted database logs. Share incident details privately within specialized secure workrooms.",
                badge: "🔒 SECURE VAULT"
              },
              {
                icon: Coins,
                title: "Strict Escrow Protection",
                desc: "Never pay upfront directly to providers. Funds are held in escrow, released ONLY when you verify completed proof of work.",
                badge: "💰 SMART ESCROW"
              },
              {
                icon: HelpCircle,
                title: "24/7 Support & Mediation",
                desc: "Our platform administrators (Clearance Level 5) actively mediate disputes and support victim incident filings.",
                badge: "👤 ACTIVE MEDIATION"
              }
            ].map((benefit, idx) => {
              const Icon = benefit.icon;
              return (
                <div 
                  key={idx}
                  className="group relative rounded-xl border border-[#0f2343] bg-[#030c1a]/50 p-6 transition-all duration-300 hover:bg-[#030e23] hover:border-[#1A7A7A]/30"
                >
                  <div className="flex justify-between items-start mb-4">
                    <span className="font-mono text-[8px] text-zinc-500 font-black tracking-widest bg-[#020813] px-2.5 py-1 rounded border border-[#0f2343]">
                      {benefit.badge}
                    </span>
                    <div className="rounded-lg bg-teal-500/5 p-2 border border-teal-500/10 group-hover:bg-[#1A7A7A]/10 transition">
                      <Icon className="h-5 w-5 text-teal-400 transition-transform duration-500 group-hover:scale-110" />
                    </div>
                  </div>
                  
                  <h3 className="font-sans text-xs sm:text-sm font-bold text-white mb-2">
                    {benefit.title}
                  </h3>
                  
                  <p className="font-sans text-xs text-zinc-400 leading-relaxed">
                    {benefit.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section className="py-24 border-t border-[#0f1d3a] bg-[#030a18]/70 relative" id="how-it-works">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto space-y-2.5 mb-16">
            <span className="font-mono text-[10px] text-teal-400 font-extrabold tracking-widest uppercase block">
              INCIDENT RESOLUTION CYCLE
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Our 5-Step Incident Flow
            </h2>
            <p className="text-sm text-zinc-400">
              How Northbridge guarantees a safe, professional, and audit-logged investigation experience.
            </p>
          </div>

          {/* Desktop Timeline */}
          <div className="relative max-w-3xl mx-auto hidden md:block">
            {/* Timeline center line */}
            <div className="absolute left-1/2 top-4 bottom-4 w-0.5 bg-gradient-to-b from-[#1A7A7A] via-teal-900/40 to-zinc-800" />

            {[
              {
                step: "01",
                icon: "🔍",
                title: "Search & Vetting",
                desc: "Browse our structured list of forensics specialists, legal advisors, and cyber tracers to locate the correct skill set."
              },
              {
                step: "02",
                icon: "💳",
                title: "Secure Escrow Booking",
                desc: "Initiate your case and deposit mock credits in our escrow pool. The specialist accepts before work begins."
              },
              {
                step: "03",
                icon: "💬",
                title: "Workroom Collaboration",
                desc: "Discuss evidence, transfer documents, and chat securely. Automatic progress email receipts log your contract updates."
              },
              {
                step: "04",
                icon: "📋",
                title: "Review Proof of Work",
                desc: "The specialist submits completion artifacts (e.g. tracking hash report). View details in the secure workroom."
              },
              {
                step: "05",
                icon: "🔓",
                title: "Release & Settle",
                desc: "Approve the deliverables to disburse the held credits safely to the specialist wallet. File review ratings."
              }
            ].map((item, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <div key={idx} className="relative flex items-center justify-between mb-12">
                  <div className={`w-[45%] text-left ${isEven ? 'order-1 pr-8 text-right' : 'order-2 pl-8'}`}>
                    <div className="inline-flex items-center justify-center p-2 rounded-lg bg-[#020813] border border-[#0f2343] mb-2 font-mono text-[10px]">
                      <span className="text-zinc-500 mr-1.5 font-bold">Step</span> 
                      <span className="text-teal-400 font-black">{item.step}</span>
                    </div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2 justify-end">
                      <span>{item.title}</span> <span className="text-lg">{item.icon}</span>
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  {/* Circle center */}
                  <div className="absolute left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-[#020813] border-2 border-[#1A7A7A] flex items-center justify-center z-10 shadow-lg shadow-teal-500/20">
                    <span className="font-mono text-xs font-bold text-teal-400">{item.step}</span>
                  </div>

                  <div className="w-[45%] invisible" />
                </div>
              );
            })}
          </div>

          {/* Mobile timeline */}
          <div className="md:hidden flex flex-col gap-4">
            {[
              { step: "01", icon: "🔍", title: "Search & Vetting", desc: "Browse from certified anti-scam advisors instantly." },
              { step: "02", icon: "💳", title: "Secure Escrow Booking", desc: "Deposit credits into a secure platform escrow vault." },
              { step: "03", icon: "💬", title: "Workroom Collaboration", desc: "Coordinate and exchange documents with real-time email logs." },
              { step: "04", icon: "📋", title: "Review Proof of Work", desc: "View submitted forensic logs and files securely." },
              { step: "05", icon: "🔓", title: "Release & Settle", desc: "Release escrow to pay your expert and leave feedback." }
            ].map((item, idx) => (
              <div key={idx} className="rounded-xl border border-[#0f2343] bg-[#030e22] p-4 text-left space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-teal-400">Step {item.step}</span>
                  <span className="text-lg">{item.icon}</span>
                </div>
                <h3 className="font-sans text-xs sm:text-sm font-bold text-white">{item.title}</h3>
                <p className="font-sans text-xs text-zinc-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. STATISTICS SECTION */}
      <section className="py-20 bg-gradient-to-b from-[#020813] to-[#030b1b] relative border-b border-[#0f1d3a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            {[
              { val: "10K+", label: "Incidents Resolved", desc: "Scam victims supported", pct: "w-[85%]" },
              { val: "500+", label: "Experts Vetted", desc: "Verified professionals", pct: "w-[72%]" },
              { val: "$2M+", label: "Recovered For Victims", desc: "Asset tracking total", pct: "w-[94%]" },
              { val: "4.9★", label: "Average Rating", desc: "Escrow customer score", pct: "w-[98%]" }
            ].map((stat, idx) => (
              <div 
                key={idx}
                className="rounded-xl border border-[#0f2343] bg-[#020813]/55 p-6 relative overflow-hidden text-left space-y-1"
              >
                <div className="text-2xl md:text-3xl font-extrabold text-white font-sans tracking-tight">
                  {stat.val}
                </div>
                <div className="text-xs font-bold text-zinc-300">{stat.label}</div>
                <p className="text-[10px] text-zinc-500 font-sans">{stat.desc}</p>
                
                {/* Progress fill bar */}
                <div className="mt-4 h-1 w-full bg-zinc-850 rounded-full overflow-hidden">
                  <div className={`h-full bg-gradient-to-r from-teal-500 to-blue-400 rounded-full ${stat.pct} opacity-80`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. TESTIMONIALS SECTION */}
      <section className="py-24 bg-[#020813]" id="testimonials">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto space-y-2.5 mb-16">
            <span className="font-mono text-[10px] text-teal-400 font-bold tracking-widest uppercase block">
              CLIENT TESTIMONIALS
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Stories of Threat Resolution
            </h2>
          </div>

          <div className="relative max-w-2xl mx-auto rounded-xl border border-[#0f2343] bg-[#030e22]/60 p-8 md:p-12 text-center overflow-hidden">
            <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-teal-500/5 blur-3xl animate-pulse" />
            
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTestimonial}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div className="flex justify-center text-amber-500">
                  <Star className="h-4 w-4 fill-current" />
                  <Star className="h-4 w-4 fill-current" />
                  <Star className="h-4 w-4 fill-current" />
                  <Star className="h-4 w-4 fill-current" />
                  <Star className="h-4 w-4 fill-current" />
                </div>

                <blockquote className="font-sans text-xs sm:text-sm md:text-base leading-relaxed text-zinc-200 italic">
                  "{testimonials[currentTestimonial].quote}"
                </blockquote>

                <div className="flex flex-col items-center justify-center gap-3">
                  <img 
                    src={testimonials[currentTestimonial].avatar} 
                    alt={testimonials[currentTestimonial].name}
                    className="h-14 w-14 rounded-full border border-teal-500/30 object-cover"
                  />
                  <div>
                    <h4 className="font-sans text-xs font-bold text-white">
                      {testimonials[currentTestimonial].name}
                    </h4>
                    <p className="font-mono text-[9px] text-zinc-400 mt-0.5">
                      {testimonials[currentTestimonial].title} • <span className="text-teal-400">{testimonials[currentTestimonial].company}</span>
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center justify-center gap-2 mt-8">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentTestimonial(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    currentTestimonial === idx ? 'w-5 bg-teal-500' : 'w-1.5 bg-zinc-800'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQ SECTION */}
      <section className="py-24 border-t border-[#0f1d3a] bg-[#030b1b]/50" id="faq">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto space-y-2.5 mb-16">
            <span className="font-mono text-[10px] text-teal-400 font-extrabold tracking-widest uppercase block">
              HELP & RESOLUTION SUPPORT
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-zinc-400">
              Find technical details regarding escrow security, certification audits, and vertical timeline rules.
            </p>
          </div>

          <div className="space-y-3">
            {faqItems.map((item, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div 
                  key={idx}
                  className={`rounded-xl border transition-all ${
                    isOpen ? 'border-[#1A7A7A]/60 bg-[#041630]' : 'border-[#0f2343] bg-[#030e22]/60'
                  }`}
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between p-5 text-left text-xs sm:text-sm font-semibold text-white focus:outline-none"
                  >
                    <span className="flex items-center gap-3">
                      <span className={`font-mono text-[10px] uppercase font-black tracking-widest ${
                        isOpen ? 'text-teal-400' : 'text-zinc-500'
                      }`}>Q{idx+1}.</span>
                      <span className="line-clamp-2">{item.q}</span>
                    </span>
                    <span className="shrink-0 text-zinc-500">
                      {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pt-1.5 text-xs text-zinc-400 leading-relaxed border-t border-[#0f2343]/50">
                          {item.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. CTA SPLIT SECTION */}
      <section className="relative overflow-hidden border-t border-[#0f1d3a]">
        <div className="grid grid-cols-1 md:grid-cols-2">
          
          {/* Left CTA: Offer skills */}
          <div className="relative p-12 md:p-20 text-left bg-gradient-to-tr from-[#05172d] to-[#020813] overflow-hidden">
            <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-teal-500/5 blur-3xl" />
            
            <div className="relative z-10 space-y-4 max-w-md">
              <span className="font-mono text-[9px] text-teal-400 font-extrabold tracking-widest uppercase bg-[#020813] px-2.5 py-1 rounded border border-[#0f2343]">
                OFFER CASE SUPPORT
              </span>
              <h3 className="text-xl md:text-2xl font-black text-white">
                Register as an Incident Specialist
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Provide tracing reports, security awareness audits, file dispute packages, and receive secure payments with platform verification logging.
              </p>
              <button 
                onClick={() => onLogin('provider')}
                className="rounded-lg bg-teal-600 hover:bg-teal-500 px-5 py-2.5 text-xs font-bold text-white transition flex items-center gap-1 hover:scale-[1.02] font-mono uppercase tracking-widest"
              >
                Apply as Expert <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right CTA: Request skills */}
          <div className="relative p-12 md:p-20 text-left bg-gradient-to-tr from-[#041a18] to-[#020813] overflow-hidden border-t md:border-t-0 md:border-l border-[#0f1d3a]">
            <div className="absolute bottom-0 left-0 h-40 w-40 rounded-full bg-teal-500/5 blur-3xl animate-pulse" />
            
            <div className="relative z-10 space-y-4 max-w-md">
              <span className="font-mono text-[9px] text-[#1A7A7A] font-extrabold tracking-widest uppercase bg-[#020813] px-2.5 py-1 rounded border border-[#0f2343]">
                OBTAIN PROFESSIONAL AUDIT
              </span>
              <h3 className="text-xl md:text-2xl font-black text-white">
                Need scam prevention or help reporting?
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Source forensics analysts, trace financial links, or file incident reports under smart contract escrow locks to secure your assets.
              </p>
              <button 
                onClick={() => onBrowseServices()}
                className="rounded-lg bg-[#0e2c54] hover:bg-[#1A7A7A] px-5 py-2.5 text-xs font-bold text-white transition flex items-center gap-1 hover:scale-[1.02] border border-teal-500/20 font-mono uppercase tracking-widest"
              >
                Browse Marketplace <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 9. FOOTER WITH DEVELOPER CREDIT */}
      <footer className="bg-[#01050e] border-t border-[#0f1d3a] text-zinc-500 text-xs py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 text-left mb-12">
            
            {/* About / Mission */}
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 bg-gradient-to-tr from-teal-500 to-blue-600 rounded flex items-center justify-center">
                  <ShieldCheck className="h-4 w-4 text-white" />
                </div>
                <span className="font-black text-white tracking-widest">NORTHBRIDGE</span>
              </div>
              <p className="text-zinc-500 leading-relaxed text-[11px]">
                Northbridge Intelligence is a specialized incident-reporting, digital diagnostics, and asset-trace consultation services marketplace. We enforce cryptographic security across incident reports.
              </p>
              <div className="flex gap-2">
                <span className="font-mono text-[8px] text-teal-500 bg-teal-500/10 px-2 py-0.5 rounded font-black border border-teal-500/20">SYSTEM clearance level 5 ACTIVE</span>
              </div>
            </div>

            {/* Victim Services */}
            <div className="space-y-3.5">
              <h4 className="font-mono text-[9px] text-zinc-300 font-black tracking-widest uppercase">
                SCAM PREVENTIONS
              </h4>
              <ul className="space-y-2 text-[11px] text-zinc-400">
                <li><button onClick={() => onBrowseServices()} className="hover:text-teal-400 transition">Trace Stolen Crypto</button></li>
                <li><a href="#how-it-works" className="hover:text-teal-400 transition">Report Ransomware</a></li>
                <li><a href="#faq" className="hover:text-teal-400 transition">Freeze Fraud bank wires</a></li>
                <li><a href="#faq" className="hover:text-teal-400 transition">Identity Theft restoration</a></li>
              </ul>
            </div>

            {/* Experts / Providers */}
            <div className="space-y-3.5">
              <h4 className="font-mono text-[9px] text-zinc-300 font-black tracking-widest uppercase">
                FOR FORENSICS EXPERTS
              </h4>
              <ul className="space-y-2 text-[11px] text-zinc-400">
                <li><button onClick={() => onLogin('provider')} className="hover:text-teal-400 transition">Submit Specialist credentials</button></li>
                <li><a href="#why-choose" className="hover:text-teal-400 transition">Anti-Fraud guidelines</a></li>
                <li><a href="#why-choose" className="hover:text-teal-400 transition">Escrow payout rules</a></li>
                <li><a href="#faq" className="hover:text-teal-400 transition">Mediation and disputes</a></li>
              </ul>
            </div>

            {/* Contact / Info */}
            <div className="space-y-3.5">
              <h4 className="font-mono text-[9px] text-zinc-300 font-black tracking-widest uppercase">
                PLATFORM INTEGRITY
              </h4>
              <ul className="space-y-2 text-[11px] text-zinc-400">
                <li><a href="#faq" className="hover:text-teal-400 transition">Terms of Service</a></li>
                <li><a href="#faq" className="hover:text-teal-400 transition">Privacy protection policy</a></li>
                <li><a href="#faq" className="hover:text-teal-400 transition">Vetted Specialist requirements</a></li>
                <li><a href="#faq" className="hover:text-teal-400 transition">Dispute Escrow details</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-[#0f1d3a] pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center">
            <div className="flex flex-col text-left">
              <span className="font-mono text-[10px] text-zinc-600 uppercase">
                © 2026 Depiver Oluwatobi Remilekun. All Rights Reserved.
              </span>
              <span className="font-sans text-[10px] text-[#1A7A7A] mt-0.5 font-bold">
                Developed & Orchestrated by Depiver Oluwatobi Remilekun
              </span>
            </div>

            {/* Payment security indicator */}
            <div className="flex items-center gap-2 text-zinc-600 font-mono text-[9px] uppercase tracking-wider bg-zinc-950 p-1.5 rounded border border-[#0f2343]">
              <span className="text-zinc-500">Stripe Escrow Verified:</span>
              <span className="bg-zinc-900 px-1.5 py-0.5 rounded text-[#1A7A7A] font-black">VISA</span>
              <span className="bg-zinc-900 px-1.5 py-0.5 rounded text-[#1A7A7A] font-black">MASTERCARD</span>
              <span className="bg-zinc-900 px-1.5 py-0.5 rounded text-teal-400 font-black">SECURE BANK PORTAL</span>
            </div>
          </div>
        </div>
      </footer>

      {/* FLOATING QUICK REPORT ACTION BUTTON */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          id="floating-quick-report-btn"
          onClick={() => {
            setShowAnonReport(true);
            setAnonSuccess(false);
          }}
          className="bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-sans font-bold text-xs tracking-wide py-3 px-5 rounded-full shadow-2xl flex items-center gap-2 border border-red-500/20 group hover:scale-105 active:scale-95 transition-all"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
          </span>
          Report a Scam (Quick)
        </button>
      </div>

      {/* QUICK REPORT POPUP MODAL */}
      <AnimatePresence>
        {showAnonReport && (
          <div id="anon-quick-report-modal" className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0c0c0e] border border-zinc-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl relative overflow-hidden text-left"
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-600 via-amber-500 to-teal-400" />
              
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-sans font-bold text-slate-100 flex items-center gap-2 text-xs uppercase tracking-wide">
                  <ShieldAlert className="w-5 h-5 text-red-500 animate-pulse" />
                  Quick Anonymous Telemetry Report
                </h3>
                <button
                  id="btn-close-anon-modal"
                  onClick={() => setShowAnonReport(false)}
                  className="text-zinc-500 hover:text-zinc-300 transition-colors p-1"
                >
                  <svg className="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {anonSuccess ? (
                <div className="text-center py-6 space-y-4">
                  <div className="w-16 h-16 bg-teal-500/10 border border-teal-500/20 text-teal-400 rounded-full flex items-center justify-center mx-auto">
                    <Check className="w-8 h-8 text-teal-400" />
                  </div>
                  <h4 className="font-sans font-bold text-slate-100 text-sm uppercase tracking-wider">Intel Broadcast Successful!</h4>
                  <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
                    Your threat indicators are logged under telemetry token <span className="font-mono text-amber-500 font-bold bg-slate-900 border border-zinc-800 px-1.5 py-0.5 rounded">S-2026-X</span>.
                  </p>
                  <div className="bg-slate-900/60 border border-zinc-800 rounded-2xl p-4 text-left space-y-3">
                    <h5 className="text-[10px] font-mono uppercase tracking-wider text-teal-400 font-extrabold flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                      IMMEDIATE PROTECTIVE WARNING:
                    </h5>
                    <p className="text-[11px] text-zinc-400 leading-normal">
                      Because this is an anonymous submit, active case investigation is frozen. <strong>Sign up / Register now</strong> to unlock secure escrow contract setups and assign a verified specialist like Elena Rostova or Alex Rivera to:
                    </p>
                    <ul className="space-y-1 text-[10px] text-zinc-500 font-sans">
                      <li className="flex items-start gap-1">
                        <span className="text-[#1A7A7A]">•</span> Trace stolen wallet currencies on ledger paths
                      </li>
                      <li className="flex items-start gap-1">
                        <span className="text-[#1A7A7A]">•</span> Draft compliant incident dossiers for authorities
                      </li>
                      <li className="flex items-start gap-1">
                        <span className="text-[#1A7A7A]">•</span> Secure protective freezes on fraudulent bank wires
                      </li>
                    </ul>
                  </div>

                  <div className="flex gap-3 justify-center pt-2">
                    <button
                      onClick={() => {
                        setShowAnonReport(false);
                        onGetStarted();
                      }}
                      className="bg-[#1A7A7A] hover:bg-teal-500 text-white font-sans font-semibold text-xs px-5 py-2.5 rounded-xl shadow-lg transition-all"
                    >
                      Sign Up & Secure My Case
                    </button>
                    <button
                      onClick={() => setShowAnonReport(false)}
                      className="bg-zinc-900 hover:bg-zinc-800 text-zinc-400 font-sans font-semibold text-xs px-4 py-2.5 rounded-xl transition-all"
                    >
                      Continue Browsing
                    </button>
                  </div>
                </div>
              ) : (
                <form 
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!anonTitle || !anonDesc) return;
                    setAnonSubmitting(true);
                    try {
                      const success = await submitAnonymousReport({
                        scam_title: anonTitle,
                        category: anonCategory,
                        description: anonDesc,
                        scammer_details: anonScammer
                      });
                      if (success) {
                        setAnonSuccess(true);
                        setAnonTitle('');
                        setAnonDesc('');
                        setAnonScammer('');
                      }
                    } catch (err) {
                      console.error(err);
                    } finally {
                      setAnonSubmitting(false);
                    }
                  }} 
                  className="space-y-4 text-left"
                >
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Submit threat indicators to help alert others. Your IP is masked and connection telemetry is completely anonymized.
                  </p>

                  <div className="space-y-1">
                    <label className="text-[11px] font-sans font-bold text-zinc-300 uppercase tracking-wider">Scam Title / Threat Event *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Ledger Firmware Support Update Phishing"
                      value={anonTitle}
                      onChange={(e) => setAnonTitle(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-red-500 transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[11px] font-sans font-bold text-zinc-300 uppercase tracking-wider">Scam Category</label>
                      <select
                        value={anonCategory}
                        onChange={(e) => setAnonCategory(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-red-500 transition-colors"
                      >
                        <option value="AI Engineering">AI Engineering</option>
                        <option value="Smart Contracts">Smart Contracts</option>
                        <option value="Infrastructure">Infrastructure</option>
                        <option value="Incident Reporting">Incident Reporting</option>
                        <option value="Legal Advice">Legal Advice</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-sans font-bold text-zinc-300 uppercase tracking-wider">Scammer Handles / Web URL</label>
                      <input
                        type="text"
                        placeholder="e.g., support-ledger-firm.net, TG: @ledger_help"
                        value={anonScammer}
                        onChange={(e) => setAnonScammer(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-red-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-sans font-bold text-zinc-300 uppercase tracking-wider">Full Scam Description *</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Give details about contact vectors, requested wallets, payment amounts, and warning signs..."
                      value={anonDesc}
                      onChange={(e) => setAnonDesc(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-red-500 transition-colors resize-none"
                    />
                  </div>

                  <div className="bg-zinc-950/50 rounded-xl p-3 border border-zinc-900 flex items-center justify-between text-[9px] font-mono text-zinc-500">
                    <span>ANONYMOUS SHIELD SECURED</span>
                    <span>No IP logs retained</span>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAnonReport(false)}
                      className="bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-400 font-sans font-semibold text-xs px-4 py-2 rounded-xl transition-all"
                    >
                      Discard
                    </button>
                    <button
                      type="submit"
                      disabled={anonSubmitting}
                      className="bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-sans font-bold text-xs px-5 py-2.5 rounded-xl shadow-lg transition-all active:scale-95 disabled:opacity-50"
                    >
                      {anonSubmitting ? 'Transmitting...' : 'Transmit Intel Tip'}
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
