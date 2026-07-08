import React, { useState } from 'react';
import { Service } from '../types';
import { useAppStore } from '../store';
import { Calendar as CalendarIcon, Coins, ShieldCheck, CreditCard, ChevronRight, CheckCircle, ArrowRight, X } from 'lucide-react';

interface BookingModalProps {
  service: Service;
  onClose: () => void;
  onSuccess: () => void;
}

export default function BookingModal({ service, onClose, onSuccess }: BookingModalProps) {
  const { user, bookService } = useAppStore();
  const [step, setStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState('');
  const [stripeProcessing, setStripeProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const platformFee = service.price * 0.10;
  const providerPayout = service.price - platformFee;
  const isBalanceSufficient = user ? user.wallet_balance >= service.price : false;

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate) {
      setError('Please select a project start date.');
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleConfirmEscrow = async () => {
    if (!isBalanceSufficient) {
      setError('Insufficient sandbox wallet balance. Please add test credits.');
      return;
    }

    setStripeProcessing(true);
    setError(null);

    // Simulate Stripe 3D secure process
    setTimeout(async () => {
      try {
        const success = await bookService(service.id);
        if (success) {
          setStep(3);
        } else {
          setError('Stripe smart payment initiation rejected. Please try again.');
          setStripeProcessing(false);
        }
      } catch (err: any) {
        setError(err.message || 'Payment failed.');
        setStripeProcessing(false);
      }
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl rounded-3xl border border-zinc-800 bg-[#0c0c0e] p-6 shadow-2xl relative overflow-hidden">
        {/* Abstract background graphics */}
        <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-blue-500/5 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-40 w-40 rounded-full bg-blue-500/5 blur-3xl" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div className="flex flex-col">
            <span className="font-mono text-[9px] text-blue-400 uppercase tracking-widest font-black">Escrow Escritoire</span>
            <h3 className="font-sans text-lg font-bold text-white">Smart Escrow Checkout</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-zinc-400 hover:bg-zinc-800/40 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Steps indicator */}
        <div className="mt-4 flex items-center justify-center gap-1.5">
          <span className={`h-1 flex-1 rounded-full ${step >= 1 ? 'bg-blue-600' : 'bg-zinc-800'}`} />
          <span className={`h-1 flex-1 rounded-full ${step >= 2 ? 'bg-blue-600' : 'bg-zinc-800'}`} />
          <span className={`h-1 flex-1 rounded-full ${step >= 3 ? 'bg-blue-600' : 'bg-zinc-800'}`} />
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-red-500/10 border border-red-500/20 p-3.5 text-xs text-red-400">
            ⚠️ {error}
          </div>
        )}

        {/* Step 1: Schedule & Start Date Picker */}
        {step === 1 && (
          <form onSubmit={handleNextStep} className="mt-5 space-y-4">
            <div className="rounded-2xl border border-zinc-800/50 bg-[#09090b] p-4">
              <h4 className="font-sans text-sm font-bold text-white line-clamp-1">{service.title}</h4>
              <p className="mt-1 font-sans text-xs text-zinc-400">Offered by {service.provider_name}</p>
            </div>

            <div>
              <label className="block font-sans text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2 flex items-center gap-2">
                <CalendarIcon className="h-3.5 w-3.5 text-blue-500" /> Specify Target Contract Delivery Date
              </label>
              <input
                type="date"
                required
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full rounded-xl border border-zinc-800 bg-[#09090b] px-4 py-3 font-mono text-xs text-white focus:border-zinc-700 focus:outline-none"
              />
            </div>

            <div className="rounded-xl border border-dashed border-zinc-800 p-3 text-[11px] text-zinc-400">
              📆 Contracts are governed by a 48-hour post-completion safety timeout. Providers must deliver verifiable artifacts prior to stake release.
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-zinc-800 px-4 py-2.5 font-sans text-xs font-semibold text-zinc-300 hover:bg-zinc-800"
              >
                Back
              </button>
              <button
                type="submit"
                className="rounded-xl bg-zinc-800 border border-zinc-700 px-5 py-2.5 font-sans text-xs font-bold text-white flex items-center gap-1 hover:bg-zinc-700"
              >
                Continue Setup <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}

        {/* Step 2: Escrow Allocation & Payout formula */}
        {step === 2 && (
          <div className="mt-5 space-y-5">
            <div className="rounded-2xl border border-zinc-800 bg-[#09090b]/80 p-4 space-y-3.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400">Service Base Price</span>
                <span className="font-mono text-white font-bold">{service.price} CRD</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400">NEXUS Platform Fee (10% Escrow)</span>
                <span className="font-mono text-blue-400 font-medium">-{platformFee} CRD</span>
              </div>
              <div className="flex justify-between items-center border-t border-zinc-800 pt-3 text-xs">
                <span className="text-zinc-200 font-semibold">Net Provider Payout (90%)</span>
                <span className="font-mono text-white font-extrabold">{providerPayout} CRD</span>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4 space-y-3">
              <h5 className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest font-bold flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 text-blue-500" /> Stripe Escrow Allocation
              </h5>
              <div className="flex justify-between items-center">
                <div className="flex flex-col text-left">
                  <span className="font-sans text-xs text-white font-bold">Total Security Stake</span>
                  <span className="font-sans text-[10px] text-zinc-500 font-mono">Held in Stripe Smart Vault</span>
                </div>
                <span className="font-mono text-base font-black text-white">{service.price} CRD</span>
              </div>
            </div>

            {!isBalanceSufficient && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-4 text-xs text-amber-300">
                ⚠️ Your sandbox wallet balance ({user?.wallet_balance} credits) is insufficient to hold the escrow stake of {service.price} credits. Please exit and click "+ Fund" on the navigation header to allocate mock funds.
              </div>
            )}

            <div className="flex gap-3 justify-end pt-2">
              <button
                onClick={() => setStep(1)}
                className="rounded-xl border border-zinc-800 px-4 py-2.5 font-sans text-xs font-semibold text-zinc-300 hover:bg-zinc-800"
              >
                Back
              </button>
              <button
                onClick={handleConfirmEscrow}
                disabled={!isBalanceSufficient || stripeProcessing}
                className={`rounded-xl px-5 py-2.5 font-sans text-xs font-bold text-white flex items-center gap-2 transition ${
                  stripeProcessing || !isBalanceSufficient
                    ? 'bg-zinc-900 text-zinc-500 cursor-not-allowed opacity-55 border border-zinc-800'
                    : 'bg-zinc-800 border border-zinc-700 hover:bg-zinc-700'
                }`}
              >
                {stripeProcessing ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Connecting Stripe 3D-Secure...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4 text-blue-400" /> Lock Escrow & Pay
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Success Confirmation */}
        {step === 3 && (
          <div className="mt-5 space-y-5 text-center py-4">
            <div className="mx-auto h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/30">
              <CheckCircle className="h-6 w-6 text-blue-400 animate-pulse" />
            </div>

            <div className="space-y-1">
              <h4 className="font-sans text-base font-black text-white">Smart Escrow Engaged</h4>
              <p className="font-sans text-xs text-zinc-400">Contract has been successfully written to local ledger!</p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-[#09090b]/80 p-4 space-y-3.5 text-left max-w-sm mx-auto">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-500 font-mono text-[11px]">Contract ID</span>
                <span className="font-mono text-white font-medium">BKG-MOCK-LOCKED</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-500 font-mono text-[11px]">Platform Fee (10%)</span>
                <span className="font-mono text-blue-400">{platformFee} CRD</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-500 font-mono text-[11px]">Provider Payout (90%)</span>
                <span className="font-mono text-purple-400">{providerPayout} CRD</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={onSuccess}
                className="w-full max-w-xs rounded-xl bg-zinc-800 border border-zinc-700 py-3 font-sans text-xs font-bold text-white flex items-center justify-center gap-1.5 mx-auto hover:bg-zinc-700"
              >
                Access Contract Workroom <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
