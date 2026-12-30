import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingBag,
  Calendar,
  Settings,
  Plus,
  Trash2,
  Edit3,
  Upload,
  Check,
  X,
  ShieldAlert,
  Tag,
  Image as ImageIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatINR, ORDER_STEPS } from '../utils/formatters';
import { DietaryBadge } from '../components/DietaryBadge';

export function AdminPage() {
  useDocumentTitle('Admin Dashboard', 'IRAA Restaurant owner management portal.');

  const {
    user,
    isAdmin,
    isSupabaseConfigured,
    settings,
    categories,
    menuItems,
    orders,
    reservations,
    galleryImages,
    coupons,
    customersCount,
    updateOrderStatus,
    updateReservationStatus,
    saveMenuItem,
    deleteMenuItem,
    saveCategory,
    saveGalleryImage,
    deleteGalleryImage,
    saveCoupon,
    deleteCoupon,
    updateSettings,
    uploadMediaFile,
    showToast,
  } = useApp();

  const [tab, setTab] = useState('overview'); // overview | menu | orders | reservations | settings

  // Menu Editor state
  const [menuSearch, setMenuSearch] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [uploading, setUploading] = useState(false);

  // Gallery Editor state
  const [galleryForm, setGalleryForm] = useState({
    title: '',
    category: 'Interior',
    caption: '',
    image_url: '',
  });

  // Coupon Editor state
  const [couponForm, setCouponForm] = useState({
    code: '',
    title: '',
    description: '',
    discount_type: 'percentage',
    discount_value: 10,
    min_order_amount: 499,
    max_discount_amount: 150,
    is_active: true,
  });

  // Settings form state
  const [settingsDraft, setSettingsDraft] = useState(settings);

  const categoryById = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  // Overview KPIs
  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const validOrders = orders.filter((o) => !['Rejected', 'Cancelled'].includes(o.status));
    const todaysOrders = orders.filter((o) => (o.created_at || '').startsWith(todayStr));
    const pendingOrders = orders.filter((o) =>
      ['Order Placed', 'Restaurant Accepted', 'Preparing', 'Ready / Out for Delivery'].includes(o.status)
    );
    const completedOrders = orders.filter((o) => o.status === 'Delivered');
    const totalRevenue = validOrders.reduce((acc, o) => acc + Number(o.total_amount || 0), 0);
    const pendingRes = reservations.filter((r) => r.status === 'Pending').length;
    const confirmedRes = reservations.filter((r) => r.status === 'Confirmed').length;

    return {
      totalOrders: orders.length,
      todaysOrders: todaysOrders.length,
      pendingOrders: pendingOrders.length,
      completedOrders: completedOrders.length,
      totalRevenue,
      totalCustomers: Math.max(customersCount, new Set(orders.map((o) => o.customer_phone)).size),
      totalReservations: reservations.length,
      pendingRes,
      confirmedRes,
    };
  }, [orders, reservations, customersCount]);

  if (!user || !isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-iraa-surface border border-iraa-border rounded-3xl p-8 space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-iraa-accent-soft text-iraa-accent flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="font-display text-3xl font-bold text-iraa-text">
            Authorized Admin Access Only
          </h1>
          <p className="text-sm text-iraa-muted">
            Sign in with an administrator account to manage IRAA Restaurant menus, live orders, reservations, and gallery media.
          </p>
          <Link
            to="/login"
            className="inline-flex px-6 py-3 rounded-xl bg-iraa-primary text-white text-sm font-semibold"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const startNewMenuItem = () => {
    setEditingItem({
      name: '',
      category_id: categories[0]?.id || '',
      description: '',
      price: '',
      dietary_type: 'non_veg',
      spice_level: 'medium',
      image_url: '/images/placeholders/biryani.svg',
      is_available: true,
      is_popular: false,
      is_todays_special: false,
      price_verified: true,
    });
  };

  const handleUploadImage = async (file, onUrl, bucket = 'menu-images') => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMediaFile(file, bucket);
      onUrl(url);
      showToast('Image uploaded successfully.');
    } catch (err) {
      showToast(err.message || 'Image upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveMenuItem = async (e) => {
    e.preventDefault();
    try {
      await saveMenuItem(editingItem);
      setEditingItem(null);
    } catch (err) {
      showToast(err.message || 'Failed to save item.', 'error');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      await saveCategory({ name: newCategoryName.trim(), is_active: true });
      setNewCategoryName('');
    } catch (err) {
      showToast(err.message || 'Could not add category', 'error');
    }
  };

  const handleAddGallery = async (e) => {
    e.preventDefault();
    if (!galleryForm.title || !galleryForm.image_url) {
      showToast('Please provide a title and upload an image.', 'error');
      return;
    }
    try {
      await saveGalleryImage({
        ...galleryForm,
        display_order: galleryImages.length + 1,
        is_featured: true,
      });
      setGalleryForm({ title: '', category: 'Interior', caption: '', image_url: '' });
    } catch (err) {
      showToast(err.message || 'Could not save gallery image', 'error');
    }
  };

  const handleAddCoupon = async (e) => {
    e.preventDefault();
    try {
      await saveCoupon(couponForm);
      setCouponForm({
        code: '',
        title: '',
        description: '',
        discount_type: 'percentage',
        discount_value: 10,
        min_order_amount: 499,
        max_discount_amount: 150,
        is_active: true,
      });
    } catch (err) {
      showToast(err.message || 'Could not save coupon', 'error');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await updateSettings(settingsDraft);
    } catch (err) {
      showToast(err.message || 'Failed to save settings', 'error');
    }
  };

  const toggleSlot = (idx, patch) => {
    const nextSlots = (settingsDraft.reservation_slots || []).map((s, i) =>
      i === idx ? { ...s, ...patch } : s
    );
    const updated = { ...settingsDraft, reservation_slots: nextSlots };
    setSettingsDraft(updated);
    updateSettings({ reservation_slots: nextSlots });
  };

  const filteredMenu = menuItems.filter((m) =>
    `${m.name} ${categoryById[m.category_id] || ''}`
      .toLowerCase()
      .includes(menuSearch.trim().toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] font-semibold text-iraa-primary">
            Owner Management Portal
          </span>
          <h1 className="font-display text-4xl font-bold text-iraa-text mt-1">
            IRAA Admin Dashboard
          </h1>
        </div>
        <div
          className={`px-3.5 py-2 rounded-xl border text-xs font-semibold ${
            isSupabaseConfigured
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          {isSupabaseConfigured
            ? 'Connected: Live Supabase PostgreSQL & Storage'
            : 'Local Preview Mode — Configure .env for Live Supabase'}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-iraa-border pb-3">
        {[
          { id: 'overview', label: 'Overview', icon: LayoutDashboard },
          { id: 'orders', label: `Orders (${stats.pendingOrders})`, icon: ShoppingBag },
          { id: 'reservations', label: `Reservations (${stats.pendingRes})`, icon: Calendar },
          { id: 'menu', label: `Menu (${menuItems.length})`, icon: UtensilsCrossed },
          { id: 'settings', label: 'Settings, Gallery & Offers', icon: Settings },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${
              tab === t.id
                ? 'bg-iraa-primary text-white'
                : 'bg-iraa-surface border border-iraa-border text-iraa-text hover:border-iraa-primary'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Orders', value: stats.totalOrders },
              { label: "Today's Orders", value: stats.todaysOrders },
              { label: 'Total Revenue', value: formatINR(stats.totalRevenue) },
              { label: 'Pending Orders', value: stats.pendingOrders },
              { label: 'Completed Orders', value: stats.completedOrders },
              { label: 'Total Customers', value: stats.totalCustomers },
              { label: 'Total Reservations', value: stats.totalReservations },
              { label: 'Confirmed Tables', value: stats.confirmedRes },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="p-5 rounded-2xl bg-iraa-surface border border-iraa-border"
              >
                <span className="text-xs text-iraa-muted font-medium">{kpi.label}</span>
                <p className="font-display text-3xl font-bold text-iraa-text mt-1">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-iraa-surface border border-iraa-border space-y-3">
              <h2 className="font-display text-2xl font-bold text-iraa-text">
                Recent Orders
              </h2>
              {orders.length === 0 ? (
                <p className="text-xs text-iraa-muted">No orders received yet.</p>
              ) : (
                orders.slice(0, 5).map((o) => (
                  <div
                    key={o.id}
                    className="p-3 rounded-xl bg-iraa-bg border border-iraa-border flex items-center justify-between text-xs"
                  >
                    <div>
                      <strong className="font-mono text-iraa-primary">{o.order_number}</strong>
                      <span className="ml-2 text-iraa-text">{o.customer_name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold">{formatINR(o.total_amount)}</span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-iraa-border">
                        {o.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-6 rounded-2xl bg-iraa-surface border border-iraa-border space-y-3">
              <h2 className="font-display text-2xl font-bold text-iraa-text">
                Upcoming Reservations
              </h2>
              {reservations.length === 0 ? (
                <p className="text-xs text-iraa-muted">No table reservations yet.</p>
              ) : (
                reservations.slice(0, 5).map((r) => (
                  <div
                    key={r.id}
                    className="p-3 rounded-xl bg-iraa-bg border border-iraa-border flex items-center justify-between text-xs"
                  >
                    <div>
                      <strong className="font-mono text-iraa-primary">{r.booking_code}</strong>
                      <span className="ml-2">{r.customer_name} ({r.guest_count} guests)</span>
                    </div>
                    <span>
                      {r.reservation_date} • {r.time_slot}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ORDER MANAGEMENT */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="p-10 text-center bg-iraa-surface rounded-2xl border border-iraa-border text-sm text-iraa-muted">
              No orders placed yet. Orders from Online Checkout appear here immediately.
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="p-6 rounded-2xl bg-iraa-surface border border-iraa-border space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-iraa-primary">
                        {order.order_number}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-iraa-surface-alt text-[11px] font-semibold uppercase">
                        {order.order_type}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-iraa-accent-soft text-iraa-accent text-[11px] font-semibold">
                        {order.payment_method.toUpperCase()} ({order.payment_status})
                      </span>
                    </div>
                    <p className="text-sm font-bold text-iraa-text mt-1">
                      {order.customer_name} • {order.customer_phone}
                    </p>
                    {order.delivery_address && (
                      <p className="text-xs text-iraa-muted mt-0.5">
                        Address: {order.delivery_address.address_line_1},{' '}
                        {order.delivery_address.landmark ? `${order.delivery_address.landmark}, ` : ''}
                        {order.delivery_address.city} - {order.delivery_address.pincode}
                      </p>
                    )}
                    {order.payment_reference && (
                      <p className="text-xs text-iraa-primary font-medium mt-0.5">
                        Payment Ref / UTR: {order.payment_reference}
                      </p>
                    )}
                    {order.special_instructions && (
                      <p className="text-xs text-iraa-accent mt-1">
                        Note: {order.special_instructions}
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-xl font-bold text-iraa-text">
                      {formatINR(order.total_amount)}
                    </p>
                    <p className="text-[11px] text-iraa-muted">
                      {new Date(order.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-iraa-bg border border-iraa-border text-xs space-y-1">
                  {(order.order_items || []).map((oi) => (
                    <div key={oi.id} className="flex justify-between">
                      <span>
                        {oi.quantity} × {oi.item_name}
                      </span>
                      <span className="font-semibold">{formatINR(oi.total_price)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex flex-wrap gap-2">
                    {ORDER_STEPS.map((step) => (
                      <button
                        key={step}
                        type="button"
                        onClick={() => updateOrderStatus(order.id, step)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                          order.status === step
                            ? 'bg-iraa-primary text-white border-iraa-primary'
                            : 'bg-iraa-bg text-iraa-text border-iraa-border hover:border-iraa-primary'
                        }`}
                      >
                        {step}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    {order.payment_status === 'pending_verification' && (
                      <button
                        type="button"
                        onClick={() =>
                          updateOrderStatus(order.id, order.status, { payment_status: 'paid' })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" /> Verify UPI Paid
                      </button>
                    )}
                    {order.status === 'Order Placed' && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, 'Rejected')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: RESERVATION MANAGEMENT */}
      {tab === 'reservations' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-3">
            <h2 className="font-display text-2xl font-bold text-iraa-text">
              Table Bookings
            </h2>
            {reservations.length === 0 ? (
              <div className="p-8 rounded-2xl bg-iraa-surface border border-iraa-border text-xs text-iraa-muted">
                No reservations submitted yet.
              </div>
            ) : (
              reservations.map((res) => (
                <div
                  key={res.id}
                  className="p-5 rounded-2xl bg-iraa-surface border border-iraa-border flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-iraa-primary">
                        {res.booking_code}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-iraa-surface-alt font-semibold">
                        {res.status}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-iraa-text">
                      {res.customer_name} • {res.customer_phone}
                    </p>
                    <p className="text-iraa-muted">
                      {res.reservation_date} at {res.time_slot} • {res.guest_count} Guests •{' '}
                      {res.seating_preference}
                    </p>
                    {res.special_requests && (
                      <p className="text-iraa-accent">Request: {res.special_requests}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {['Confirmed', 'Seated', 'Completed', 'Cancelled'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateReservationStatus(res.id, st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                          res.status === st
                            ? 'bg-iraa-primary text-white border-iraa-primary'
                            : 'bg-iraa-bg border-iraa-border text-iraa-text hover:border-iraa-primary'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="lg:col-span-4 space-y-4">
            <h2 className="font-display text-2xl font-bold text-iraa-text">
              Time Slot Availability
            </h2>
            <div className="p-5 rounded-2xl bg-iraa-surface border border-iraa-border space-y-3">
              {(settingsDraft.reservation_slots || []).map((slotObj, idx) => (
                <div
                  key={slotObj.slot}
                  className="flex items-center justify-between gap-2 pb-2 border-b border-iraa-border/60 last:border-0 text-xs"
                >
                  <label className="flex items-center gap-2 font-semibold">
                    <input
                      type="checkbox"
                      checked={slotObj.enabled}
                      onChange={(e) => toggleSlot(idx, { enabled: e.target.checked })}
                    />
                    {slotObj.slot}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <span className="text-iraa-muted">Tables:</span>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={slotObj.max_tables}
                      onChange={(e) =>
                        toggleSlot(idx, { max_tables: Number(e.target.value) })
                      }
                      className="w-14 px-2 py-1 rounded-lg border border-iraa-border bg-iraa-bg text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MENU MANAGEMENT */}
      {tab === 'menu' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              placeholder="Filter dishes by name or category..."
              className="px-4 py-2.5 rounded-xl border border-iraa-border bg-iraa-surface text-sm w-full sm:w-80"
            />
            <div className="flex flex-wrap gap-2">
              <form onSubmit={handleAddCategory} className="flex gap-2">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="New Category"
                  className="px-3 py-2 rounded-xl border border-iraa-border bg-iraa-surface text-xs"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl border border-iraa-primary text-iraa-primary text-xs font-semibold cursor-pointer"
                >
                  + Category
                </button>
              </form>
              <button
                type="button"
                onClick={startNewMenuItem}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-iraa-primary text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Menu Item
              </button>
            </div>
          </div>

          {/* Item Editor Modal / Card */}
          {editingItem && (
            <form
              onSubmit={handleSaveMenuItem}
              className="p-6 rounded-2xl bg-iraa-surface border-2 border-iraa-primary space-y-4 shadow-md"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-iraa-text">
                  {editingItem.id ? `Edit ${editingItem.name}` : 'Add New Dish'}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="p-1.5 rounded-lg hover:bg-iraa-surface-alt"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-iraa-muted mb-1">
                    Dish Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingItem.name}
                    onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-iraa-muted mb-1">
                    Category *
                  </label>
                  <select
                    value={editingItem.category_id}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, category_id: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-iraa-muted mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editingItem.price}
                    onChange={(e) => setEditingItem({ ...editingItem, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editingItem.description || ''}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, description: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-xs font-semibold text-iraa-muted mb-1">
                    Dietary Type
                  </label>
                  <select
                    value={editingItem.dietary_type}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, dietary_type: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                  >
                    <option value="veg">Veg</option>
                    <option value="non_veg">Non-Veg</option>
                    <option value="egg">Egg</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-iraa-muted mb-1">
                    Dish Photo URL or Upload
                  </label>
                  <input
                    type="text"
                    value={editingItem.image_url || ''}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, image_url: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-xs"
                  />
                </div>
                <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-iraa-primary text-iraa-primary text-xs font-semibold cursor-pointer hover:bg-iraa-primary hover:text-white">
                  <Upload className="w-4 h-4" />
                  {uploading ? 'Uploading...' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleUploadImage(
                        e.target.files?.[0],
                        (url) =>
                          setEditingItem((prev) => ({
                            ...prev,
                            image_url: url,
                            is_placeholder_image: false,
                          })),
                        'menu-images'
                      )
                    }
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-5 text-xs font-semibold pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingItem.is_available}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, is_available: e.target.checked })
                    }
                  />
                  Available
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingItem.is_popular}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, is_popular: e.target.checked })
                    }
                  />
                  Popular Dish
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingItem.is_todays_special}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, is_todays_special: e.target.checked })
                    }
                  />
                  Today&apos;s Special
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingItem.price_verified)}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, price_verified: e.target.checked })
                    }
                  />
                  Price Verified by Owner
                </label>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-iraa-primary text-white text-xs font-semibold cursor-pointer"
                >
                  Save Dish
                </button>
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2.5 rounded-xl border border-iraa-border text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Menu Table */}
          <div className="bg-iraa-surface border border-iraa-border rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-iraa-surface-alt border-b border-iraa-border text-iraa-muted uppercase">
                  <tr>
                    <th className="py-3 px-4">Dish</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Price</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-iraa-border/70">
                  {filteredMenu.map((item) => (
                    <tr key={item.id} className="hover:bg-iraa-bg/60">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.image_url || '/images/placeholders/biryani.svg'}
                            alt={item.name}
                            className="w-10 h-10 rounded-lg object-cover bg-iraa-surface-alt shrink-0"
                          />
                          <div>
                            <div className="flex items-center gap-1.5 font-semibold text-iraa-text">
                              <DietaryBadge type={item.dietary_type} />
                              <span>{item.name}</span>
                            </div>
                            <div className="flex gap-1.5 mt-0.5 text-[10px]">
                              {item.is_popular && (
                                <span className="text-iraa-primary font-semibold">Popular</span>
                              )}
                              {item.is_todays_special && (
                                <span className="text-iraa-accent font-semibold">Special</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-iraa-muted">
                        {categoryById[item.category_id] || '—'}
                      </td>
                      <td className="py-3 px-4 font-bold text-iraa-text">
                        {formatINR(item.price)}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() =>
                            saveMenuItem({ ...item, is_available: !item.is_available })
                          }
                          className={`px-2.5 py-1 rounded-full font-semibold cursor-pointer ${
                            item.is_available
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {item.is_available ? 'Available' : 'Sold Out'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => setEditingItem(item)}
                          className="p-1.5 rounded-lg border border-iraa-border hover:border-iraa-primary text-iraa-text cursor-pointer"
                          aria-label={`Edit ${item.name}`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMenuItem(item.id)}
                          className="p-1.5 rounded-lg border border-iraa-border hover:border-red-500 text-red-600 cursor-pointer"
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SETTINGS, GALLERY & OFFERS */}
      {tab === 'settings' && (
        <div className="space-y-8">
          {/* Restaurant Settings */}
          <form
            onSubmit={handleSaveSettings}
            className="p-6 rounded-2xl bg-iraa-surface border border-iraa-border space-y-5"
          >
            <h2 className="font-display text-2xl font-bold text-iraa-text">
              Restaurant Profile, Contact &amp; Payment Settings
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1">
                  Address
                </label>
                <input
                  type="text"
                  value={settingsDraft.address}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, address: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1">
                  Phone Numbers (comma-separated)
                </label>
                <input
                  type="text"
                  value={(settingsDraft.phones || []).join(', ')}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      phones: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1">
                  Mon–Thu Hours
                </label>
                <input
                  type="text"
                  value={settingsDraft.opening_hours?.monday || ''}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      opening_hours: {
                        ...settingsDraft.opening_hours,
                        monday: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1">
                  Fri–Sun Hours
                </label>
                <input
                  type="text"
                  value={settingsDraft.opening_hours?.friday || ''}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      opening_hours: {
                        ...settingsDraft.opening_hours,
                        friday: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1">
                  Merchant UPI ID (for QR Checkout)
                </label>
                <input
                  type="text"
                  value={settingsDraft.upi_id || ''}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, upi_id: e.target.value })
                  }
                  placeholder="e.g. iraarestaurant@okaxis"
                  className="w-full px-3.5 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-4 gap-4 items-center">
              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1">
                  GST %
                </label>
                <input
                  type="number"
                  value={settingsDraft.tax_percent}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      tax_percent: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-iraa-muted mb-1">
                  Delivery Fee (₹)
                </label>
                <input
                  type="number"
                  value={settingsDraft.delivery_fee}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      delivery_fee: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settingsDraft.cod_enabled)}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, cod_enabled: e.target.checked })
                  }
                />
                Enable Cash on Delivery
              </label>

              <div className="pt-2 flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-iraa-primary text-iraa-primary text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Upload Logo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleUploadImage(
                        e.target.files?.[0],
                        (url) => setSettingsDraft((s) => ({ ...s, logo_url: url })),
                        'restaurant-media'
                      )
                    }
                  />
                </label>
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-iraa-primary text-iraa-primary text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Upload Hero Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleUploadImage(
                        e.target.files?.[0],
                        (url) =>
                          setSettingsDraft((s) => ({
                            ...s,
                            hero_image_url: url,
                            hero_is_placeholder: false,
                          })),
                        'restaurant-media'
                      )
                    }
                  />
                </label>
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-iraa-primary text-iraa-primary text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Upload UPI QR
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleUploadImage(
                        e.target.files?.[0],
                        (url) => setSettingsDraft((s) => ({ ...s, upi_qr_image_url: url })),
                        'restaurant-media'
                      )
                    }
                  />
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-iraa-primary text-white text-xs font-semibold cursor-pointer"
            >
              Save Restaurant Settings
            </button>
          </form>

          {/* Gallery Manager */}
          <div className="p-6 rounded-2xl bg-iraa-surface border border-iraa-border space-y-5">
            <div className="flex items-center gap-2 text-iraa-primary">
              <ImageIcon className="w-5 h-5" />
              <h2 className="font-display text-2xl font-bold text-iraa-text">
                Manage Gallery Photographs
              </h2>
            </div>

            <form onSubmit={handleAddGallery} className="grid sm:grid-cols-4 gap-3 items-end">
              <input
                type="text"
                required
                value={galleryForm.title}
                onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                placeholder="Photo Title"
                className="px-3 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-xs"
              />
              <select
                value={galleryForm.category}
                onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
                className="px-3 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-xs"
              >
                <option>Exterior</option>
                <option>Interior</option>
                <option>Dining Area</option>
                <option>Food Presentation</option>
                <option>Special Arrangements</option>
              </select>
              <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-iraa-primary text-iraa-primary text-xs font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {galleryForm.image_url ? 'Image Selected' : 'Upload Photo'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleUploadImage(
                      e.target.files?.[0],
                      (url) => setGalleryForm((g) => ({ ...g, image_url: url })),
                      'restaurant-media'
                    )
                  }
                />
              </label>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-iraa-primary text-white text-xs font-semibold cursor-pointer"
              >
                Add to Gallery
              </button>
            </form>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {galleryImages.map((g) => (
                <div
                  key={g.id}
                  className="rounded-xl overflow-hidden border border-iraa-border bg-iraa-bg relative group"
                >
                  <img
                    src={g.image_url}
                    alt={g.title}
                    className="w-full aspect-[4/3] object-cover"
                  />
                  <div className="p-2 text-[11px]">
                    <p className="font-semibold truncate">{g.title}</p>
                    <p className="text-iraa-muted">{g.category}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteGalleryImage(g.id)}
                    className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/65 text-white hover:bg-red-600 cursor-pointer"
                    aria-label={`Remove ${g.title}`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Coupons Manager */}
          <div className="p-6 rounded-2xl bg-iraa-surface border border-iraa-border space-y-5">
            <div className="flex items-center gap-2 text-iraa-primary">
              <Tag className="w-5 h-5" />
              <h2 className="font-display text-2xl font-bold text-iraa-text">
                Offers &amp; Discount Coupons
              </h2>
            </div>

            <form onSubmit={handleAddCoupon} className="grid sm:grid-cols-5 gap-3">
              <input
                type="text"
                required
                value={couponForm.code}
                onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })}
                placeholder="CODE (e.g. IRAA15)"
                className="px-3 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-xs uppercase"
              />
              <input
                type="text"
                required
                value={couponForm.title}
                onChange={(e) => setCouponForm({ ...couponForm, title: e.target.value })}
                placeholder="Offer Title"
                className="px-3 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-xs"
              />
              <select
                value={couponForm.discount_type}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, discount_type: e.target.value })
                }
                className="px-3 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-xs"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat (₹)</option>
              </select>
              <input
                type="number"
                required
                value={couponForm.discount_value}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, discount_value: e.target.value })
                }
                placeholder="Value"
                className="px-3 py-2 rounded-xl border border-iraa-border bg-iraa-bg text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-iraa-primary text-white text-xs font-semibold cursor-pointer"
              >
                Add Coupon
              </button>
            </form>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {coupons.map((c) => (
                <div
                  key={c.id}
                  className="p-3.5 rounded-xl border border-iraa-border bg-iraa-bg flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-iraa-primary">{c.code}</span>
                    <p className="font-semibold text-iraa-text">{c.title}</p>
                    <p className="text-iraa-muted">
                      Min order ₹{c.min_order_amount} •{' '}
                      {c.discount_type === 'percentage'
                        ? `${c.discount_value}% off`
                        : `₹${c.discount_value} off`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCoupon(c.id)}
                    className="text-red-600 p-1.5 cursor-pointer"
                    aria-label={`Delete ${c.code}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
