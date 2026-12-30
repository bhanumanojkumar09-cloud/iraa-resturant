import React, { useState } from 'react';
import { MapPin, Phone, Clock, MessageCircle, Instagram, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function ContactPage() {
  useDocumentTitle(
    'Contact Us',
    'Contact IRAA Restaurant in Himayatnagar, Hyderabad. Phone numbers, WhatsApp, opening hours, address, and Google Maps directions.'
  );

  const { settings, showToast } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const phones = Array.isArray(settings.phones) ? settings.phones : ['+91 81218 34111', '+91 63000 10094'];
  const waNum = String(settings.whatsapp_number || '+918121834111').replace(/\D/g, '');

  const handleInquiry = (e) => {
    e.preventDefault();
    setSent(true);
    showToast('Thank you! You can also reach our desk immediately via phone or WhatsApp.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="max-w-2xl">
        <span className="text-xs uppercase tracking-[0.2em] font-semibold text-iraa-primary">
          Get In Touch
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-iraa-text mt-1">
          Contact IRAA Restaurant
        </h1>
        <p className="mt-2 text-sm text-iraa-muted">
          Questions about private group dining, catering, menu availability, or reservations? Reach us directly.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-5">
          <div className="p-6 rounded-2xl bg-iraa-surface border border-iraa-border space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-iraa-accent shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-iraa-text">Published Address</h2>
                <p className="text-sm text-iraa-muted mt-0.5 leading-relaxed">
                  {settings.address}
                </p>
                <a
                  href={settings.google_maps_link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block mt-1.5 text-xs font-semibold text-iraa-primary hover:underline"
                >
                  Open Directions in Google Maps →
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-3 border-t border-iraa-border">
              <Phone className="w-5 h-5 text-iraa-accent shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-iraa-text">Phone Numbers</h2>
                <div className="mt-1 space-y-1">
                  {phones.map((ph) => (
                    <a
                      key={ph}
                      href={`tel:${ph.replace(/\s+/g, '')}`}
                      className="block text-sm font-semibold text-iraa-primary hover:underline"
                    >
                      {ph}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-3 border-t border-iraa-border">
              <Clock className="w-5 h-5 text-iraa-accent shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-iraa-text">Opening Hours</h2>
                <p className="text-xs text-iraa-muted mt-1">
                  Monday – Thursday: {settings.opening_hours?.monday || '12:00 PM – 11:30 PM'}
                </p>
                <p className="text-xs text-iraa-muted">
                  Friday – Sunday: {settings.opening_hours?.friday || '12:00 PM – 12:30 AM'}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-iraa-border flex flex-wrap gap-2.5">
              <a
                href={`https://wa.me/${waNum}?text=${encodeURIComponent('Hi IRAA Restaurant, I have a question.')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B6B46] text-white text-xs font-semibold"
              >
                <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
              </a>
              <a
                href={settings.instagram_url || 'https://www.instagram.com/'}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-iraa-border text-iraa-text text-xs font-semibold hover:border-iraa-primary"
              >
                <Instagram className="w-4 h-4 text-iraa-accent" /> Instagram
              </a>
            </div>
          </div>

          <form
            onSubmit={handleInquiry}
            className="p-6 rounded-2xl bg-iraa-surface border border-iraa-border space-y-3"
          >
            <h2 className="font-display text-2xl font-bold text-iraa-text">
              Send an Inquiry
            </h2>
            {sent ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                Your message has been noted. For immediate confirmation, please call {phones[0]} or message us on WhatsApp.
              </div>
            ) : (
              <>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Event enquiry, group table, feedback..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-iraa-primary text-white text-sm font-semibold cursor-pointer"
                >
                  <Send className="w-4 h-4" /> Send Message
                </button>
              </>
            )}
          </form>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl overflow-hidden border border-iraa-border bg-iraa-surface-alt h-full min-h-[420px]">
            <iframe
              title="IRAA Restaurant Himayatnagar Google Map"
              src="https://maps.google.com/maps?q=Himayatnagar,Hyderabad,Telangana&t=&z=14&ie=UTF8&iwloc=&output=embed"
              className="w-full h-full min-h-[420px] border-0"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
