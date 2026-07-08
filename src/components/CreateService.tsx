import React, { useState } from 'react';
import { useAppStore } from '../store';
import { PackageOpen, Sparkles, CheckCircle, ArrowRight, FileText, BadgeCent, Compass } from 'lucide-react';

export default function CreateService() {
  const { user, fetchServices, setActiveView } = useAppStore();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Smart Contracts');
  const [imgUrl, setImgUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !price) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('nexus_token');
      const res = await fetch('/api/services', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          description,
          price: Number(price),
          category,
          image_url: imgUrl || undefined
        })
      });

      if (res.ok) {
        setSuccess(true);
        setTitle('');
        setDescription('');
        setPrice('');
        await fetchServices();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="mx-auto max-w-xl text-center py-12 space-y-6">
        <div className="mx-auto h-16 w-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
          <CheckCircle className="h-8 w-8 text-emerald-400 animate-pulse" />
        </div>
        
        <div className="space-y-2 text-center">
          <h2 className="font-sans text-xl font-extrabold text-white">Service Offering Registered</h2>
          <p className="font-sans text-xs text-zinc-400 max-w-sm mx-auto">
            Your decentralized service template is now live in the global marketplace listings ledger.
          </p>
        </div>

        <button
          onClick={() => {
            setSuccess(false);
            setActiveView('marketplace');
          }}
          className="rounded-xl bg-teal-600 hover:bg-teal-700 px-6 py-3 font-sans text-xs font-bold text-white shadow-md inline-flex items-center gap-1.5 transition"
        >
          Explore Marketplace <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl text-left bg-[#0c0c0e] p-6 rounded-2xl border border-zinc-800 space-y-6">
      <div className="flex flex-col gap-1.5 border-b border-zinc-800 pb-4">
        <span className="font-mono text-[9px] text-teal-400 uppercase tracking-widest font-black flex items-center gap-1">
          <Sparkles className="h-3 w-3" /> Offer Professional Service
        </span>
        <h2 className="font-sans text-lg font-black text-white">Create Service Contract Template</h2>
        <p className="font-sans text-xs text-zinc-400">
          Set your price and specifications. Other users will allocate safety stakes in simulated escrows to book your service.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-teal-400" /> Service Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Identity Theft Recovery Assistance"
              className="w-full rounded-xl border border-zinc-800 bg-[#020813] px-3.5 py-2.5 font-sans text-xs text-white placeholder-zinc-500 focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5 text-teal-400" /> Select Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-[#020813] px-3.5 py-2.5 font-sans text-xs text-white focus:border-teal-500 focus:outline-none"
            >
              <option value="Digital Forensics">Digital Forensics</option>
              <option value="Incident Reporting">Incident Reporting</option>
              <option value="Scam Prevention">Scam Prevention</option>
              <option value="Legal Advice">Legal Advice</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <BadgeCent className="h-3.5 w-3.5 text-teal-400" /> Price Rate (Credits)
            </label>
            <input
              type="number"
              required
              min="10"
              max="5000"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 500"
              className="w-full rounded-xl border border-zinc-800 bg-[#020813] px-3.5 py-2.5 font-sans text-xs text-white placeholder-zinc-500 focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
              Service Cover Image URL (Optional)
            </label>
            <input
              type="url"
              value={imgUrl}
              onChange={(e) => setImgUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-xl border border-zinc-800 bg-[#020813] px-3.5 py-2.5 font-sans text-xs text-white placeholder-zinc-500 focus:border-teal-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
            Full Scope of Delivery Description
          </label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write details about your deliverables, forensic tools, and estimated investigation duration..."
            className="w-full rounded-xl border border-zinc-800 bg-[#020813] px-3.5 py-2.5 font-sans text-xs text-white placeholder-zinc-500 focus:border-teal-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-teal-500 hover:bg-teal-600 py-3 font-sans text-xs font-bold text-white shadow-lg transition disabled:opacity-50"
        >
          {loading ? 'Publishing Service Proposal...' : 'Publish Service Listing'}
        </button>
      </form>
    </div>
  );
}
