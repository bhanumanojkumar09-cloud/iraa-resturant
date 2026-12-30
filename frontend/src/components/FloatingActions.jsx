import React from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function FloatingActions() {
  const { settings } = useApp();
  const primaryPhone = settings.phones?.[0] || '+91 81218 34111';
  const waDigits = String(settings.whatsapp_number || '+918121834111').replace(/\D/g, '');

  return (
    <div className="fixed bottom-5 right-5 z-30 flex items-center gap-2.5">
      <a
        href={`tel:${primaryPhone.replace(/\s+/g, '')}`}
        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-iraa-surface border border-iraa-border text-iraa-text shadow-md hover:border-iraa-primary text-xs font-semibold"
        aria-label="Call IRAA Restaurant"
      >
        <Phone className="w-4 h-4 text-iraa-primary" />
        <span className="hidden sm:inline">Call</span>
      </a>
      <a
        href={`https://wa.me/${waDigits}?text=${encodeURIComponent('Hi IRAA Restaurant, I have a question regarding menu / table booking.')}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1B6B46] hover:bg-[#155738] text-white shadow-md text-xs font-semibold"
        aria-label="WhatsApp IRAA Restaurant"
      >
        <MessageCircle className="w-4 h-4" />
        <span>WhatsApp</span>
      </a>
    </div>
  );
}
