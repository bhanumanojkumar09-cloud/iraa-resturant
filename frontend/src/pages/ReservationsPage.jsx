import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Users, CheckCircle2, Phone, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function ReservationsPage() {
  useDocumentTitle(
    'Table Reservations',
    'Book your dining table at IRAA Restaurant, Himayatnagar, Hyderabad. Real-time slot availability and instant confirmation code.'
  );

  const { settings, profile, createReservation, getSlotAvailability, reservations } = useApp();

  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [slotCounts, setSlotCounts] = useState({});
  const [timeSlot, setTimeSlot] = useState('08:00 PM');
  const [guestCount, setGuestCount] = useState(4);
  const [seatingPref, setSeatingPref] = useState('Indoor Dining');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookingResult, setBookingResult] = useState(null);

  useEffect(() => {
    if (profile) {
      setName((v) => v || profile.full_name || '');
      setPhone((v) => v || profile.phone || '');
      setEmail((v) => v || profile.email || '');
    }
  }, [profile]);

  useEffect(() => {
    let active = true;
    getSlotAvailability(date).then((counts) => {
      if (active) setSlotCounts(counts);
    });
    return () => {
      active = false;
    };
  }, [date, reservations, getSlotAvailability]);

  const slots = settings.reservation_slots || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const created = await createReservation({
        customerName: name.trim(),
        customerPhone: phone.trim(),
        customerEmail: email.trim(),
        reservationDate: date,
        timeSlot,
        guestCount,
        seatingPreference: seatingPref,
        specialRequests: specialRequests.trim(),
      });
      setBookingResult(created);
    } catch (err) {
      setError(err.message || 'Could not complete reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="max-w-2xl">
        <span className="text-xs uppercase tracking-[0.2em] font-semibold text-iraa-primary">
          Dine-In Experience
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-iraa-text mt-1">
          Reserve Your Table
        </h1>
        <p className="mt-2 text-sm text-iraa-muted">
          Book lunch or dinner seating at IRAA Restaurant, Himayatnagar. Duplicate reservations for the same slot &amp; phone are automatically prevented.
        </p>
      </div>

      {bookingResult ? (
        <div className="bg-iraa-surface border border-iraa-border rounded-3xl p-8 space-y-5 shadow-sm animate-fade-up">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-2xl bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider font-semibold text-emerald-700">
                Reservation Request Submitted
              </span>
              <h2 className="font-display text-3xl font-bold text-iraa-text">
                Booking Code: <span className="font-mono">{bookingResult.booking_code}</span>
              </h2>
              <p className="text-sm text-iraa-muted mt-1">
                Status: <strong className="text-iraa-primary">{bookingResult.status}</strong> — Our floor host will confirm your table shortly.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-iraa-bg border border-iraa-border text-sm">
            <div>
              <span className="text-xs text-iraa-muted block">Date &amp; Time</span>
              <strong>
                {bookingResult.reservation_date} at {bookingResult.time_slot}
              </strong>
            </div>
            <div>
              <span className="text-xs text-iraa-muted block">Party Size</span>
              <strong>{bookingResult.guest_count} Guests</strong>
            </div>
            <div>
              <span className="text-xs text-iraa-muted block">Seating</span>
              <strong>{bookingResult.seating_preference}</strong>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setBookingResult(null)}
              className="px-5 py-2.5 rounded-xl bg-iraa-primary text-white text-sm font-semibold cursor-pointer"
            >
              Book Another Table
            </button>
            <a
              href={`tel:${(settings.phones?.[0] || '+918121834111').replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-iraa-border text-sm font-semibold text-iraa-text"
            >
              <Phone className="w-4 h-4 text-iraa-primary" /> Call Reception
            </a>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="grid lg:grid-cols-12 gap-8 bg-iraa-surface border border-iraa-border rounded-3xl p-6 sm:p-8 shadow-xs"
        >
          <div className="lg:col-span-7 space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1.5">
                  <Calendar className="w-3.5 h-3.5 inline mr-1" /> Select Date *
                </label>
                <input
                  type="date"
                  min={today}
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1.5">
                  <Users className="w-3.5 h-3.5 inline mr-1" /> Number of Guests *
                </label>
                <select
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Guest' : 'Guests'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Time Slots */}
            <div>
              <label className="block text-xs font-semibold text-iraa-muted mb-2">
                <Clock className="w-3.5 h-3.5 inline mr-1" /> Select Time Slot *
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {slots.map((slotObj) => {
                  const booked = slotCounts[slotObj.slot] || 0;
                  const max = Number(slotObj.max_tables || 8);
                  const remaining = Math.max(0, max - booked);
                  const unavailable = !slotObj.enabled || remaining === 0;
                  return (
                    <button
                      key={slotObj.slot}
                      type="button"
                      disabled={unavailable}
                      onClick={() => setTimeSlot(slotObj.slot)}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        unavailable
                          ? 'opacity-45 bg-iraa-surface-alt border-iraa-border cursor-not-allowed'
                          : timeSlot === slotObj.slot
                          ? 'bg-iraa-primary text-white border-iraa-primary cursor-pointer'
                          : 'bg-iraa-bg border-iraa-border hover:border-iraa-primary cursor-pointer'
                      }`}
                    >
                      <span className="block text-xs font-bold">{slotObj.slot}</span>
                      <span className="block text-[10px] opacity-80">
                        {!slotObj.enabled
                          ? 'Closed'
                          : remaining === 0
                          ? 'Full'
                          : `${remaining} tables left`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1">
                  Seating Preference
                </label>
                <select
                  value={seatingPref}
                  onChange={(e) => setSeatingPref(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                >
                  <option>Indoor Dining</option>
                  <option>Family Lounge</option>
                  <option>Group / Mandi Table</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-iraa-muted mb-1">
                Special Requests (Birthday, Anniversary, High Chair, etc.)
              </label>
              <textarea
                rows={2}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-iraa-primary hover:bg-iraa-primary-hover text-white font-semibold text-sm shadow-sm cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Submitting Request...' : 'Confirm Table Reservation'}
            </button>
          </div>

          <aside className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl bg-iraa-bg border border-iraa-border space-y-3">
              <h2 className="font-display text-2xl font-bold text-iraa-text">
                Dining Information
              </h2>
              <p className="text-xs text-iraa-muted leading-relaxed">
                <strong>Address:</strong> {settings.address}
              </p>
              <p className="text-xs text-iraa-muted">
                <strong>Hours:</strong> {settings.opening_hours?.monday || '12:00 PM – 11:30 PM'} (Weekends up to 12:30 AM)
              </p>
              <p className="text-xs text-iraa-muted">
                <strong>Direct Desk:</strong> {(settings.phones || []).join(' / ')}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-iraa-surface-alt border border-iraa-border flex items-start gap-2.5 text-xs text-iraa-muted">
              <Info className="w-4 h-4 text-iraa-primary shrink-0 mt-0.5" />
              <span>
                Reservations are held for 15 minutes past the booking time. For groups larger than 12 guests, we recommend calling us directly to arrange a dedicated Mandi or family table.
              </span>
            </div>
          </aside>
        </form>
      )}
    </div>
  );
}
