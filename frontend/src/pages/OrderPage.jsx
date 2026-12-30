import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  Plus,
  Minus,
  Trash2,
  Tag,
  CheckCircle2,
  Clock,
  CreditCard,
  Smartphone,
  Banknote,
  Search,
  MapPin,
  AlertCircle,
  Truck,
  ChefHat,
  PackageCheck,
  QrCode,
  Copy,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { DietaryBadge } from '../components/DietaryBadge';
import { formatINR, ORDER_STEPS } from '../utils/formatters';
import { RAZORPAY_KEY_ID, supabase, isSupabaseConfigured } from '../lib/supabase';

function OrderStepper({ status }) {
  if (status === 'Rejected' || status === 'Cancelled') {
    return (
      <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold">
        Order Status: {status}
      </div>
    );
  }
  const activeIdx = Math.max(0, ORDER_STEPS.indexOf(status));
  const icons = [Clock, CheckCircle2, ChefHat, Truck, PackageCheck];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
      {ORDER_STEPS.map((step, idx) => {
        const Icon = icons[idx];
        const done = idx <= activeIdx;
        return (
          <div
            key={step}
            className={`p-3 rounded-xl border text-center transition-all ${
              done
                ? 'bg-iraa-primary text-white border-iraa-primary'
                : 'bg-iraa-bg text-iraa-muted border-iraa-border'
            }`}
          >
            <Icon className="w-4 h-4 mx-auto mb-1.5" />
            <p className="text-[11px] font-semibold leading-tight">{step}</p>
          </div>
        );
      })}
    </div>
  );
}

