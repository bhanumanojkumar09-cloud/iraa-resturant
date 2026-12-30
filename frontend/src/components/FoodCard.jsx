import React from 'react';
import { Plus, Minus, Flame, Star } from 'lucide-react';
import { DietaryBadge } from './DietaryBadge';
import { formatINR } from '../utils/formatters';
import { useApp } from '../context/AppContext';

export function FoodCard({ item, categoryName }) {
  const { cart, addToCart, updateCartQty } = useApp();
  const inCart = cart.find((c) => c.menu_item_id === item.id);

  return (
    <article className="group bg-iraa-surface border border-iraa-border rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden bg-iraa-surface-alt">
        <img
          src={item.image_url || '/images/menu/chicken-dum-biryani.jpg'}
          alt={item.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = '/images/placeholders/biryani.svg';
          }}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {item.is_todays_special && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-iraa-accent text-white shadow-xs">
              <Flame className="w-3 h-3" /> Today&apos;s Special
            </span>
          )}
          {item.is_popular && !item.is_todays_special && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-iraa-primary text-white shadow-xs">
              <Star className="w-3 h-3 fill-current" /> Popular
            </span>
          )}
        </div>
        {!item.is_available && (
          <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
            <span className="px-3 py-1.5 rounded-full bg-white text-iraa-text text-xs font-semibold tracking-wide">
              Currently Unavailable
            </span>
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2">
            <DietaryBadge type={item.dietary_type} />
            {categoryName && (
              <span className="text-[11px] uppercase tracking-wider font-semibold text-iraa-muted">
                {categoryName}
              </span>
            )}
          </div>
          {item.spice_level === 'spicy' && (
            <span className="text-[11px] font-medium text-iraa-accent">Spicy</span>
          )}
        </div>

        <h3 className="font-display text-xl font-bold text-iraa-text leading-snug mb-1">
          {item.name}
        </h3>

        {item.description && (
          <p className="text-xs text-iraa-muted leading-relaxed line-clamp-2 mb-4 flex-1">
            {item.description}
          </p>
        )}

        <div className="pt-3 mt-auto border-t border-iraa-border/70 flex items-center justify-between gap-2">
          <div>
            <span className="text-lg font-bold text-iraa-text">
              {formatINR(item.price)}
            </span>
            {!item.price_verified && (
              <span className="block text-[10px] text-iraa-muted">Ref. menu price</span>
            )}
          </div>

          {!item.is_available ? (
            <button
              type="button"
              disabled
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-iraa-surface-alt text-iraa-muted cursor-not-allowed"
            >
              Sold Out
            </button>
          ) : inCart ? (
            <div className="inline-flex items-center bg-iraa-primary text-white rounded-xl overflow-hidden shadow-xs">
              <button
                type="button"
                onClick={() => updateCartQty(item.id, -1)}
                className="p-2 hover:bg-iraa-primary-hover"
                aria-label={`Decrease quantity of ${item.name}`}
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2.5 text-xs font-bold min-w-[24px] text-center">
                {inCart.quantity}
              </span>
              <button
                type="button"
                onClick={() => updateCartQty(item.id, 1)}
                className="p-2 hover:bg-iraa-primary-hover"
                aria-label={`Increase quantity of ${item.name}`}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => addToCart(item)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-iraa-primary hover:bg-iraa-primary-hover text-white shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
