import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { isSupabaseConfigured, supabase, ADMIN_DEFAULT_EMAIL } from '../lib/supabase';
import {
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_GALLERY,
  INITIAL_MENU_ITEMS,
  INITIAL_SETTINGS,
} from '../data/initialData';
import {
  generateBookingCode,
  generateOrderNumber,
  normalizePhone,
  slugify,
} from '../utils/formatters';

const AppContext = createContext(null);

const LS_KEYS = {
  SETTINGS: 'iraa_settings_v2',
  CATEGORIES: 'iraa_categories_v1',
  MENU: 'iraa_menu_v4',
  COUPONS: 'iraa_coupons_v1',
  GALLERY: 'iraa_gallery_v3',
  CART: 'iraa_cart_v1',
  ORDERS: 'iraa_orders_v1',
  RESERVATIONS: 'iraa_reservations_v1',
  ADDRESSES: 'iraa_addresses_v1',
  LOCAL_USER: 'iraa_local_user_v1',
  LOCAL_USERS_DB: 'iraa_local_users_db_v1',
};

function readLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors safely
  }
}

function mergeInitialMenu(cached) {
  if (!Array.isArray(cached) || cached.length === 0) return INITIAL_MENU_ITEMS;
  const seedMap = Object.fromEntries(INITIAL_MENU_ITEMS.map((m) => [m.id, m]));
  return cached.map((item) => {
    const seed = seedMap[item.id];
    if (seed && item.is_placeholder_image !== false) {
      return { ...item, image_url: seed.image_url };
    }
    return item;
  });
}

