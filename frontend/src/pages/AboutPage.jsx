import React from 'react';
import { Link } from 'react-router-dom';
import { Utensils, ShieldCheck, Users, Clock, MapPin, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function AboutPage() {
  useDocumentTitle(
    'About Us',
    'Learn about IRAA Restaurant in Himayatnagar, Hyderabad — our multi-cuisine heritage, contemporary dining spaces, and hospitality.'
  );

  const { settings } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <div className="max-w-3xl">
        <span className="text-xs uppercase tracking-[0.2em] font-semibold text-iraa-primary">
          Our Story &amp; Architecture
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-iraa-text mt-2 leading-tight">
          Warm Hyderabadi Hospitality Meets Multi-Cuisine Craft
        </h1>
        <p className="mt-4 text-base text-iraa-muted leading-relaxed">
          Located at {settings.address}, IRAA Restaurant was built to offer families, friends, and food enthusiasts a welcoming space where Hyderabadi Dum Biryanis, traditional Arabian Mandi, charcoal Tandoori dishes, and Indian &amp; Continental favourites come together.
        </p>
      </div>

      {/* Building & Seating Showcase */}
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="rounded-3xl overflow-hidden border border-iraa-border bg-iraa-surface">
          <div className="aspect-[16/10] bg-iraa-surface-alt relative">
            <img
              src={settings.hero_image_url || '/images/placeholders/exterior.jpg'}
              alt="IRAA Restaurant building preview"
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-3 left-3 px-3 py-1 rounded-lg bg-black/65 text-white text-[11px]">
              Illustrative Exterior Preview — Replace with real photo in Admin
            </span>
          </div>
          <div className="p-6">
            <h2 className="font-display text-2xl font-bold text-iraa-text">
              Architectural Presence
            </h2>
            <p className="mt-2 text-sm text-iraa-muted leading-relaxed">
              Designed around inviting archways, warm wood-textured accents, and calm sandstone tones, IRAA creates a relaxed transition from bustling Himayatnagar streets into a serene dining sanctuary.
            </p>
          </div>
        </div>

        <div className="rounded-3xl overflow-hidden border border-iraa-border bg-iraa-surface">
          <div className="aspect-[16/10] bg-iraa-surface-alt relative">
            <img
              src="/images/placeholders/dining-area.jpg"
              alt="IRAA Restaurant interior seating preview"
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-3 left-3 px-3 py-1 rounded-lg bg-black/65 text-white text-[11px]">
              Illustrative Seating Preview — Replace with real photo in Admin
            </span>
          </div>
          <div className="p-6">
            <h2 className="font-display text-2xl font-bold text-iraa-text">
              Comfortable Seating &amp; Ambience
            </h2>
            <p className="mt-2 text-sm text-iraa-muted leading-relaxed">
              Thoughtfully spaced family tables, warm ambient lighting, and dedicated group seating make IRAA ideal for weekday lunches, weekend family dinners, and celebratory Mandi feasts.
            </p>
          </div>
        </div>
      </div>

      {/* Pillars */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            icon: Utensils,
            title: '5 Distinct Cuisines',
            desc: 'North Indian, South Indian, Mughlai, Arabian Mandi, and Continental plates freshly prepared to order.',
          },
          {
            icon: Users,
            title: 'Dine-In, Takeaway & Delivery',
            desc: 'Full table service alongside careful packaging for takeaway pickups and direct local delivery.',
          },
          {
            icon: Clock,
            title: 'Lunch Through Late Night',
            desc: 'Open daily from 12:00 PM till 11:30 PM (and up to 12:30 AM on weekends, subject to verification).',
          },
          {
            icon: ShieldCheck,
            title: 'Transparent Operations',
            desc: 'Clear pricing around ₹1,000 for two, live order tracking, and verified direct restaurant communication.',
          },
        ].map((card) => (
          <div
            key={card.title}
            className="p-6 rounded-2xl bg-iraa-surface border border-iraa-border"
          >
            <div className="w-10 h-10 rounded-xl bg-iraa-surface-alt text-iraa-primary flex items-center justify-center mb-4">
              <card.icon className="w-5 h-5" />
            </div>
            <h3 className="font-display text-xl font-bold text-iraa-text">{card.title}</h3>
            <p className="mt-2 text-xs text-iraa-muted leading-relaxed">{card.desc}</p>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="rounded-3xl bg-iraa-primary text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-white/75 font-semibold flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" /> Himayatnagar, Hyderabad
          </p>
          <h2 className="font-display text-3xl font-bold mt-1">
            Ready to Dine or Order From IRAA?
          </h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-iraa-text font-semibold text-sm"
          >
            Explore Menu <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/reservations"
            className="px-5 py-3 rounded-xl bg-iraa-accent text-white font-semibold text-sm"
          >
            Book a Table
          </Link>
        </div>
      </div>
    </div>
  );
}
