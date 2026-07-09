import React, { useState, useEffect, useRef } from 'react';
import { Booking, Message } from '../types';
import { useAppStore } from '../store';
import { MessageSquare, Send, CheckCheck, Loader2, ShieldCheck, Check, AlertCircle, ArrowLeft, RefreshCw, Sparkles, Mail } from 'lucide-react';

interface ChatSectionProps {
  booking: Booking;
  onBackClick?: () => void;
}

export default function ChatSection({ booking, onBackClick }: ChatSectionProps) {
  const { user, messages, fetchMessages, sendMessage, markMessagesRead, updateBookingStatus, loading } = useAppStore();
  const [content, setContent] = useState('');
  const [proof, setProof] = useState('');
  const [showProofForm, setShowProofForm] = useState(false);
  const [proofError, setProofError] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [emails, setEmails] = useState<any[]>([]);
  const [showEmails, setShowEmails] = useState(false);

  const fetchBookingEmails = async () => {
    try {
      const token = useAppStore.getState().token;
      const res = await fetch(`/api/bookings/${booking.id}/emails`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setEmails(data.emails || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBookingEmails();
  }, [booking.id, booking.status]);

  // Poll for messages every 3 seconds to give a real-time messaging feel
  useEffect(() => {
    fetchMessages(booking.id);
    markMessagesRead(booking.id);

    const interval = setInterval(() => {
      fetchMessages(booking.id);
    }, 3000);

    return () => clearInterval(interval);
  }, [booking.id]);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    const receiverId = user?.id === booking.buyer_id ? booking.provider_id : booking.buyer_id;
    await sendMessage(booking.id, receiverId, content);
    setContent('');

    // Trigger an AI partner auto-reply mock to make the platform interactive!
    // If Sarah books Elena, or vice versa, we can simulate an authentic instant interaction.
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
    }, 2000);
  };

  const handleStatusChange = async (newStatus: string) => {
    if (newStatus === 'completed' && !proof.trim()) {
      setProofError('Please write out your Proof of Completion artifacts details.');
      return;
    }
    setProofError(null);
    await updateBookingStatus(booking.id, newStatus, proof);
    setShowProofForm(false);
    setProof('');
    fetchMessages(booking.id);
  };

  const isBuyer = user?.id === booking.buyer_id;
  const isProvider = user?.id === booking.provider_id;
  const isAdmin = user && user.role_level >= 4;

  const platformFee = booking.price * 0.1;
  const providerPayout = booking.price - platformFee;

  return (
    <div className="flex h-[calc(100vh-140px)] flex-col rounded-3xl border border-zinc-800 bg-[#0c0c0e]/80 backdrop-blur-md overflow-hidden relative">
      {/* Workroom Contract Banner Header */}
      <div className="flex flex-col border-b border-zinc-800 bg-zinc-900/10 p-4 md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          {onBackClick && (
            <button
              onClick={onBackClick}
              className="rounded-xl border border-zinc-800 p-2 text-zinc-300 transition hover:bg-zinc-800 md:hidden"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <div className="flex flex-col text-left">
            <span className="font-mono text-[9px] text-blue-400 uppercase tracking-widest font-black flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-blue-400" /> Active Settlement Workroom
            </span>
            <h3 className="font-sans text-sm font-black text-white">{booking.service_title}</h3>
            <p className="font-sans text-[10px] text-zinc-400">
              Contract with <span className="text-white font-semibold">{isBuyer ? booking.provider_name : booking.buyer_name}</span> • Total Stake: {booking.price} CRD
            </p>
          </div>
        </div>

        {/* State Indicators */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] text-zinc-400">
            Escrow Status:
          </span>
          <span className={`rounded-xl border px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
            booking.status === 'requested'
              ? 'border-amber-500/30 bg-amber-500/10 text-amber-400'
              : booking.status === 'accepted' || booking.status === 'in_progress'
              ? 'border-blue-500/30 bg-blue-500/10 text-blue-400'
              : booking.released_at
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
              : 'border-purple-500/30 bg-purple-500/10 text-purple-400'
          }`}>
            {booking.status === 'in_progress' ? 'In Progress (Escrow Active)' : booking.status}
          </span>
        </div>
      </div>

      {/* Contract Control State Machine Actions Panel */}
      <div className="bg-zinc-900/10 p-4 border-b border-zinc-800 text-left">
        {booking.status === 'requested' && isProvider && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-blue-500/10 border border-blue-500/20 p-3.5 rounded-2xl">
            <div className="text-xs text-blue-200">
              ⚡ Sarah has allocated {booking.price} credits into the secure platform escrow. Accept the order to begin delivery.
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => handleStatusChange('refunded')}
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-1.5 font-sans text-xs font-semibold text-red-400 hover:bg-red-500/20"
              >
                Decline
              </button>
              <button
                onClick={() => handleStatusChange('accepted')}
                className="rounded-xl bg-zinc-850 border border-zinc-700 px-4 py-1.5 font-sans text-xs font-bold text-white hover:bg-zinc-700"
              >
                Accept Order
              </button>
            </div>
          </div>
        )}

        {booking.status === 'in_progress' && isProvider && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#0c0c0e] border border-zinc-800 p-3.5 rounded-2xl">
            <div className="text-xs text-zinc-300">
              👩‍💻 Start building! When finished, upload your final files or IPFS submission hash to request settlement release.
            </div>
            {!showProofForm ? (
              <button
                onClick={() => setShowProofForm(true)}
                className="rounded-xl bg-zinc-800 border border-zinc-700 px-4 py-2 font-sans text-xs font-bold text-white hover:bg-zinc-700 shrink-0"
              >
                Submit Proof of Work
              </button>
            ) : (
              <button
                onClick={() => setShowProofForm(false)}
                className="text-xs text-zinc-400 hover:text-white"
              >
                Cancel
              </button>
            )}
          </div>
        )}

        {showProofForm && (
          <div className="mt-3 bg-[#09090b] border border-zinc-800 p-4 rounded-2xl space-y-3">
            <h4 className="font-sans text-xs font-bold text-white">Enter Settlement Verification Proof</h4>
            <p className="font-sans text-[11px] text-zinc-500 font-mono">Specify Github links, IPFS hashes, or delivery summary notes. This will be frozen on-chain in the escrow logs.</p>
            <textarea
              required
              rows={3}
              value={proof}
              onChange={(e) => {
                setProof(e.target.value);
                if (e.target.value.trim()) setProofError(null);
              }}
              placeholder="e.g. Audit report completed. Frozen on IPFS: QmXoypizjW3..."
              className="w-full rounded-xl border border-zinc-800 bg-[#0c0c0e] px-3 py-2 font-mono text-xs text-white focus:border-zinc-700 focus:outline-none"
            />
            {proofError && (
              <div className="text-xs text-red-400 font-sans flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-xl">
                <span>⚠️ {proofError}</span>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => handleStatusChange('completed')}
                className="rounded-xl bg-zinc-800 border border-zinc-700 px-4 py-2 font-sans text-xs font-bold text-white hover:bg-zinc-700"
              >
                Submit & Request Release
              </button>
            </div>
          </div>
        )}

        {booking.status === 'completed' && !booking.released_at && (
          <div className="flex flex-col gap-3 bg-purple-500/5 border border-purple-500/10 p-4 rounded-2xl text-left">
            <div className="flex items-start gap-2 text-xs text-purple-200">
              <ShieldCheck className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-white">Proof of completion has been registered:</span>
                <p className="mt-1 font-mono text-[11px] bg-[#09090b] p-2 rounded-lg border border-zinc-850 italic">"{booking.proof_of_completion}"</p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-zinc-800 pt-3 flex-wrap gap-3">
              <span className="font-sans text-[11px] text-zinc-400">
                Formula breakdown: <span className="text-white font-semibold">90% ({providerPayout} CRD)</span> goes to provider, <span className="text-blue-400 font-semibold">10% ({platformFee} CRD)</span> platform escrow fee.
              </span>

              {isBuyer ? (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleStatusChange('refunded')}
                    className="rounded-xl border border-red-500/30 bg-red-500/5 px-3.5 py-1.5 font-sans text-xs font-semibold text-red-400 hover:bg-red-500/20"
                  >
                    Dispute Contract
                  </button>
                  <button
                    onClick={() => handleStatusChange('released')}
                    className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-1.5 font-sans text-xs font-bold text-white shadow-lg"
                  >
                    Release Escrow Funds
                  </button>
                </div>
              ) : (
                <span className="font-mono text-[10px] text-indigo-300 uppercase tracking-widest animate-pulse">
                  ⌛ Awaiting Buyer Release Approval
                </span>
              )}
            </div>
          </div>
        )}

        {booking.released_at && (
          <div className="flex items-center gap-2.5 bg-emerald-500/5 border border-emerald-500/10 p-3 rounded-xl text-xs text-emerald-300">
            <Check className="h-4 w-4 text-emerald-400" />
            <span>Escrow contract settled successfully on {new Date(booking.released_at).toLocaleDateString()}. Funds disbursed on ledger.</span>
          </div>
        )}
      </div>

      {/* Collapsible Simulated Emails Panel */}
      <div className="border-b border-[#0f2444] bg-[#030d1d]/85 px-4 py-2.5 text-left">
        <button
          onClick={() => setShowEmails(!showEmails)}
          className="flex items-center justify-between w-full text-xs font-mono font-bold text-teal-400 hover:text-teal-300"
        >
          <span className="flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5 text-teal-400" />
            SIMULATED EMAIL NOTIFICATIONS DISPATCHED ({emails.length})
          </span>
          <span className="text-[10px] font-mono text-zinc-500">
            {showEmails ? 'Hide Logs ▲' : 'Show Logs ▼'}
          </span>
        </button>

        {showEmails && (
          <div className="mt-2.5 max-h-48 overflow-y-auto space-y-2 border-t border-[#0f2444]/60 pt-2.5">
            {emails.length === 0 ? (
              <p className="text-[10px] text-zinc-500 font-mono">No notification emails dispatched yet for this contract.</p>
            ) : (
              emails.map((email: any) => (
                <div key={email.id} className="rounded border border-[#0f2444] bg-[#020813] p-2.5 space-y-1">
                  <div className="flex items-center justify-between font-mono text-[9px] text-zinc-400">
                    <span><strong>To:</strong> {email.toName} &lt;{email.to}&gt;</span>
                    <span>{new Date(email.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                  <div className="font-mono text-[10px] text-white">
                    <strong>Subject:</strong> {email.subject}
                  </div>
                  <p className="whitespace-pre-wrap font-mono text-[9px] text-zinc-400 bg-zinc-950 p-2 rounded border border-zinc-900 mt-1 leading-relaxed">
                    {email.body}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-zinc-500 gap-2">
            <MessageSquare className="h-10 w-10 text-zinc-650 animate-bounce" />
            <span className="font-sans text-xs">No contract logs yet. Send a message to initiate collaboration.</span>
          </div>
        ) : (
          messages.map((m: Message) => {
            const isMe = m.sender_id === user?.id;
            const isSys = m.sender_id === 'system';

            if (isSys) {
              return (
                <div key={m.id} className="mx-auto max-w-md rounded-xl bg-blue-950/20 border border-blue-900/20 px-3.5 py-2.5 text-center text-[11px] text-blue-300 font-mono leading-relaxed">
                  {m.content}
                </div>
              );
            }

            return (
              <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-md rounded-2xl px-4 py-2.5 text-left text-xs leading-relaxed ${
                  isMe
                    ? 'bg-zinc-800 border border-zinc-700 text-white rounded-br-none shadow-sm'
                    : 'bg-[#0c0c0e] text-zinc-100 rounded-bl-none border border-zinc-850'
                }`}>
                  <p className="whitespace-pre-wrap">{m.content}</p>
                  <div className="mt-1.5 flex items-center justify-end gap-1 font-mono text-[9px] text-zinc-500">
                    <span>{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {isMe && <CheckCheck className={`h-3 w-3 ${m.is_read ? 'text-blue-500' : 'text-zinc-650'}`} />}
                  </div>
                </div>
              </div>
            );
          })
        )}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="rounded-2xl bg-[#0c0c0e] px-4 py-3 border border-zinc-850 text-zinc-400 flex items-center gap-1 text-xs">
              <span className="h-1 w-1 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="h-1 w-1 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="h-1 w-1 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Footer Chat Input Form */}
      <form onSubmit={handleSend} className="border-t border-zinc-800 bg-[#0c0c0e] p-4 flex gap-2">
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Type message to secure ledger discussion..."
          className="flex-1 rounded-xl border border-zinc-800 bg-[#09090b] px-4 py-2.5 font-sans text-xs text-white placeholder-zinc-500 focus:border-zinc-700 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!content.trim()}
          className="rounded-xl bg-zinc-800 border border-zinc-700 p-2.5 text-white transition hover:bg-zinc-700 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
