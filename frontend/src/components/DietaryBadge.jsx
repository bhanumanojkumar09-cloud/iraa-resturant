import React from 'react';

export function DietaryBadge({ type = 'non_veg', showLabel = false }) {
  const isVeg = type === 'veg';
  const color = isVeg ? '#2E7D32' : '#C62828';
  const label = isVeg ? 'Veg' : type === 'egg' ? 'Egg' : 'Non-Veg';

  return (
    <span className="inline-flex items-center gap-1.5" title={label}>
      <span
        className="inline-flex items-center justify-center w-4 h-4 rounded-[3px] border-[1.5px] bg-white shrink-0"
        style={{ borderColor: color }}
        aria-label={label}
      >
        <span
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: color }}
        />
      </span>
      {showLabel && (
        <span className="text-xs font-medium text-iraa-muted">{label}</span>
      )}
    </span>
  );
}