export function OrderPage() {
  useDocumentTitle(
    'Online Ordering & Track Order',
    'Order food online from IRAA Restaurant Himayatnagar with live order tracking, UPI, Cash on Delivery, or card payments.'
  );

  const [searchParams] = useSearchParams();
  const {
    cart,
    settings,
    coupons,
    addresses,
    user,
    profile,
    orders,
    appliedCouponCode,
    updateCartQty,
    removeFromCart,
    calculateTotals,
    applyCoupon,
    placeOrder,
    trackOrderByCode,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState(
    searchParams.get('track') ? 'track' : 'checkout'
  );
  const [orderType, setOrderType] = useState('delivery');
  const [couponInput, setCouponInput] = useState(
    searchParams.get('coupon') || appliedCouponCode || ''
  );

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [landmark, setLandmark] = useState('');
  const [pincode, setPincode] = useState('500029');
  const [specialInstructions, setSpecialInstructions] = useState('');

  const [paymentMethod, setPaymentMethod] = useState(
    settings.cod_enabled ? 'cod' : 'upi'
  );
  const [selectedQrApp, setSelectedQrApp] = useState('universal');
  const [upiUtr, setUpiUtr] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Order Tracker state
  const [trackNumber, setTrackNumber] = useState(searchParams.get('track') || '');
  const [trackPhone, setTrackPhone] = useState('');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [trackError, setTrackError] = useState('');

  useEffect(() => {
    if (profile) {
      setCustomerName((v) => v || profile.full_name || '');
      setCustomerPhone((v) => v || profile.phone || '');
      setCustomerEmail((v) => v || profile.email || '');
    }
  }, [profile]);

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      const def = addresses.find((a) => a.is_default) || addresses[0];
      setSelectedAddressId(def.id);
      setAddressLine1(def.address_line_1 || '');
      setAddressLine2(def.address_line_2 || '');
      setLandmark(def.landmark || '');
      setPincode(def.pincode || '500029');
    }
  }, [addresses, selectedAddressId]);

  useEffect(() => {
    const cpn = searchParams.get('coupon');
    if (cpn && cart.length > 0) {
      const sub = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
      applyCoupon(cpn, sub);
    }
  }, [searchParams, cart, applyCoupon]);

  const totals = calculateTotals(orderType);

  const effectiveUpiId = settings.upi_id?.trim() || '8121834111@upi';
  const isSampleUpi = !settings.upi_id?.trim();
  const upiQuery = `pa=${encodeURIComponent(effectiveUpiId)}&pn=${encodeURIComponent(
    settings.upi_merchant_name || 'IRAA Restaurant'
  )}&am=${totals.total}&cu=INR&tn=${encodeURIComponent('IRAA Food Order')}`;

  const qrApps = [
    { id: 'universal', label: 'Any UPI / BHIM', uri: `upi://pay?${upiQuery}` },
    { id: 'gpay', label: 'Google Pay', uri: `tez://upi/pay?${upiQuery}` },
    { id: 'phonepe', label: 'PhonePe', uri: `phonepe://pay?${upiQuery}` },
    { id: 'paytm', label: 'Paytm', uri: `paytmmp://pay?${upiQuery}` },
  ];
  const activeQrApp = qrApps.find((q) => q.id === selectedQrApp) || qrApps[0];
  const upiUri = totals.total > 0 ? activeQrApp.uri : '';

  const handleSelectSavedAddress = (addrId) => {
    setSelectedAddressId(addrId);
    const found = addresses.find((a) => a.id === addrId);
    if (found) {
      setAddressLine1(found.address_line_1 || '');
      setAddressLine2(found.address_line_2 || '');
      setLandmark(found.landmark || '');
      setPincode(found.pincode || '500029');
    }
  };

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast('Your cart is empty.', 'error');
      return;
    }
    if (!customerName.trim() || customerPhone.replace(/\D/g, '').length < 10) {
      showToast('Please enter your name and valid 10-digit phone number.', 'error');
      return;
    }
    if (orderType === 'delivery' && !addressLine1.trim()) {
      showToast('Please enter your delivery address.', 'error');
      return;
    }

    if (paymentMethod === 'cod' && !settings.cod_enabled) {
      showToast('Cash on Delivery is currently disabled by the restaurant.', 'error');
      return;
    }

    if (paymentMethod === 'upi') {
      if (!upiUtr.trim() || upiUtr.trim().length < 6) {
        showToast('Please scan the UPI QR to pay and enter your UPI Transaction/UTR Reference ID.', 'error');
        return;
      }
    }

    if (paymentMethod === 'online') {
      if (!RAZORPAY_KEY_ID || !isSupabaseConfigured || !supabase) {
        showToast(
          'Online Payment Gateway requires live Razorpay & Supabase Edge Function credentials. Please choose Cash on Delivery or UPI.',
          'error'
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const deliveryAddr =
        orderType === 'delivery'
          ? {
              address_line_1: addressLine1.trim(),
              address_line_2: addressLine2.trim(),
              landmark: landmark.trim(),
              city: 'Hyderabad',
              pincode: pincode.trim(),
            }
          : null;

      if (paymentMethod === 'online') {
        const loaded = await loadRazorpayScript();
        if (!loaded) {
          throw new Error('Could not load Razorpay checkout SDK.');
        }
        const { data: rzpOrder, error: fnErr } = await supabase.functions.invoke(
          'create-razorpay-order',
          { body: { amount_inr: totals.total, receipt: `iraa_${Date.now()}` } }
        );
        if (fnErr || !rzpOrder?.id) {
          throw new Error(fnErr?.message || 'Unable to initiate Razorpay payment order.');
        }

        const created = await placeOrder({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim(),
          orderType,
          deliveryAddress: deliveryAddr,
          specialInstructions,
          paymentMethod: 'online',
          paymentStatus: 'pending',
          paymentReference: rzpOrder.id,
          totals,
        });

        const rzp = new window.Razorpay({
          key: RAZORPAY_KEY_ID,
          amount: rzpOrder.amount,
          currency: 'INR',
          name: settings.restaurant_name,
          description: `Order ${created.order_number}`,
          order_id: rzpOrder.id,
          prefill: {
            name: customerName,
            email: customerEmail,
            contact: customerPhone,
          },
          handler: async (response) => {
            await supabase.functions.invoke('verify-razorpay-payment', {
              body: {
                order_id: created.id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
            });
            setConfirmedOrder({ ...created, payment_status: 'paid' });
            showToast('Payment verified and order placed!');
          },
        });
        rzp.open();
        setSubmitting(false);
        return;
      }

      const created = await placeOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim(),
        orderType,
        deliveryAddress: deliveryAddr,
        specialInstructions,
        paymentMethod,
        paymentReference: paymentMethod === 'upi' ? upiUtr.trim() : '',
        paymentStatus: paymentMethod === 'cod' ? 'pending_cod' : 'pending_verification',
        totals,
      });

      setConfirmedOrder(created);
      showToast(`Order ${created.order_number} placed successfully!`);
    } catch (err) {
      showToast(err.message || 'Could not place order.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackOrder = async (e) => {
    e.preventDefault();
    setTrackError('');
    try {
      const found = await trackOrderByCode(trackNumber, trackPhone);
      if (!found) {
        setTrackedOrder(null);
        setTrackError('No matching order found. Please check your Order Number and 10-digit phone number.');
      } else {
        setTrackedOrder(found);
      }
    } catch (err) {
      setTrackError(err.message || 'Unable to look up order.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header + Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] font-semibold text-iraa-primary">
            Direct From Kitchen
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-iraa-text mt-1">
            Online Ordering
          </h1>
        </div>
        <div className="inline-flex rounded-xl border border-iraa-border bg-iraa-surface p-1">
          <button
            type="button"
            onClick={() => setActiveTab('checkout')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              activeTab === 'checkout'
                ? 'bg-iraa-primary text-white'
                : 'text-iraa-text hover:bg-iraa-surface-alt'
            }`}
          >
            Cart &amp; Checkout ({cart.reduce((a, b) => a + b.quantity, 0)})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('track')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              activeTab === 'track'
                ? 'bg-iraa-primary text-white'
                : 'text-iraa-text hover:bg-iraa-surface-alt'
            }`}
          >
            Track Order
          </button>
        </div>
      </div>

      {/* ORDER CONFIRMATION SCREEN */}
      {confirmedOrder && activeTab === 'checkout' ? (
        <div className="max-w-3xl mx-auto bg-iraa-surface border border-iraa-border rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm animate-fade-up">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-2xl bg-emerald-100 text-emerald-700 shrink-0">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider font-semibold text-emerald-700">
                Order Received
              </span>
              <h2 className="font-display text-3xl font-bold text-iraa-text">
                Thank you, {confirmedOrder.customer_name}!
              </h2>
              <p className="text-sm text-iraa-muted mt-1">
                Order Reference: <strong className="text-iraa-text font-mono">{confirmedOrder.order_number}</strong> • Total Payable:{' '}
                <strong>{formatINR(confirmedOrder.total_amount)}</strong>
              </p>
              <p className="text-xs text-iraa-muted mt-1">
                Payment Status:{' '}
                <span className="font-semibold text-iraa-primary">
                  {confirmedOrder.payment_status === 'pending_cod'
                    ? 'Cash on Delivery'
                    : confirmedOrder.payment_status === 'pending_verification'
                    ? `UPI Reference Submitted (${confirmedOrder.payment_reference}) — Pending Kitchen Verification`
                    : confirmedOrder.payment_status === 'paid'
                    ? 'Paid Online'
                    : 'Pending Payment'}
                </span>
              </p>
            </div>
          </div>

          <OrderStepper status={confirmedOrder.status} />

          <div className="p-4 rounded-2xl bg-iraa-bg border border-iraa-border flex flex-col sm:flex-row items-center gap-4">
            <div className="p-2.5 bg-white rounded-xl border border-iraa-border shrink-0">
              <QRCodeSVG
                value={`${window.location.origin}/order?track=${encodeURIComponent(confirmedOrder.order_number)}`}
                size={96}
              />
            </div>
            <div className="text-xs space-y-1 text-center sm:text-left">
              <p className="font-bold text-iraa-text">Scan to Track Order on Mobile</p>
              <p className="text-iraa-muted">
                Keep this QR or your order code <span className="font-mono font-bold text-iraa-primary">{confirmedOrder.order_number}</span> to check live kitchen &amp; delivery updates anytime.
              </p>
            </div>
          </div>

          <div className="border-t border-iraa-border pt-4 space-y-2">
            <h3 className="text-sm font-bold text-iraa-text">Order Summary</h3>
            {(confirmedOrder.order_items || []).map((oi) => (
              <div key={oi.id} className="flex justify-between text-sm text-iraa-muted">
                <span>
                  {oi.quantity} × {oi.item_name}
                </span>
                <span className="font-medium text-iraa-text">{formatINR(oi.total_price)}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setTrackNumber(confirmedOrder.order_number);
                setTrackPhone(confirmedOrder.customer_phone);
                setTrackedOrder(confirmedOrder);
                setActiveTab('track');
              }}
              className="px-5 py-2.5 rounded-xl bg-iraa-primary text-white text-sm font-semibold cursor-pointer"
            >
              Live Track Order
            </button>
            <Link
              to="/menu"
              onClick={() => setConfirmedOrder(null)}
              className="px-5 py-2.5 rounded-xl border border-iraa-border text-sm font-semibold text-iraa-text"
            >
              Order More Dishes
            </Link>
          </div>
        </div>
      ) : activeTab === 'track' ? (
        /* TRACK ORDER VIEW */
        <div className="max-w-3xl mx-auto space-y-6">
          <form
            onSubmit={handleTrackOrder}
            className="bg-iraa-surface border border-iraa-border rounded-3xl p-6 space-y-4 shadow-xs"
          >
            <h2 className="font-display text-2xl font-bold text-iraa-text">
              Track Your Order Status
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1">
                  Order Number
                </label>
                <input
                  type="text"
                  required
                  value={trackNumber}
                  onChange={(e) => setTrackNumber(e.target.value)}
                  placeholder="e.g. IRAA-12345678"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1">
                  Customer Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={trackPhone}
                  onChange={(e) => setTrackPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-iraa-primary text-white text-sm font-semibold cursor-pointer"
            >
              <Search className="w-4 h-4" /> Check Live Status
            </button>
            {trackError && <p className="text-xs text-red-600 font-medium">{trackError}</p>}
          </form>

          {user && orders.length > 0 && !trackedOrder && (
            <div className="bg-iraa-surface border border-iraa-border rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-iraa-text">Your Recent Orders</h3>
              <div className="space-y-2">
                {orders.slice(0, 4).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setTrackedOrder(o)}
                    className="w-full text-left p-3 rounded-xl border border-iraa-border hover:border-iraa-primary flex items-center justify-between text-xs cursor-pointer"
                  >
                    <div>
                      <span className="font-mono font-bold text-iraa-primary">{o.order_number}</span>
                      <span className="text-iraa-muted ml-2">• {formatINR(o.total_amount)}</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-iraa-surface-alt font-semibold">
                      {o.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {trackedOrder && (
            <div className="bg-iraa-surface border border-iraa-border rounded-3xl p-6 space-y-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-mono font-bold text-iraa-primary">
                    {trackedOrder.order_number}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-iraa-text">
                    {trackedOrder.customer_name} ({trackedOrder.order_type})
                  </h3>
                </div>
                <span className="text-lg font-bold text-iraa-text">
                  {formatINR(trackedOrder.total_amount)}
                </span>
              </div>

              <OrderStepper status={trackedOrder.status} />

              <div className="border-t border-iraa-border pt-4 space-y-1.5 text-sm">
                {(trackedOrder.order_items || []).map((oi) => (
                  <div key={oi.id} className="flex justify-between text-iraa-muted">
                    <span>
                      {oi.quantity} × {oi.item_name}
                    </span>
                    <span>{formatINR(oi.total_price)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : cart.length === 0 ? (
        /* EMPTY CART */
        <div className="text-center py-20 bg-iraa-surface border border-iraa-border rounded-3xl">
          <h2 className="font-display text-3xl font-bold text-iraa-text">
            Your Cart is Empty
          </h2>
          <p className="text-sm text-iraa-muted mt-2 mb-6">
            Add Hyderabadi Biryanis, Arabian Mandi, or Tandoori dishes from our menu to place an order.
          </p>
          <Link
            to="/menu"
            className="inline-flex px-6 py-3 rounded-xl bg-iraa-primary text-white text-sm font-semibold"
          >
            Browse Full Menu
          </Link>
        </div>
      ) : (
        /* CHECKOUT GRID */
        <form onSubmit={handleSubmitOrder} className="grid lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: DETAILS & PAYMENT */}
          <div className="lg:col-span-7 space-y-6">
            {/* Order Type */}
            <div className="bg-iraa-surface border border-iraa-border rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-iraa-text">
                1. Delivery or Takeaway
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'delivery', label: 'Home Delivery' },
                  { id: 'takeaway', label: 'Self Takeaway' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setOrderType(opt.id)}
                    className={`p-3.5 rounded-xl border text-sm font-semibold cursor-pointer ${
                      orderType === opt.id
                        ? 'bg-iraa-primary text-white border-iraa-primary'
                        : 'bg-iraa-bg text-iraa-text border-iraa-border'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Customer & Delivery Details */}
            <div className="bg-iraa-surface border border-iraa-border rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-iraa-text">
                2. Contact &amp; {orderType === 'delivery' ? 'Delivery Address' : 'Pickup Details'}
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-iraa-muted mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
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
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                  />
                </div>
              </div>

              {orderType === 'delivery' && (
                <div className="space-y-3 pt-2">
                  {addresses.length > 0 && (
                    <div>
                      <label className="block text-xs font-semibold text-iraa-muted mb-1.5">
                        Saved Addresses
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {addresses.map((addr) => (
                          <button
                            key={addr.id}
                            type="button"
                            onClick={() => handleSelectSavedAddress(addr.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                              selectedAddressId === addr.id
                                ? 'bg-iraa-primary text-white border-iraa-primary'
                                : 'bg-iraa-bg border-iraa-border text-iraa-text'
                            }`}
                          >
                            <MapPin className="w-3.5 h-3.5" /> {addr.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-iraa-muted mb-1">
                      House / Flat No., Building &amp; Street *
                    </label>
                    <input
                      type="text"
                      required
                      value={addressLine1}
                      onChange={(e) => setAddressLine1(e.target.value)}
                      placeholder="Flat / House No., Street, Colony"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-iraa-muted mb-1">
                        Landmark
                      </label>
                      <input
                        type="text"
                        value={landmark}
                        onChange={(e) => setLandmark(e.target.value)}
                        placeholder="Near Srinivasa Colony / Himayatnagar"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-iraa-muted mb-1">
                        Pincode *
                      </label>
                      <input
                        type="text"
                        required
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1">
                  Cooking / Delivery Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="Less spicy, extra raita, call on arrival..."
                  className="w-full px-3.5 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-iraa-surface border border-iraa-border rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-iraa-text">
                3. Payment Option
              </h2>

              <div className="grid sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  disabled={!settings.cod_enabled}
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    !settings.cod_enabled
                      ? 'opacity-50 cursor-not-allowed bg-iraa-surface-alt border-iraa-border'
                      : paymentMethod === 'cod'
                      ? 'border-iraa-primary bg-iraa-primary text-white cursor-pointer'
                      : 'border-iraa-border bg-iraa-bg text-iraa-text cursor-pointer'
                  }`}
                >
                  <Banknote className="w-5 h-5 mb-2" />
                  <p className="text-xs font-bold">Cash on Delivery</p>
                  <p className="text-[11px] opacity-80">
                    {settings.cod_enabled ? 'Pay at doorstep' : 'Disabled by store'}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    paymentMethod === 'upi'
                      ? 'border-iraa-primary bg-iraa-primary text-white'
                      : 'border-iraa-border bg-iraa-bg text-iraa-text'
                  }`}
                >
                  <QrCode className="w-5 h-5 mb-2" />
                  <p className="text-xs font-bold">UPI / QR Payment</p>
                  <p className="text-[11px] opacity-80">
                    GPay, PhonePe, Paytm &amp; BHIM
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('online')}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    paymentMethod === 'online'
                      ? 'border-iraa-primary bg-iraa-primary text-white'
                      : 'border-iraa-border bg-iraa-bg text-iraa-text'
                  }`}
                >
                  <CreditCard className="w-5 h-5 mb-2" />
                  <p className="text-xs font-bold">Online Gateway</p>
                  <p className="text-[11px] opacity-80">
                    {RAZORPAY_KEY_ID ? 'Cards / NetBanking' : 'Setup required'}
                  </p>
                </button>
              </div>

              {paymentMethod === 'upi' && (
                <div className="p-4 sm:p-5 rounded-2xl bg-iraa-bg border border-iraa-border space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <QrCode className="w-4 h-4 text-iraa-primary" />
                      <span className="text-xs font-bold text-iraa-text">
                        Scan QR to Pay {formatINR(totals.total)}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        isSampleUpi
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {isSampleUpi ? 'Sample Preview QR — Set Live UPI in Admin' : 'Verified Store UPI'}
                    </span>
                  </div>

                  {/* Multi-App QR Selector */}
                  <div className="flex flex-wrap gap-2">
                    {qrApps.map((app) => (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => setSelectedQrApp(app.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                          selectedQrApp === app.id
                            ? 'bg-iraa-primary text-white border-iraa-primary'
                            : 'bg-white text-iraa-text border-iraa-border hover:border-iraa-primary'
                        }`}
                      >
                        {app.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-5">
                    <div className="flex flex-col items-center gap-2 shrink-0">
                      <div className="p-3 bg-white rounded-2xl border border-iraa-border shadow-xs">
                        <QRCodeSVG value={upiUri || `upi://pay?${upiQuery}`} size={148} />
                      </div>
                      <span className="text-[11px] font-semibold text-iraa-primary">
                        {activeQrApp.label} QR
                      </span>
                    </div>

                    {settings.upi_qr_image_url && (
                      <div className="flex flex-col items-center gap-2 shrink-0">
                        <div className="p-2 bg-white rounded-2xl border border-iraa-border shadow-xs">
                          <img
                            src={settings.upi_qr_image_url}
                            alt="IRAA Restaurant Merchant UPI QR Standee"
                            className="w-[148px] h-[148px] object-contain rounded-lg"
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-iraa-muted">
                          Store QR Standee
                        </span>
                      </div>
                    )}

                    <div className="flex-1 space-y-3 w-full">
                      <div className="p-3 rounded-xl bg-white border border-iraa-border flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] uppercase tracking-wider text-iraa-muted block">
                            Merchant UPI ID
                          </span>
                          <span className="text-xs font-mono font-bold text-iraa-text truncate block">
                            {effectiveUpiId}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(effectiveUpiId);
                            showToast(`Copied UPI ID: ${effectiveUpiId}`);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-iraa-surface-alt text-[11px] font-semibold text-iraa-primary hover:bg-iraa-primary hover:text-white cursor-pointer shrink-0"
                        >
                          <Copy className="w-3 h-3" /> Copy
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <a
                          href={upiUri || `upi://pay?${upiQuery}`}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-iraa-primary text-white text-xs font-semibold hover:bg-iraa-primary-hover"
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> Open {activeQrApp.label}
                        </a>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-iraa-muted mb-1">
                          UPI Transaction / 12-Digit UTR Reference *
                        </label>
                        <input
                          type="text"
                          required
                          value={upiUtr}
                          onChange={(e) => setUpiUtr(e.target.value)}
                          placeholder="Enter 12-digit UPI UTR / Ref ID after scanning"
                          className="w-full px-3 py-2 rounded-lg border border-iraa-border bg-white text-xs"
                        />
                        <p className="text-[11px] text-iraa-muted mt-1">
                          Your order is placed as <strong>Pending Verification</strong> and verified by IRAA staff before kitchen dispatch.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'online' && !RAZORPAY_KEY_ID && (
                <div className="p-4 rounded-xl bg-iraa-accent-soft border border-iraa-accent/30 flex items-start gap-2.5 text-xs text-iraa-text">
                  <AlertCircle className="w-4 h-4 text-iraa-accent shrink-0 mt-0.5" />
                  <span>
                    Online Payment Gateway requires live Razorpay API keys (`VITE_RAZORPAY_KEY_ID` + Supabase Edge Function secrets). We never simulate fake card successes — please select Cash on Delivery or configure Razorpay.
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: CART SUMMARY */}
          <aside className="lg:col-span-5 bg-iraa-surface border border-iraa-border rounded-3xl p-6 space-y-5 sticky top-24 shadow-xs">
            <h2 className="font-display text-2xl font-bold text-iraa-text">
              Order Summary
            </h2>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={item.menu_item_id}
                  className="flex items-center justify-between gap-3 py-2 border-b border-iraa-border/60"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <DietaryBadge type={item.dietary_type} />
                      <span className="text-sm font-semibold text-iraa-text truncate">
                        {item.name}
                      </span>
                    </div>
                    <span className="text-xs text-iraa-muted">
                      {formatINR(item.price)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center border border-iraa-border rounded-lg bg-iraa-bg">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.menu_item_id, -1)}
                        className="p-1.5"
                        aria-label="Decrease"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.menu_item_id, 1)}
                        className="p-1.5"
                        aria-label="Increase"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-bold w-16 text-right">
                      {formatINR(item.price * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.menu_item_id)}
                      className="text-iraa-muted hover:text-red-600"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon Box */}
            <div className="space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-iraa-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon code (e.g. IRAA10)"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-xs uppercase"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => applyCoupon(couponInput, totals.subtotal)}
                  className="px-4 py-2 rounded-xl bg-iraa-surface-alt border border-iraa-border hover:border-iraa-primary text-xs font-bold text-iraa-primary cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {coupons.some((c) => c.is_active) && (
                <p className="text-[11px] text-iraa-muted">
                  Available:{' '}
                  {coupons
                    .filter((c) => c.is_active)
                    .map((c) => c.code)
                    .join(', ')}
                </p>
              )}
            </div>

            {/* Totals Breakdown */}
            <div className="space-y-2 pt-3 border-t border-iraa-border text-sm">
              <div className="flex justify-between text-iraa-muted">
                <span>Subtotal</span>
                <span>{formatINR(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-iraa-muted">
                <span>Restaurant GST ({totals.taxPercent}%)</span>
                <span>{formatINR(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-iraa-muted">
                <span>Delivery Fee</span>
                <span>
                  {totals.deliveryFee === 0 ? 'Free' : formatINR(totals.deliveryFee)}
                </span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Coupon ({totals.validCoupon?.code})</span>
                  <span>-{formatINR(totals.discountAmount)}</span>
                </div>
              )}
              <div className="pt-3 border-t border-iraa-border flex justify-between text-lg font-bold text-iraa-text">
                <span>Total Payable</span>
                <span>{formatINR(totals.total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-iraa-primary hover:bg-iraa-primary-hover text-white font-semibold text-sm shadow-sm disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Placing Order...' : `Place Order • ${formatINR(totals.total)}`}
            </button>
          </aside>
        </form>
      )}
    </div>
  );
}
