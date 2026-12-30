import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, MapPin, Clock, Instagram, MessageCircle } from 'lucide-react';
import { IraaLogo } from './Logo';
import { useApp } from '../context/AppContext';

export function Footer() {
  const { settings } = useApp();
  const phones = Array.isArray(settings.phones) ? settings.phones : ['+91 81218 34111'];
  const waNum = String(settings.whatsapp_number || '+918121834111').replace(/\D/g, '');

  return (
    <footer className="bg-[#1D2B30] text-[#EFE9DF] mt-16 border-t border-iraa-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <IraaLogo logoUrl={settings.logo_url} light />
          <p className="mt-4 text-sm text-[#D6CEC2] leading-relaxed">
            {settings.tagline}
          </p>
          <p className="mt-3 text-xs text-[#B5ACA0]">
            Cuisines: {(settings.cuisines || []).join(' • ')}
          </p>
          <div className="mt-5 flex items-center gap-3">
            <a
              href={settings.instagram_url || 'https://www.instagram.com/'}
              target="_blank"
              rel="noreferrer"
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
              aria-label="IRAA Instagram"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href={`https://wa.me/${waNum}?text=${encodeURIComponent('Hello IRAA Restaurant, I would like to inquire about dining / ordering.')}`}
              target="_blank"
              rel="noreferrer"
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
              aria-label="WhatsApp IRAA Restaurant"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="font-display text-xl font-bold text-white mb-4">Quick Links</h3>
          <ul className="space-y-2.5 text-sm text-[#D6CEC2]">
            <li><Link to="/menu" className="hover:text-white">Full Food Menu</Link></li>
            <li><Link to="/order" className="hover:text-white">Online Ordering &amp; Track Order</Link></li>
            <li><Link to="/reservations" className="hover:text-white">Table Reservations</Link></li>
            <li><Link to="/gallery" className="hover:text-white">Restaurant Gallery</Link></li>
            <li><Link to="/about" className="hover:text-white">About IRAA</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact &amp; Directions</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-xl font-bold text-white mb-4">Opening Hours</h3>
          <div className="flex items-start gap-2.5 text-sm text-[#D6CEC2]">
            <Clock className="w-4 h-4 text-[#E7A67E] shrink-0 mt-1" />
            <div className="space-y-1.5">
              <p>Mon – Thu: {settings.opening_hours?.monday || '12:00 PM – 11:30 PM'}</p>
              <p>Fri – Sun: {settings.opening_hours?.friday || '12:00 PM – 12:30 AM'}</p>
              <p className="text-xs text-[#A89F93] pt-1">
                Dine-in • Takeaway • Online Delivery
              </p>
              <p className="text-xs text-[#A89F93]">
                Approx. cost for two: ₹{settings.cost_for_two || 1000}
              </p>
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-display text-xl font-bold text-white mb-4">Visit &amp; Contact</h3>
          <div className="space-y-3 text-sm text-[#D6CEC2]">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#E7A67E] shrink-0 mt-1" />
              <a
                href={settings.google_maps_link}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white leading-relaxed"
              >
                {settings.address}
              </a>
            </div>
            {phones.map((phone) => (
              <div key={phone} className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#E7A67E] shrink-0" />
                <a href={`tel:${phone.replace(/\s+/g, '')}`} className="hover:text-white">
                  {phone}
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#A89F93]">
          <p>© {new Date().getFullYear()} {settings.restaurant_name}, Himayatnagar, Hyderabad. All rights reserved.</p>
          <p>Menu prices &amp; hours reflect public listing references; confirm live availability at checkout or call us.</p>
        </div>
      </div>
    </footer>
  );
}
