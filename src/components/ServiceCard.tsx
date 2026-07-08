import React, { useState } from 'react';
import { Service } from '../types';
import { useAppStore } from '../store';
import { ShieldAlert, Flag, User, Check, AlertCircle } from 'lucide-react';

export interface ServiceCardProps {
  service: Service;
  onBookClick: (service: Service) => void;
}

const ServiceCard: React.FC<ServiceCardProps> = ({ service, onBookClick }) => {
  const { user, flagService } = useAppStore();
  const [flagged, setFlagged] = useState(false);
  const [isFlagging, setIsFlagging] = useState(false);

  const handleFlag = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (flagged || isFlagging) return;
    
    setIsFlagging(true);
    try {
      await flagService(service.id);
      setFlagged(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsFlagging(false);
    }
  };

  const isOwner = user?.id === service.provider_id;

  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800 bg-[#0c0c0e]/80 backdrop-blur-md p-5 transition-all duration-300 hover:border-zinc-700 hover:bg-[#0c0c0e] hover:shadow-[0_8px_30px_rgb(0,0,0,0.6)]">
      {/* Glow effect on hover */}
      <div className="absolute -inset-px -z-10 rounded-2xl bg-gradient-to-tr from-blue-500/0 to-blue-500/0 opacity-0 blur-xl transition-all duration-300 group-hover:from-blue-500/2 group-hover:to-blue-500/5 group-hover:opacity-100" />
      
      <div>
        {/* Service Header / Thumbnail */}
        <div className="relative mb-4 overflow-hidden rounded-xl border border-zinc-800/50 bg-black/20">
          <img
            src={service.image_url}
            alt={service.title}
            className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span className="absolute left-3 top-3 rounded-md border border-teal-500/30 bg-teal-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-teal-400 uppercase tracking-widest backdrop-blur-sm">
            {service.category}
          </span>

          <button
            onClick={handleFlag}
            className={`absolute right-3 top-3 flex items-center justify-center rounded-xl p-2 transition backdrop-blur-md ${
              flagged
                ? 'bg-red-500/20 border border-red-500/40 text-red-400'
                : 'bg-[#09090b]/80 border border-zinc-800 text-zinc-400 hover:bg-red-500/20 hover:border-red-500/20 hover:text-red-400'
            }`}
            title="Flag Service as Fraudulent/Violative"
          >
            <Flag className={`h-3.5 w-3.5 ${flagged ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Title */}
        <h3 className="line-clamp-2 font-sans text-base font-bold text-white transition duration-300 group-hover:text-teal-400">
          {service.title}
        </h3>

        {/* Description */}
        <p className="mt-2 line-clamp-3 font-sans text-xs leading-relaxed text-zinc-400">
          {service.description}
        </p>
      </div>

      <div className="mt-5 space-y-4">
        {/* Provider details */}
        <div className="flex items-center justify-between border-t border-zinc-800/80 pt-4">
          <div className="flex items-center gap-2">
            <img
              src={service.provider_avatar}
              alt={service.provider_name}
              className="h-6 w-6 rounded-full border border-zinc-800"
            />
            <span className="font-sans text-[11px] font-semibold text-zinc-300 line-clamp-1">
              {service.provider_name}
            </span>
          </div>

          <div className="flex flex-col text-right">
            <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest">Rate</span>
            <span className="font-mono text-sm font-black text-white">
              {service.price} <span className="text-[10px] font-bold text-zinc-400">CRD</span>
            </span>
          </div>
        </div>

        {/* Action Button */}
        {isOwner ? (
          <div className="w-full rounded-xl bg-zinc-900/40 py-2.5 text-center font-mono text-[10px] text-zinc-500 uppercase tracking-widest font-bold border border-dashed border-zinc-800">
            Your Service Listing
          </div>
        ) : (
          <button
            onClick={() => onBookClick(service)}
            className="w-full rounded-xl bg-zinc-800 border border-zinc-700 py-2.5 font-sans text-xs font-bold text-white transition hover:bg-zinc-700 hover:scale-[1.01] active:scale-100"
          >
            Initiate Escrow Contract
          </button>
        )}
      </div>
    </div>
  );
};

export default ServiceCard;