export function AppProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState(() => readLS(LS_KEYS.SETTINGS, INITIAL_SETTINGS));
  const [categories, setCategories] = useState(() => readLS(LS_KEYS.CATEGORIES, INITIAL_CATEGORIES));
  const [menuItems, setMenuItems] = useState(() => mergeInitialMenu(readLS(LS_KEYS.MENU, INITIAL_MENU_ITEMS)));
  const [coupons, setCoupons] = useState(() => readLS(LS_KEYS.COUPONS, INITIAL_COUPONS));
  const [galleryImages, setGalleryImages] = useState(() => readLS(LS_KEYS.GALLERY, INITIAL_GALLERY));

  const [cart, setCart] = useState(() => readLS(LS_KEYS.CART, []));
  const [appliedCouponCode, setAppliedCouponCode] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [orders, setOrders] = useState(() => readLS(LS_KEYS.ORDERS, []));
  const [reservations, setReservations] = useState(() => readLS(LS_KEYS.RESERVATIONS, []));
  const [addresses, setAddresses] = useState(() => readLS(LS_KEYS.ADDRESSES, []));

  const [user, setUser] = useState(() => (isSupabaseConfigured ? null : readLS(LS_KEYS.LOCAL_USER, null)));
  const [profile, setProfile] = useState(() => (isSupabaseConfigured ? null : readLS(LS_KEYS.LOCAL_USER, null)));
  const [customersCount, setCustomersCount] = useState(1);

  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist local cache whenever state updates in local mode
  useEffect(() => {
    if (!isSupabaseConfigured) {
      writeLS(LS_KEYS.SETTINGS, settings);
    }
  }, [settings]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      writeLS(LS_KEYS.CATEGORIES, categories);
    }
  }, [categories]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      writeLS(LS_KEYS.MENU, menuItems);
    }
  }, [menuItems]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      writeLS(LS_KEYS.COUPONS, coupons);
    }
  }, [coupons]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      writeLS(LS_KEYS.GALLERY, galleryImages);
    }
  }, [galleryImages]);

  useEffect(() => {
    writeLS(LS_KEYS.CART, cart);
  }, [cart]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      writeLS(LS_KEYS.ORDERS, orders);
    }
  }, [orders]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      writeLS(LS_KEYS.RESERVATIONS, reservations);
    }
  }, [reservations]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      writeLS(LS_KEYS.ADDRESSES, addresses);
    }
  }, [addresses]);

  const loadSupabasePublicData = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    try {
      const [settingsRes, catRes, menuRes, couponRes, galleryRes] = await Promise.all([
        supabase.from('restaurant_settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('food_categories').select('*').order('display_order', { ascending: true }),
        supabase.from('menu_items').select('*').order('name', { ascending: true }),
        supabase.from('coupons').select('*').order('created_at', { ascending: false }),
        supabase.from('gallery_images').select('*').order('display_order', { ascending: true }),
      ]);

      if (settingsRes.data) setSettings((prev) => ({ ...prev, ...settingsRes.data }));
      if (catRes.data?.length) setCategories(catRes.data);
      if (menuRes.data?.length) setMenuItems(menuRes.data);
      if (couponRes.data) setCoupons(couponRes.data);
      if (galleryRes.data?.length) setGalleryImages(galleryRes.data);
    } catch (err) {
      console.error('Supabase initial load warning:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadUserScopedData = useCallback(async (authUser) => {
    if (!isSupabaseConfigured || !supabase || !authUser) return;

    const { data: prof } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    const resolvedProfile = prof || {
      id: authUser.id,
      email: authUser.email || '',
      full_name: authUser.user_metadata?.full_name || '',
      phone: authUser.user_metadata?.phone || '',
      role: 'customer',
    };
    if (!prof) {
      await supabase
        .from('profiles')
        .upsert(resolvedProfile, { onConflict: 'id', ignoreDuplicates: true });
    }
    setProfile(resolvedProfile);

    const isAdminUser = resolvedProfile.role === 'admin';

    const ordersQuery = supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });

    const reservationsQuery = supabase
      .from('reservations')
      .select('*')
      .order('reservation_date', { ascending: false });

    const addressesQuery = supabase
      .from('addresses')
      .select('*')
      .eq('user_id', authUser.id)
      .order('is_default', { ascending: false });

    const [ordersRes, reservationsRes, addrRes] = await Promise.all([
      isAdminUser ? ordersQuery : ordersQuery.eq('user_id', authUser.id),
      isAdminUser ? reservationsQuery : reservationsQuery.eq('user_id', authUser.id),
      addressesQuery,
    ]);

    if (ordersRes.data) setOrders(ordersRes.data);
    if (reservationsRes.data) setReservations(reservationsRes.data);
    if (addrRes.data) setAddresses(addrRes.data);

    if (isAdminUser) {
      const { count } = await supabase
        .from('profiles')
        .select('id', { count: 'exact', head: true });
      if (typeof count === 'number') setCustomersCount(count);
    }
  }, []);

  useEffect(() => {
    loadSupabasePublicData();

    if (!isSupabaseConfigured || !supabase) return undefined;

    supabase.auth.getSession().then(({ data }) => {
      const sessionUser = data?.session?.user || null;
      setUser(sessionUser);
      if (sessionUser) {
        loadUserScopedData(sessionUser);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user || null;
      setUser(nextUser);
      if (nextUser) {
        loadUserScopedData(nextUser);
      } else {
        setProfile(null);
        setAddresses([]);
        setOrders([]);
        setReservations([]);
      }
    });

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, [loadSupabasePublicData, loadUserScopedData]);

  // Derived role
  const isAdmin = useMemo(() => profile?.role === 'admin', [profile]);

  // Cart Actions
  const addToCart = useCallback(
    (item) => {
      if (!item.is_available) {
        showToast(`${item.name} is currently unavailable.`, 'error');
        return;
      }
      setCart((prev) => {
        const existing = prev.find((c) => c.menu_item_id === item.id);
        if (existing) {
          return prev.map((c) =>
            c.menu_item_id === item.id ? { ...c, quantity: c.quantity + 1 } : c
          );
        }
        return [
          ...prev,
          {
            menu_item_id: item.id,
            name: item.name,
            price: Number(item.price),
            dietary_type: item.dietary_type,
            image_url: item.image_url,
            quantity: 1,
          },
        ];
      });
      showToast(`Added ${item.name} to cart`);
    },
    [showToast]
  );

  const updateCartQty = useCallback((menuItemId, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c.menu_item_id === menuItemId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((menuItemId) => {
    setCart((prev) => prev.filter((c) => c.menu_item_id !== menuItemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCouponCode('');
  }, []);

  const cartItemCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const calculateTotals = useCallback(
    (orderType = 'delivery', couponCode = appliedCouponCode) => {
      const subtotal = cart.reduce((acc, item) => acc + Number(item.price) * item.quantity, 0);
      const taxPercent = Number(settings.tax_percent ?? 5);
      const taxAmount = Math.round((subtotal * taxPercent) / 100);
      const baseDelivery = Number(settings.delivery_fee ?? 40);
      const freeThreshold = Number(settings.free_delivery_above ?? 599);
      const deliveryFee =
        orderType === 'takeaway' || subtotal === 0 || subtotal >= freeThreshold ? 0 : baseDelivery;

      let discountAmount = 0;
      let validCoupon = null;
      if (couponCode) {
        const found = coupons.find(
          (c) => c.code.toUpperCase() === couponCode.trim().toUpperCase() && c.is_active
        );
        if (found && subtotal >= Number(found.min_order_amount || 0)) {
          validCoupon = found;
          if (found.discount_type === 'percentage') {
            const raw = Math.round((subtotal * Number(found.discount_value)) / 100);
            discountAmount = found.max_discount_amount
              ? Math.min(raw, Number(found.max_discount_amount))
              : raw;
          } else {
            discountAmount = Number(found.discount_value);
          }
          discountAmount = Math.min(discountAmount, subtotal);
        }
      }

      const total = Math.max(0, subtotal + taxAmount + deliveryFee - discountAmount);
      return {
        subtotal,
        taxPercent,
        taxAmount,
        deliveryFee,
        discountAmount,
        validCoupon,
        total,
      };
    },
    [cart, settings, coupons, appliedCouponCode]
  );

  const applyCoupon = useCallback(
    (code, subtotal) => {
      const clean = String(code || '').trim().toUpperCase();
      if (!clean) {
        setAppliedCouponCode('');
        return { ok: true };
      }
      const found = coupons.find((c) => c.code.toUpperCase() === clean && c.is_active);
      if (!found) {
        showToast('Invalid or inactive coupon code.', 'error');
        return { ok: false, error: 'Invalid or inactive coupon code.' };
      }
      if (subtotal < Number(found.min_order_amount || 0)) {
        const msg = `Minimum order of ₹${found.min_order_amount} required for ${found.code}.`;
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }
      setAppliedCouponCode(found.code);
      showToast(`Coupon ${found.code} applied!`);
      return { ok: true, coupon: found };
    },
    [coupons, showToast]
  );

  // Auth Actions
  const signUp = async ({ fullName, email, phone, password }) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName, phone },
        },
      });
      if (error) throw error;
      showToast('Account created! Please check your email if verification is enabled.');
      return data;
    }

    const users = readLS(LS_KEYS.LOCAL_USERS_DB, []);
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('An account with this email already exists.');
    }
    const newUser = {
      id: `local-${Date.now()}`,
      email,
      password,
      full_name: fullName,
      phone,
      role: email.toLowerCase() === ADMIN_DEFAULT_EMAIL.toLowerCase() ? 'admin' : 'customer',
      created_at: new Date().toISOString(),
    };
    writeLS(LS_KEYS.LOCAL_USERS_DB, [...users, newUser]);
    const safeUser = { ...newUser };
    delete safeUser.password;
    writeLS(LS_KEYS.LOCAL_USER, safeUser);
    setUser(safeUser);
    setProfile(safeUser);
    setCustomersCount(users.length + 1);
    showToast(`Welcome to IRAA, ${fullName}!`);
    return { user: safeUser };
  };

  const signIn = async ({ email, password }) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      showToast('Signed in successfully.');
      return data;
    }

    const users = readLS(LS_KEYS.LOCAL_USERS_DB, []);
    const matched = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!matched) {
      throw new Error('Invalid email or password.');
    }
    const safeUser = { ...matched };
    delete safeUser.password;
    writeLS(LS_KEYS.LOCAL_USER, safeUser);
    setUser(safeUser);
    setProfile(safeUser);
    showToast(`Welcome back, ${safeUser.full_name || safeUser.email}!`);
    return { user: safeUser };
  };

  const loginDemoRole = (role) => {
    if (isSupabaseConfigured) {
      showToast('Demo quick-login is disabled when live Supabase Auth is active.', 'error');
      return;
    }
    const demoUser =
      role === 'admin'
        ? {
            id: 'demo-admin',
            email: ADMIN_DEFAULT_EMAIL,
            full_name: 'IRAA Restaurant Manager',
            phone: '+91 81218 34111',
            role: 'admin',
          }
        : {
            id: 'demo-customer',
            email: 'guest@iraarestaurant.in',
            full_name: 'Aarav Reddy',
            phone: '+91 98490 12345',
            role: 'customer',
          };
    writeLS(LS_KEYS.LOCAL_USER, demoUser);
    setUser(demoUser);
    setProfile(demoUser);
    showToast(`Signed in as ${demoUser.full_name} (${role})`);
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    } else {
      localStorage.removeItem(LS_KEYS.LOCAL_USER);
      setUser(null);
      setProfile(null);
    }
    showToast('Signed out.');
  };

  const resetPassword = async (email) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) throw error;
      showToast('Password reset link sent to your email.');
      return;
    }
    showToast('In Local Preview Mode, password reset emails require Supabase Auth configuration.', 'info');
  };

  const updateProfileInfo = async ({ full_name, phone }) => {
    if (!user) throw new Error('Not signed in');
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('profiles')
        .update({ full_name, phone })
        .eq('id', user.id)
        .select()
        .single();
      if (error) throw error;
      setProfile(data);
      showToast('Profile updated.');
      return data;
    }
    const updated = { ...profile, full_name, phone };
    setProfile(updated);
    setUser(updated);
    writeLS(LS_KEYS.LOCAL_USER, updated);
    showToast('Profile updated.');
    return updated;
  };

  // Addresses
  const saveAddress = async (addr) => {
    if (!user) throw new Error('Sign in to save addresses.');
    if (isSupabaseConfigured && supabase) {
      if (addr.is_default) {
        await supabase.from('addresses').update({ is_default: false }).eq('user_id', user.id);
      }
      const payload = { ...addr, user_id: user.id };
      const { data, error } = addr.id
        ? await supabase.from('addresses').update(payload).eq('id', addr.id).select().single()
        : await supabase.from('addresses').insert(payload).select().single();
      if (error) throw error;
      await loadUserScopedData(user);
      showToast('Address saved.');
      return data;
    }
    setAddresses((prev) => {
      const base = addr.is_default ? prev.map((a) => ({ ...a, is_default: false })) : prev;
      if (addr.id) {
        return base.map((a) => (a.id === addr.id ? { ...a, ...addr } : a));
      }
      return [{ ...addr, id: `addr-${Date.now()}`, user_id: user.id }, ...base];
    });
    showToast('Address saved.');
  };

  const deleteAddress = async (id) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('addresses').delete().eq('id', id);
      if (error) throw error;
    }
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    showToast('Address removed.');
  };

  // Place Order
  const placeOrder = async ({
    customerName,
    customerPhone,
    customerEmail,
    orderType,
    deliveryAddress,
    specialInstructions,
    paymentMethod,
    paymentReference = '',
    paymentStatus,
    totals,
  }) => {
    const orderNumber = generateOrderNumber();
    const initialHistory = [
      { status: 'Order Placed', timestamp: new Date().toISOString(), note: 'Received by IRAA Restaurant' },
    ];

    const orderId = crypto.randomUUID ? crypto.randomUUID() : undefined;
    const orderPayload = {
      ...(orderId ? { id: orderId } : {}),
      order_number: orderNumber,
      user_id: user?.id || null,
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_email: customerEmail || '',
      order_type: orderType,
      delivery_address: orderType === 'delivery' ? deliveryAddress : null,
      special_instructions: specialInstructions || '',
      subtotal: totals.subtotal,
      tax_amount: totals.taxAmount,
      delivery_fee: totals.deliveryFee,
      discount_amount: totals.discountAmount,
      coupon_code: totals.validCoupon?.code || null,
      total_amount: totals.total,
      payment_method: paymentMethod,
      payment_status: paymentStatus,
      payment_reference: paymentReference,
      status: 'Order Placed',
      status_history: initialHistory,
    };

    if (isSupabaseConfigured && supabase) {
      try {
        let createdOrder;
        if (user) {
          const { data, error: orderErr } = await supabase
            .from('orders')
            .insert(orderPayload)
            .select()
            .single();
          if (orderErr) throw orderErr;
          createdOrder = data;
        } else {
          const { error: orderErr } = await supabase.from('orders').insert(orderPayload);
          if (orderErr) throw orderErr;
          createdOrder = { ...orderPayload, created_at: new Date().toISOString() };
        }

        const isUuid = (val) =>
          typeof val === 'string' &&
          /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(val);

        const itemsPayload = cart.map((item) => ({
          order_id: createdOrder.id,
          menu_item_id: isUuid(item.menu_item_id) ? item.menu_item_id : null,
          item_name: item.name,
          dietary_type: item.dietary_type,
          quantity: item.quantity,
          unit_price: item.price,
          total_price: item.price * item.quantity,
        }));

        let createdItems = itemsPayload;
        if (user) {
          const { data, error: itemsErr } = await supabase
            .from('order_items')
            .insert(itemsPayload)
            .select();
          if (itemsErr) throw itemsErr;
          createdItems = data;
        } else {
          const { error: itemsErr } = await supabase.from('order_items').insert(itemsPayload);
          if (itemsErr) throw itemsErr;
        }

        const fullOrder = { ...createdOrder, order_items: createdItems };
        setOrders((prev) => [fullOrder, ...prev]);
        clearCart();
        return fullOrder;
      } catch (err) {
        if (err?.message?.includes('Failed to fetch') || err?.message?.includes('NetworkError')) {
          throw new Error(
            'Cannot reach Supabase: your Wi-Fi DNS may be blocking *.supabase.co. Enable Secure DNS (1.1.1.1 / 8.8.8.8) in your browser settings and retry.'
          );
        }
        throw err;
      }
    }

    const localOrder = {
      ...orderPayload,
      id: `ord-${Date.now()}`,
      created_at: new Date().toISOString(),
      order_items: cart.map((item, idx) => ({
        id: `oi-${Date.now()}-${idx}`,
        menu_item_id: item.menu_item_id,
        item_name: item.name,
        dietary_type: item.dietary_type,
        quantity: item.quantity,
        unit_price: item.price,
        total_price: item.price * item.quantity,
      })),
    };
    setOrders((prev) => [localOrder, ...prev]);
    clearCart();
    return localOrder;
  };

  const trackOrderByCode = async (orderNumber, phone) => {
    const cleanNum = String(orderNumber || '').trim().toUpperCase();
    const cleanPhone = normalizePhone(phone);

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.rpc('track_order_by_code', {
        p_order_number: cleanNum,
        p_phone: cleanPhone,
      });
      if (error) throw error;
      const found = Array.isArray(data) ? data[0] : data;
      if (!found) return null;
      const { data: items } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', found.id);
      return { ...found, order_items: items || [] };
    }

    return (
      orders.find(
        (o) =>
          o.order_number.toUpperCase() === cleanNum &&
          normalizePhone(o.customer_phone) === cleanPhone
      ) || null
    );
  };

  const updateOrderStatus = async (orderId, nextStatus, extra = {}) => {
    const existing = orders.find((o) => o.id === orderId);
    const history = Array.isArray(existing?.status_history) ? existing.status_history : [];
    const updatedHistory = [
      ...history,
      { status: nextStatus, timestamp: new Date().toISOString(), note: extra.note || '' },
    ];
    const patch = {
      status: nextStatus,
      status_history: updatedHistory,
      ...(extra.payment_status ? { payment_status: extra.payment_status } : {}),
    };

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('orders').update(patch).eq('id', orderId);
      if (error) throw error;
    }

    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...patch } : o)));
    showToast(`Order updated to "${nextStatus}"`);
  };

  // Reservations
  const getSlotAvailability = async (dateStr) => {
    if (!dateStr) return {};
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.rpc('get_slot_availability', { p_date: dateStr });
      if (!error && Array.isArray(data)) {
        const counts = {};
        data.forEach((row) => {
          counts[row.time_slot] = Number(row.booked_count || 0);
        });
        return counts;
      }
    }
    const counts = {};
    reservations
      .filter(
        (r) =>
          r.reservation_date === dateStr &&
          ['Pending', 'Confirmed', 'Seated'].includes(r.status)
      )
      .forEach((r) => {
        counts[r.time_slot] = (counts[r.time_slot] || 0) + 1;
      });
    return counts;
  };

  const createReservation = async ({
    customerName,
    customerPhone,
    customerEmail,
    reservationDate,
    timeSlot,
    guestCount,
    seatingPreference,
    specialRequests,
  }) => {
    const cleanPhone = normalizePhone(customerPhone);
    if (cleanPhone.length < 10) {
      throw new Error('Please enter a valid 10-digit phone number.');
    }

    // Check slot configuration & capacity
    const slotCfg = (settings.reservation_slots || []).find((s) => s.slot === timeSlot);
    if (!slotCfg || !slotCfg.enabled) {
      throw new Error('Selected time slot is currently unavailable.');
    }

    const slotCounts = await getSlotAvailability(reservationDate);
    if ((slotCounts[timeSlot] || 0) >= Number(slotCfg.max_tables || 8)) {
      throw new Error(`All tables are currently booked for ${timeSlot} on ${reservationDate}.`);
    }

    // Prevent duplicate active bookings locally (Supabase also enforces unique index)
    const duplicate = reservations.find(
      (r) =>
        normalizePhone(r.customer_phone) === cleanPhone &&
        r.reservation_date === reservationDate &&
        r.time_slot === timeSlot &&
        ['Pending', 'Confirmed', 'Seated'].includes(r.status)
    );
    if (duplicate) {
      throw new Error(
        `A reservation (${duplicate.booking_code}) already exists for this phone number at ${timeSlot} on ${reservationDate}.`
      );
    }

    const reservationId = crypto.randomUUID ? crypto.randomUUID() : undefined;
    const payload = {
      ...(reservationId ? { id: reservationId } : {}),
      booking_code: generateBookingCode(),
      user_id: user?.id || null,
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_email: customerEmail || '',
      reservation_date: reservationDate,
      time_slot: timeSlot,
      guest_count: Number(guestCount),
      seating_preference: seatingPreference || 'Indoor Dining',
      special_requests: specialRequests || '',
      status: 'Pending',
    };

    if (isSupabaseConfigured && supabase) {
      let created;
      if (user) {
        const { data, error } = await supabase.from('reservations').insert(payload).select().single();
        if (error) {
          if (error.code === '23505') {
            throw new Error('You already have an active reservation for this date and time slot.');
          }
          throw error;
        }
        created = data;
      } else {
        // Guest inserts omit .select() because SELECT RLS only allows owners/admins to read reservation rows
        const { error } = await supabase.from('reservations').insert(payload);
        if (error) {
          if (error.code === '23505') {
            throw new Error('You already have an active reservation for this date and time slot.');
          }
          throw error;
        }
        created = { ...payload, created_at: new Date().toISOString() };
      }
      setReservations((prev) => [created, ...prev]);
      showToast(`Table request received! Code: ${created.booking_code}`);
      return created;
    }

    const localRes = { ...payload, id: `res-${Date.now()}`, created_at: new Date().toISOString() };
    setReservations((prev) => [localRes, ...prev]);
    showToast(`Table request received! Code: ${localRes.booking_code}`);
    return localRes;
  };

  const updateReservationStatus = async (resId, status) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('reservations').update({ status }).eq('id', resId);
      if (error) throw error;
    }
    setReservations((prev) => prev.map((r) => (r.id === resId ? { ...r, status } : r)));
    showToast(`Reservation marked as ${status}`);
  };

  // Admin Menu & Store Management
  const uploadMediaFile = async (file, bucket = 'menu-images') => {
    if (!file) return '';
    if (isSupabaseConfigured && supabase) {
      const ext = file.name.split('.').pop();
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      return data.publicUrl;
    }
    // Local preview fallback via FileReader data URL
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(file);
    });
  };

  const saveMenuItem = async (item) => {
    const payload = {
      ...item,
      price: Number(item.price),
      is_placeholder_image: item.image_url?.startsWith('/images/placeholders/') ? true : Boolean(item.is_placeholder_image),
    };
    if (isSupabaseConfigured && supabase) {
      const { data, error } = item.id
        ? await supabase.from('menu_items').update(payload).eq('id', item.id).select().single()
        : await supabase.from('menu_items').insert(payload).select().single();
      if (error) throw error;
      setMenuItems((prev) =>
        item.id ? prev.map((m) => (m.id === item.id ? data : m)) : [data, ...prev]
      );
      showToast(`${data.name} saved.`);
      return data;
    }
    if (item.id) {
      setMenuItems((prev) => prev.map((m) => (m.id === item.id ? { ...m, ...payload } : m)));
      showToast(`${payload.name} updated.`);
      return payload;
    }
    const created = { ...payload, id: `item-${Date.now()}` };
    setMenuItems((prev) => [created, ...prev]);
    showToast(`${created.name} added to menu.`);
    return created;
  };

  const deleteMenuItem = async (id) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('menu_items').delete().eq('id', id);
      if (error) throw error;
    }
    setMenuItems((prev) => prev.filter((m) => m.id !== id));
    showToast('Menu item deleted.');
  };

  const saveCategory = async (cat) => {
    const payload = {
      ...cat,
      slug: cat.slug || slugify(cat.name),
      display_order: Number(cat.display_order || categories.length + 1),
    };
    if (isSupabaseConfigured && supabase) {
      const { data, error } = cat.id
        ? await supabase.from('food_categories').update(payload).eq('id', cat.id).select().single()
        : await supabase.from('food_categories').insert(payload).select().single();
      if (error) throw error;
      setCategories((prev) =>
        cat.id ? prev.map((c) => (c.id === cat.id ? data : c)) : [...prev, data]
      );
      showToast(`Category "${data.name}" saved.`);
      return data;
    }
    if (cat.id) {
      setCategories((prev) => prev.map((c) => (c.id === cat.id ? { ...c, ...payload } : c)));
    } else {
      setCategories((prev) => [...prev, { ...payload, id: `cat-${Date.now()}` }]);
    }
    showToast(`Category "${payload.name}" saved.`);
  };

  const saveGalleryImage = async (img) => {
    const payload = {
      ...img,
      is_placeholder: img.image_url?.startsWith('/images/placeholders/') ? true : false,
    };
    if (isSupabaseConfigured && supabase) {
      const { data, error } = img.id
        ? await supabase.from('gallery_images').update(payload).eq('id', img.id).select().single()
        : await supabase.from('gallery_images').insert(payload).select().single();
      if (error) throw error;
      setGalleryImages((prev) =>
        img.id ? prev.map((g) => (g.id === img.id ? data : g)) : [data, ...prev]
      );
      showToast('Gallery photo saved.');
      return data;
    }
    if (img.id) {
      setGalleryImages((prev) => prev.map((g) => (g.id === img.id ? { ...g, ...payload } : g)));
    } else {
      setGalleryImages((prev) => [{ ...payload, id: `gal-${Date.now()}` }, ...prev]);
    }
    showToast('Gallery photo saved.');
  };

  const deleteGalleryImage = async (id) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('gallery_images').delete().eq('id', id);
      if (error) throw error;
    }
    setGalleryImages((prev) => prev.filter((g) => g.id !== id));
    showToast('Gallery image removed.');
  };

  const saveCoupon = async (coupon) => {
    const payload = {
      ...coupon,
      code: coupon.code.trim().toUpperCase(),
      discount_value: Number(coupon.discount_value),
      min_order_amount: Number(coupon.min_order_amount || 0),
      max_discount_amount: coupon.max_discount_amount ? Number(coupon.max_discount_amount) : null,
    };
    if (isSupabaseConfigured && supabase) {
      const { data, error } = coupon.id
        ? await supabase.from('coupons').update(payload).eq('id', coupon.id).select().single()
        : await supabase.from('coupons').insert(payload).select().single();
      if (error) throw error;
      setCoupons((prev) =>
        coupon.id ? prev.map((c) => (c.id === coupon.id ? data : c)) : [data, ...prev]
      );
      showToast(`Coupon ${data.code} saved.`);
      return data;
    }
    if (coupon.id) {
      setCoupons((prev) => prev.map((c) => (c.id === coupon.id ? { ...c, ...payload } : c)));
    } else {
      setCoupons((prev) => [{ ...payload, id: `cpn-${Date.now()}` }, ...prev]);
    }
    showToast(`Coupon ${payload.code} saved.`);
  };

  const deleteCoupon = async (id) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('coupons').delete().eq('id', id);
      if (error) throw error;
    }
    setCoupons((prev) => prev.filter((c) => c.id !== id));
    showToast('Coupon deleted.');
  };

  const updateSettings = async (nextSettings) => {
    const merged = { ...settings, ...nextSettings };
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('restaurant_settings').update(merged).eq('id', 1);
      if (error) throw error;
    }
    setSettings(merged);
    showToast('Restaurant settings updated.');
  };

  const value = {
    loading,
    isSupabaseConfigured,
    settings,
    categories,
    menuItems,
    coupons,
    galleryImages,
    cart,
    cartItemCount,
    isCartOpen,
    setIsCartOpen,
    appliedCouponCode,
    setAppliedCouponCode,
    orders,
    reservations,
    addresses,
    user,
    profile,
    isAdmin,
    customersCount,
    toasts,
    showToast,
    dismissToast,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    calculateTotals,
    applyCoupon,
    signUp,
    signIn,
    loginDemoRole,
    signOut,
    resetPassword,
    updateProfileInfo,
    saveAddress,
    deleteAddress,
    placeOrder,
    trackOrderByCode,
    updateOrderStatus,
    getSlotAvailability,
    createReservation,
    updateReservationStatus,
    uploadMediaFile,
    saveMenuItem,
    deleteMenuItem,
    saveCategory,
    saveGalleryImage,
    deleteGalleryImage,
    saveCoupon,
    deleteCoupon,
    updateSettings,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
