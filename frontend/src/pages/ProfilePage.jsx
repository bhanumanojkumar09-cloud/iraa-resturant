import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  LogOut,
  MapPin,
  Plus,
  Trash2,
  Package,
  Calendar,
  User,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatINR } from '../utils/formatters';

export function ProfilePage() {
  useDocumentTitle('Customer Profile', 'Manage your IRAA Restaurant profile, saved addresses, orders, and reservations.');

  const {
    user,
    profile,
    isAdmin,
    addresses,
    orders,
    reservations,
    signOut,
    updateProfileInfo,
    saveAddress,
    deleteAddress,
    updateReservationStatus,
    showToast,
  } = useApp();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    recipient_name: profile?.full_name || '',
    phone: profile?.phone || '',
    address_line_1: '',
    landmark: '',
    city: 'Hyderabad',
    pincode: '500029',
    is_default: true,
  });

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await updateProfileInfo({ full_name: fullName.trim(), phone: phone.trim() });
    } catch (err) {
      showToast(err.message || 'Could not update profile', 'error');
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      await saveAddress(addrForm);
      setShowAddrForm(false);
      setAddrForm({
        label: 'Home',
        recipient_name: fullName || '',
        phone: phone || '',
        address_line_1: '',
        landmark: '',
        city: 'Hyderabad',
        pincode: '500029',
        is_default: false,
      });
    } catch (err) {
      showToast(err.message || 'Could not save address', 'error');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] font-semibold text-iraa-primary">
            Account &amp; History
          </span>
          <h1 className="font-display text-4xl font-bold text-iraa-text mt-1">
            Hello, {profile?.full_name || user.email}
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-iraa-primary text-white text-xs font-semibold"
            >
              <ShieldCheck className="w-4 h-4" /> Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-iraa-border hover:border-red-400 text-xs font-semibold text-iraa-text cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Profile Info & Saved Addresses */}
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleSaveProfile}
            className="p-6 rounded-2xl bg-iraa-surface border border-iraa-border space-y-4"
          >
            <div className="flex items-center gap-2 text-iraa-primary">
              <User className="w-5 h-5" />
              <h2 className="font-display text-2xl font-bold text-iraa-text">
                Personal Details
              </h2>
            </div>
            <div>
              <label className="block text-xs font-semibold text-iraa-muted mb-1">Email</label>
              <input
                type="email"
                disabled
                value={profile?.email || user.email}
                className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-surface-alt text-sm text-iraa-muted"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-iraa-muted mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-iraa-muted mb-1">Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-iraa-primary text-white text-xs font-semibold cursor-pointer"
            >
              Save Changes
            </button>
          </form>

          {/* Saved Addresses */}
          <div className="p-6 rounded-2xl bg-iraa-surface border border-iraa-border space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-iraa-primary">
                <MapPin className="w-5 h-5" />
                <h2 className="font-display text-2xl font-bold text-iraa-text">
                  Saved Addresses
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddrForm((v) => !v)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-iraa-surface-alt text-xs font-semibold text-iraa-primary cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>

            {showAddrForm && (
              <form onSubmit={handleSaveAddress} className="space-y-3 p-4 rounded-xl bg-iraa-bg border border-iraa-border">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={addrForm.label}
                    onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                    placeholder="Label (Home / Work)"
                    className="px-3 py-2 rounded-lg border border-iraa-border bg-white text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={addrForm.pincode}
                    onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                    placeholder="Pincode"
                    className="px-3 py-2 rounded-lg border border-iraa-border bg-white text-xs"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={addrForm.address_line_1}
                  onChange={(e) => setAddrForm({ ...addrForm, address_line_1: e.target.value })}
                  placeholder="House/Flat No, Street, Area"
                  className="w-full px-3 py-2 rounded-lg border border-iraa-border bg-white text-xs"
                />
                <input
                  type="text"
                  value={addrForm.landmark}
                  onChange={(e) => setAddrForm({ ...addrForm, landmark: e.target.value })}
                  placeholder="Landmark"
                  className="w-full px-3 py-2 rounded-lg border border-iraa-border bg-white text-xs"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-iraa-primary text-white text-xs font-semibold cursor-pointer"
                >
                  Save Address
                </button>
              </form>
            )}

            {addresses.length === 0 ? (
              <p className="text-xs text-iraa-muted">No saved delivery addresses yet.</p>
            ) : (
              <div className="space-y-2.5">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="p-3.5 rounded-xl border border-iraa-border bg-iraa-bg flex items-start justify-between gap-2"
                  >
                    <div className="text-xs">
                      <span className="font-bold text-iraa-primary">{addr.label}</span>
                      <p className="text-iraa-text mt-0.5">{addr.address_line_1}</p>
                      <p className="text-iraa-muted">
                        {addr.landmark ? `${addr.landmark}, ` : ''}
                        {addr.city} - {addr.pincode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteAddress(addr.id)}
                      className="text-iraa-muted hover:text-red-600 p-1 cursor-pointer"
                      aria-label="Delete address"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Orders & Reservations */}
        <div className="lg:col-span-7 space-y-6">
          {/* Order History */}
          <div className="p-6 rounded-2xl bg-iraa-surface border border-iraa-border space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-iraa-primary">
                <Package className="w-5 h-5" />
                <h2 className="font-display text-2xl font-bold text-iraa-text">
                  Order History
                </h2>
              </div>
              <Link to="/menu" className="text-xs font-semibold text-iraa-primary hover:underline">
                + New Order
              </Link>
            </div>

            {orders.length === 0 ? (
              <p className="text-xs text-iraa-muted py-4">You haven&apos;t placed any orders yet.</p>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="p-4 rounded-xl border border-iraa-border bg-iraa-bg space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-bold text-iraa-primary">
                          {order.order_number}
                        </span>
                        <span className="text-xs text-iraa-muted ml-2">
                          {new Date(order.created_at).toLocaleString()}
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-iraa-surface border border-iraa-border text-[11px] font-semibold">
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-iraa-muted">
                      {(order.order_items || [])
                        .map((i) => `${i.quantity}× ${i.item_name}`)
                        .join(', ')}
                    </p>
                    <div className="flex items-center justify-between pt-1 text-xs">
                      <span className="font-bold text-iraa-text">
                        Total: {formatINR(order.total_amount)}
                      </span>
                      <Link
                        to={`/order?track=${order.order_number}`}
                        className="text-iraa-primary font-semibold hover:underline"
                      >
                        Track Order →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reservation History */}
          <div className="p-6 rounded-2xl bg-iraa-surface border border-iraa-border space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-iraa-primary">
                <Calendar className="w-5 h-5" />
                <h2 className="font-display text-2xl font-bold text-iraa-text">
                  Table Reservations
                </h2>
              </div>
              <Link
                to="/reservations"
                className="text-xs font-semibold text-iraa-primary hover:underline"
              >
                + Book Table
              </Link>
            </div>

            {reservations.length === 0 ? (
              <p className="text-xs text-iraa-muted py-4">No table reservations yet.</p>
            ) : (
              <div className="space-y-3">
                {reservations.map((res) => (
                  <div
                    key={res.id}
                    className="p-4 rounded-xl border border-iraa-border bg-iraa-bg flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="text-xs space-y-0.5">
                      <span className="font-mono font-bold text-iraa-primary">
                        {res.booking_code}
                      </span>
                      <p className="font-semibold text-iraa-text">
                        {res.reservation_date} at {res.time_slot} • {res.guest_count} Guests
                      </p>
                      <p className="text-iraa-muted">{res.seating_preference}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-iraa-surface border border-iraa-border text-[11px] font-semibold">
                        {res.status}
                      </span>
                      {['Pending', 'Confirmed'].includes(res.status) && (
                        <button
                          type="button"
                          onClick={() => updateReservationStatus(res.id, 'Cancelled')}
                          className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
