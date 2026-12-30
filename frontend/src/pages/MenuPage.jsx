import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal, ShoppingBag, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { FoodCard } from '../components/FoodCard';
import { formatINR } from '../utils/formatters';

export function MenuPage() {
  useDocumentTitle(
    'Food Menu',
    'Explore IRAA Restaurant complete menu: Hyderabadi Biryani, Arabian Mandi, Starters, Soups, Tandoori, Indian Cuisine, Chinese, Desserts & Beverages.'
  );

  const { categories, menuItems, cartItemCount, calculateTotals, setIsCartOpen } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || 'all'
  );
  const [dietFilter, setDietFilter] = useState('all'); // all | veg | non_veg
  const [tagFilter, setTagFilter] = useState(searchParams.get('filter') || 'all'); // all | popular | special
  const [sortBy, setSortBy] = useState('default'); // default | price_asc | price_desc

  useEffect(() => {
    const catParam = searchParams.get('category');
    const filterParam = searchParams.get('filter');
    if (catParam) setSelectedCategory(catParam);
    if (filterParam) setTagFilter(filterParam);
  }, [searchParams]);

  const activeCategories = useMemo(
    () => categories.filter((c) => c.is_active).sort((a, b) => a.display_order - b.display_order),
    [categories]
  );

  const categoryById = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c])),
    [categories]
  );

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    let list = menuItems.filter((item) => {
      const cat = categoryById[item.category_id];
      if (selectedCategory !== 'all' && cat?.slug !== selectedCategory) return false;
      if (dietFilter === 'veg' && item.dietary_type !== 'veg') return false;
      if (dietFilter === 'non_veg' && item.dietary_type === 'veg') return false;
      if (tagFilter === 'popular' && !item.is_popular) return false;
      if (tagFilter === 'special' && !item.is_todays_special) return false;
      if (query) {
        const hay = `${item.name} ${item.description} ${cat?.name || ''}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price_desc') {
      list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    return list;
  }, [menuItems, categoryById, selectedCategory, dietFilter, tagFilter, search, sortBy]);

  const totals = calculateTotals('delivery');

  const handleCategoryClick = (slug) => {
    setSelectedCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] font-semibold text-iraa-primary">
            IRAA Kitchen • Himayatnagar
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-iraa-text mt-1">
            Complete Food Menu
          </h1>
          <p className="mt-2 text-sm text-iraa-muted max-w-2xl">
            Browse across {activeCategories.length} categories — Hyderabadi Biryanis, Smoked Arabian Mandi, Tandoori Kebabs, Curries, Chinese &amp; Desserts.
          </p>
        </div>
        <div className="flex items-start gap-2 p-3 rounded-xl bg-iraa-surface-alt border border-iraa-border text-xs text-iraa-muted max-w-sm">
          <Info className="w-4 h-4 text-iraa-primary shrink-0 mt-0.5" />
          <span>
            Listed prices are based on public reference menus and may be updated by the restaurant owner anytime.
          </span>
        </div>
      </div>

      {/* Search & Filters Bar */}
      <div className="bg-iraa-surface border border-iraa-border rounded-2xl p-4 space-y-4 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-iraa-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search biryani, mandi, tikka, paneer, soups..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-sm focus:outline-none focus:border-iraa-primary"
              aria-label="Search menu items"
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-2 flex-wrap">
            {[
              { id: 'all', label: 'All' },
              { id: 'veg', label: 'Veg Only' },
              { id: 'non_veg', label: 'Non-Veg' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDietFilter(opt.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  dietFilter === opt.id
                    ? opt.id === 'veg'
                      ? 'bg-[#2E7D32] text-white border-[#2E7D32]'
                      : opt.id === 'non_veg'
                      ? 'bg-[#C62828] text-white border-[#C62828]'
                      : 'bg-iraa-primary text-white border-iraa-primary'
                    : 'bg-iraa-bg text-iraa-text border-iraa-border hover:border-iraa-primary'
                }`}
              >
                {opt.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setTagFilter((t) => (t === 'popular' ? 'all' : 'popular'))}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                tagFilter === 'popular'
                  ? 'bg-iraa-accent text-white border-iraa-accent'
                  : 'bg-iraa-bg text-iraa-text border-iraa-border'
              }`}
            >
              Popular
            </button>
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-iraa-muted shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-iraa-border bg-iraa-bg text-xs font-medium focus:outline-none focus:border-iraa-primary"
              aria-label="Sort menu items"
            >
              <option value="default">Sort: Recommended</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => handleCategoryClick('all')}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap border cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-iraa-primary text-white border-iraa-primary'
                : 'bg-iraa-bg text-iraa-text border-iraa-border hover:border-iraa-primary'
            }`}
          >
            All Categories ({menuItems.length})
          </button>
          {activeCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryClick(cat.slug)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap border cursor-pointer ${
                selectedCategory === cat.slug
                  ? 'bg-iraa-primary text-white border-iraa-primary'
                  : 'bg-iraa-bg text-iraa-text border-iraa-border hover:border-iraa-primary'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-iraa-muted">
        <span>Showing {filteredItems.length} dishes</span>
        {(search || selectedCategory !== 'all' || dietFilter !== 'all' || tagFilter !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setDietFilter('all');
              setTagFilter('all');
              handleCategoryClick('all');
            }}
            className="text-iraa-primary font-semibold hover:underline"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Menu Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-16 bg-iraa-surface rounded-3xl border border-iraa-border">
          <p className="font-display text-2xl font-bold text-iraa-text">No dishes match your filters</p>
          <p className="text-sm text-iraa-muted mt-1">
            Try clearing your search or switching dietary filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <FoodCard
              key={item.id}
              item={item}
              categoryName={categoryById[item.category_id]?.name}
            />
          ))}
        </div>
      )}

      {/* Sticky Mini Cart Bar on Mobile/Desktop when items exist */}
      {cartItemCount > 0 && (
        <div className="sticky bottom-4 z-30 max-w-xl mx-auto">
          <div className="bg-iraa-primary text-white rounded-2xl p-4 shadow-xl flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-white/80">
                {cartItemCount} {cartItemCount === 1 ? 'item' : 'items'} in cart
              </p>
              <p className="text-base font-bold">
                Subtotal: {formatINR(totals.subtotal)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold cursor-pointer"
              >
                View Cart
              </button>
              <Link
                to="/order"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-iraa-accent hover:bg-[#9D4E29] text-white text-xs font-semibold"
              >
                <ShoppingBag className="w-3.5 h-3.5" /> Checkout
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
