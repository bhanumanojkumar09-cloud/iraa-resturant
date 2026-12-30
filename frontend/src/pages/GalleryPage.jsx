import React, { useMemo, useState } from 'react';
import { X, Camera, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const GALLERY_CATEGORIES = [
  'All',
  'Exterior',
  'Interior',
  'Dining Area',
  'Food Presentation',
  'Special Arrangements',
];

export function GalleryPage() {
  useDocumentTitle(
    'Gallery',
    'View IRAA Restaurant dining area, interior architecture, exterior entrance, and signature food presentation.'
  );

  const { galleryImages } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lightbox, setLightbox] = useState(null);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return galleryImages;
    return galleryImages.filter((g) => g.category === selectedCategory);
  }, [galleryImages, selectedCategory]);

  const hasPlaceholders = galleryImages.some((g) => g.is_placeholder);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] font-semibold text-iraa-primary">
            Visual Spaces &amp; Plating
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-iraa-text mt-1">
            Restaurant Gallery
          </h1>
          <p className="mt-2 text-sm text-iraa-muted max-w-2xl">
            Explore our dining ambience, architectural archways, family seating spaces, and culinary highlights.
          </p>
        </div>
        {hasPlaceholders && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-iraa-surface-alt border border-iraa-border text-xs text-iraa-muted max-w-md">
            <Info className="w-4 h-4 text-iraa-primary shrink-0 mt-0.5" />
            <span>
              Items labeled <strong>Preview</strong> are replaceable architectural/food illustrations. Restaurant owners can upload verified photographs in the Admin Dashboard.
            </span>
          </div>
        )}
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {GALLERY_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-semibold border cursor-pointer ${
              selectedCategory === cat
                ? 'bg-iraa-primary text-white border-iraa-primary'
                : 'bg-iraa-surface text-iraa-text border-iraa-border hover:border-iraa-primary'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 rounded-3xl bg-iraa-surface border border-iraa-border">
          <Camera className="w-8 h-8 text-iraa-muted mx-auto mb-2" />
          <p className="text-sm text-iraa-muted">No photos in this category yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightbox(item)}
              className="text-left group rounded-2xl overflow-hidden bg-iraa-surface border border-iraa-border hover:shadow-md transition-all cursor-pointer"
            >
              <div className="aspect-[4/3] overflow-hidden bg-iraa-surface-alt relative">
                <img
                  src={item.image_url}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {item.is_placeholder && (
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/65 text-white text-[10px] font-medium">
                    Illustrative Preview
                  </span>
                )}
              </div>
              <div className="p-4">
                <span className="text-[11px] uppercase tracking-wider font-semibold text-iraa-primary">
                  {item.category}
                </span>
                <h2 className="font-display text-xl font-bold text-iraa-text mt-0.5">
                  {item.title}
                </h2>
                {item.caption && (
                  <p className="text-xs text-iraa-muted mt-1 line-clamp-2">{item.caption}</p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="max-w-3xl w-full bg-iraa-surface rounded-3xl overflow-hidden border border-iraa-border shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-black">
              <img
                src={lightbox.image_url}
                alt={lightbox.title}
                className="w-full max-h-[70vh] object-contain mx-auto"
              />
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/60 text-white hover:bg-black"
                aria-label="Close lightbox"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5">
              <span className="text-xs uppercase tracking-wider font-semibold text-iraa-primary">
                {lightbox.category}
              </span>
              <h3 className="font-display text-2xl font-bold text-iraa-text mt-0.5">
                {lightbox.title}
              </h3>
              {lightbox.caption && (
                <p className="text-sm text-iraa-muted mt-1">{lightbox.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
