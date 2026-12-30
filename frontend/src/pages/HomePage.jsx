import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Phone,
  Sparkles,
  Star,
  Tag,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { FoodCard } from '../components/FoodCard';
import { GUEST_HIGHLIGHTS } from '../data/initialData';

export function HomePage() {
  useDocumentTitle(
    'Welcome',
    'IRAA Restaurant in Himayatnagar, Hyderabad. Authentic Hyderabadi Biryani, Arabian Mandi, Tandoori, North & South Indian, Mughlai, and Continental dining.'
  );

  const { settings, categories, menuItems, galleryImages, coupons } = useApp();

  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));
  const todaysSpecials = menuItems.filter((m) => m.is_todays_special && m.is_available).slice(0, 4);
  const popularDishes = menuItems.filter((m) => m.is_popular && m.is_available).slice(0, 4);
  const featuredItems = menuItems.filter((m) => m.is_available).slice(0, 6);
  const activeCoupons = coupons.filter((c) => c.is_active);
  const featuredGallery = galleryImages.slice(0, 4);
  const phones = Array.isArray(settings.phones) ? settings.phones : ['+91 81218 34111', '+91 63000 10094'];

  return (
    <div className="space-y-20">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#182B31] text-white">
        <img
          src={settings.hero_image_url || '/images/placeholders/exterior.jpg'}
          alt="IRAA Restaurant architectural dining facade"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-[#14262B]/65" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-medium tracking-wide text-[#F6E4C9] mb-6">
              <MapPin className="w-3.5 h-3.5 text-[#E7A67E]" />
              Himayatnagar, Hyderabad • Dine-in • Takeaway • Delivery
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-white">
              Welcome to IRAA Restaurant
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#EDE6DA] leading-relaxed max-w-2xl">
              {settings.tagline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-iraa-text hover:bg-[#F2ECE1] font-semibold text-sm shadow-sm"
              >
                Explore Our Menu <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/order"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-iraa-accent hover:bg-[#9D4E29] text-white font-semibold text-sm shadow-sm"
              >
                Order Now
              </Link>
              <Link
                to="/reservations"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/40 bg-white/10 hover:bg-white/20 text-white font-semibold text-sm"
              >
                <Calendar className="w-4 h-4" /> Book a Table
              </Link>
            </div>

            <div className="mt-10 pt-6 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-[#DFD7C8]">
              <div>
                <span className="block text-white font-semibold text-sm">Multi-Cuisine</span>
                North, South, Arabian &amp; Mughlai
              </div>
              <div>
                <span className="block text-white font-semibold text-sm">Cost for Two</span>
                Approx. ₹{settings.cost_for_two || 1000}
              </div>
              <div>
                <span className="block text-white font-semibold text-sm">Opening Hours</span>
                12:00 PM – 11:30 PM+
              </div>
              <div>
                <span className="block text-white font-semibold text-sm">Direct Desk</span>
                {phones[0]}
              </div>
            </div>
          </div>

          {settings.hero_is_placeholder && (
            <div className="mt-6 inline-block px-3 py-1 rounded-lg bg-black/45 border border-white/15 text-[11px] text-white/80">
              Illustrative facade preview — Restaurant admin can upload verified IRAA exterior photo in Admin Dashboard.
            </div>
          )}
        </div>
      </section>

      {/* SPECIAL OFFERS BANNER */}
      {activeCoupons.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-10">
          <div className="bg-iraa-surface border border-iraa-border rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-3 rounded-xl bg-iraa-accent-soft text-iraa-accent shrink-0">
                <Tag className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-widest font-bold text-iraa-accent">
                  Direct Ordering Offers
                </span>
                <h2 className="font-display text-2xl font-bold text-iraa-text">
                  {activeCoupons[0].title}
                </h2>
                <p className="text-sm text-iraa-muted">{activeCoupons[0].description}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {activeCoupons.map((cpn) => (
                <Link
                  key={cpn.id}
                  to={`/order?coupon=${cpn.code}`}
                  className="px-4 py-2 rounded-xl border border-dashed border-iraa-primary bg-iraa-bg text-iraa-primary font-mono text-xs font-bold hover:bg-iraa-primary hover:text-white"
                >
                  Use {cpn.code}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ABOUT IRAA PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <div className="relative rounded-3xl overflow-hidden border border-iraa-border bg-iraa-surface-alt aspect-[16/10] shadow-sm">
            <img
              src="/images/placeholders/dining-area.jpg"
              alt="IRAA Restaurant dining interior preview"
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-3 left-3 px-3 py-1 rounded-lg bg-black/65 text-white text-[11px]">
              Illustrative Interior Preview • Replaceable in Admin
            </span>
          </div>
        </div>
        <div className="lg:col-span-6 space-y-4">
          <span className="text-xs uppercase tracking-[0.2em] font-semibold text-iraa-primary">
            About IRAA Restaurant
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-iraa-text leading-tight">
            Crafted for Unhurried Family Dinners &amp; Authentic Flavours
          </h2>
          <p className="text-iraa-muted text-sm sm:text-base leading-relaxed">
            Located in Himayatnagar, Hyderabad, IRAA Restaurant brings together slow-cooked Hyderabadi Dum Biryani, smoky Arabian Mandi platters, clay-oven Tandoori kebabs, and comforting North &amp; South Indian curries under one roof.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-iraa-surface border border-iraa-border">
              <p className="font-display text-2xl font-bold text-iraa-primary">5 Cuisines</p>
              <p className="text-xs text-iraa-muted mt-1">North &amp; South Indian, Mughlai, Arabian &amp; Continental</p>
            </div>
            <div className="p-4 rounded-2xl bg-iraa-surface border border-iraa-border">
              <p className="font-display text-2xl font-bold text-iraa-accent">12 Categories</p>
              <p className="text-xs text-iraa-muted mt-1">Curated starters, mandi, biryanis, curries &amp; desserts</p>
            </div>
          </div>
          <div className="pt-2">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-sm font-semibold text-iraa-primary hover:underline"
            >
              Read our story &amp; dining details <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* FOOD CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] font-semibold text-iraa-primary">
              Browse By Course
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-iraa-text mt-1">
              Food Categories
            </h2>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-iraa-primary hover:underline"
          >
            View Complete Menu <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {categories
            .filter((c) => c.is_active)
            .map((cat) => (
              <Link
                key={cat.id}
                to={`/menu?category=${cat.slug}`}
                className="p-4 rounded-2xl bg-iraa-surface border border-iraa-border hover:border-iraa-primary hover:shadow-sm transition-all flex flex-col justify-between min-h-[108px]"
              >
                <UtensilsCrossed className="w-5 h-5 text-iraa-accent mb-3" />
                <div>
                  <h3 className="font-semibold text-sm text-iraa-text">{cat.name}</h3>
                  <p className="text-[11px] text-iraa-muted mt-0.5 line-clamp-1">
                    {menuItems.filter((m) => m.category_id === cat.id).length} items
                  </p>
                </div>
              </Link>
            ))}
        </div>
      </section>

      {/* TODAY'S SPECIALS */}
      {todaysSpecials.length > 0 && (
        <section className="bg-iraa-surface-alt py-16 border-y border-iraa-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] font-semibold text-iraa-accent">
                  <Sparkles className="w-3.5 h-3.5" /> Chef&apos;s Spotlight
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-iraa-text mt-1">
                  Today&apos;s Specials
                </h2>
              </div>
              <Link
                to="/menu?filter=special"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-iraa-primary hover:underline"
              >
                See all specials <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {todaysSpecials.map((item) => (
                <FoodCard
                  key={item.id}
                  item={item}
                  categoryName={categoryMap[item.category_id]}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* POPULAR DISHES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] font-semibold text-iraa-primary">
              Guest Favourites
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-iraa-text mt-1">
              Popular Dishes
            </h2>
          </div>
          <Link
            to="/menu?filter=popular"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-iraa-primary hover:underline"
          >
            Order popular dishes <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularDishes.map((item) => (
            <FoodCard
              key={item.id}
              item={item}
              categoryName={categoryMap[item.category_id]}
            />
          ))}
        </div>
      </section>

      {/* FEATURED MENU HIGHLIGHTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] font-semibold text-iraa-primary">
              From Our Kitchen
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-iraa-text mt-1">
              Featured Menu Items
            </h2>
          </div>
          <Link
            to="/menu"
            className="px-4 py-2 rounded-xl border border-iraa-primary text-iraa-primary hover:bg-iraa-primary hover:text-white text-sm font-semibold"
          >
            Full Menu &amp; Search
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredItems.map((item) => (
            <FoodCard
              key={item.id}
              item={item}
              categoryName={categoryMap[item.category_id]}
            />
          ))}
        </div>
      </section>

      {/* GALLERY PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] font-semibold text-iraa-primary">
              Visual Showcase
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-iraa-text mt-1">
              Restaurant Gallery
            </h2>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-iraa-primary hover:underline"
          >
            Open Full Gallery <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredGallery.map((img) => (
            <Link
              key={img.id}
              to="/gallery"
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-iraa-border bg-iraa-surface-alt"
            >
              <img
                src={img.image_url}
                alt={img.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/75 via-black/35 to-transparent text-white">
                <span className="text-[10px] uppercase tracking-wider text-white/80 block">
                  {img.category} {img.is_placeholder ? '• Preview' : ''}
                </span>
                <p className="text-sm font-semibold leading-snug">{img.title}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CUSTOMER REVIEWS */}
      <section className="bg-iraa-surface-alt py-16 border-y border-iraa-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs uppercase tracking-[0.2em] font-semibold text-iraa-primary">
              Dining Impressions
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-iraa-text mt-1">
              What Guests Love About IRAA
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {GUEST_HIGHLIGHTS.map((rev) => (
              <article
                key={rev.id}
                className="p-6 rounded-2xl bg-iraa-surface border border-iraa-border shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-iraa-accent mb-3">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-iraa-text leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-iraa-border/70">
                  <p className="text-sm font-bold text-iraa-text">{rev.guest}</p>
                  <p className="text-xs text-iraa-muted">{rev.source}</p>
                  <p className="text-[11px] font-medium text-iraa-primary mt-1">
                    Tried: {rev.dish}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* OPENING HOURS & LOCATION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-iraa-surface border border-iraa-border p-6 sm:p-10 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs uppercase tracking-[0.2em] font-semibold text-iraa-primary">
              Plan Your Visit
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-iraa-text">
              Visit Us in Himayatnagar, Hyderabad
            </h2>
            <div className="space-y-3 text-sm text-iraa-muted">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-iraa-accent shrink-0 mt-1" />
                <span className="text-iraa-text font-medium">{settings.address}</span>
              </p>
              <p className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-iraa-accent shrink-0 mt-1" />
                <span>
                  Mon–Thu: {settings.opening_hours?.monday || '12:00 PM – 11:30 PM'} | Fri–Sun: {settings.opening_hours?.friday || '12:00 PM – 12:30 AM'}
                </span>
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                {phones.map((ph) => (
                  <a
                    key={ph}
                    href={`tel:${ph.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1.5 text-iraa-primary font-semibold hover:underline"
                  >
                    <Phone className="w-4 h-4" /> {ph}
                  </a>
                ))}
              </div>
            </div>
            <div className="pt-3 flex flex-wrap gap-3">
              <Link
                to="/reservations"
                className="px-5 py-3 rounded-xl bg-iraa-primary hover:bg-iraa-primary-hover text-white text-sm font-semibold"
              >
                Reserve a Table
              </Link>
              <a
                href={settings.google_maps_link}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-3 rounded-xl border border-iraa-border hover:border-iraa-primary text-iraa-text text-sm font-semibold"
              >
                Open Google Maps
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-iraa-border bg-iraa-surface-alt h-64">
              <iframe
                title="IRAA Restaurant Himayatnagar Location"
                src="https://maps.google.com/maps?q=Himayatnagar,Hyderabad,Telangana&t=&z=14&ie=UTF8&iwloc=&output=embed"
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
