import React from 'react';
import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DietaryBadge } from './DietaryBadge';
import { formatINR } from '../utils/formatters';

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateCartQty,
    removeFromCart,
    calculateTotals,
  } = useApp();

  if (!isCartOpen) return null;

  const totals = calculateTotals('delivery');

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]">
      <div
        className="fixed inset-0"
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />
      <aside
        className="relative w-full max-w-md bg-iraa-bg h-full shadow-2xl flex flex-col border-l border-iraa-border animate-fade-up"
        aria-label="Shopping Cart"
      >
        <div className="p-5 bg-iraa-surface border-b border-iraa-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-iraa-primary" />
            <h2 className="font-display text-2xl font-bold text-iraa-text">Your Order</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="p-2 rounded-xl hover:bg-iraa-surface-alt text-iraa-text"
            aria-label="Close Cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {cart.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto rounded-full bg-iraa-surface-alt flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-iraa-primary" />
              </div>
              <p className="font-display text-2xl font-bold text-iraa-text mb-1">
                Your plate is empty
              </p>
              <p className="text-sm text-iraa-muted mb-6">
                Explore our Hyderabadi Biryanis, Arabian Mandi, and Tandoori dishes.
              </p>
              <Link
                to="/menu"
                onClick={() => setIsCartOpen(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-iraa-primary text-white text-sm font-semibold"
              >
                Browse Menu <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.menu_item_id}
                className="p-3.5 rounded-2xl bg-iraa-surface border border-iraa-border flex items-center gap-3"
              >
                <img
                  src={item.image_url || '/images/placeholders/biryani.svg'}
                  alt={item.name}
                  className="w-16 h-16 rounded-xl object-cover shrink-0 bg-iraa-surface-alt"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <DietaryBadge type={item.dietary_type} />
                    <h3 className="text-sm font-semibold text-iraa-text truncate">
                      {item.name}
                    </h3>
                  </div>
                  <p className="text-xs text-iraa-muted mt-0.5">
                    {formatINR(item.price)} each
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center border border-iraa-border rounded-lg overflow-hidden bg-iraa-bg">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.menu_item_id, -1)}
                        className="p-1.5 hover:bg-iraa-surface-alt"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.menu_item_id, 1)}
                        className="p-1.5 hover:bg-iraa-surface-alt"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-iraa-text">
                        {formatINR(item.price * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.menu_item_id)}
                        className="p-1 text-iraa-muted hover:text-red-600"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 bg-iraa-surface border-t border-iraa-border space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-iraa-muted">
                <span>Subtotal</span>
                <span>{formatINR(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-iraa-muted">
                <span>Est. GST ({totals.taxPercent}%)</span>
                <span>{formatINR(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-iraa-muted">
                <span>Delivery</span>
                <span>
                  {totals.deliveryFee === 0 ? 'Free' : formatINR(totals.deliveryFee)}
                </span>
              </div>
              <div className="pt-2 border-t border-iraa-border flex justify-between font-bold text-base text-iraa-text">
                <span>Estimated Total</span>
                <span>{formatINR(totals.total)}</span>
              </div>
            </div>
            <Link
              to="/order"
              onClick={() => setIsCartOpen(false)}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-iraa-primary hover:bg-iraa-primary-hover text-white font-semibold text-sm shadow-sm"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
