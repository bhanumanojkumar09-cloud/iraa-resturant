import React from 'react';

export function IraaLogo({ logoUrl, size = 'md', light = false }) {
  const dim = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const titleSize = size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      {logoUrl ? (
        <img
          src={logoUrl}
          alt="IRAA Restaurant Logo"
          className={`${dim} rounded-xl object-cover border border-iraa-border bg-white`}
        />
      ) : (
        <div
          className={`${dim} rounded-t-full rounded-b-lg flex items-center justify-center border ${
            light
              ? 'bg-white/10 border-white/25 text-white'
              : 'bg-iraa-primary border-iraa-primary text-white'
          }`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 40 44" className="w-6 h-6" fill="none">
            <path
              d="M7 38V17C7 9.82 12.82 4 20 4C27.18 4 33 9.82 33 17V38"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M13 38V18C13 14.13 16.13 11 20 11C23.87 11 27 14.13 27 18V38"
              stroke="#E7A67E"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="20" cy="21" r="2.5" fill="#E7A67E" />
          </svg>
        </div>
      )}
      <div className="leading-tight">
        <span
          className={`font-display font-bold tracking-[0.14em] uppercase block ${titleSize} ${
            light ? 'text-white' : 'text-iraa-text'
          }`}
        >
          IRAA
        </span>
        <span
          className={`text-[10px] tracking-[0.22em] uppercase block font-medium ${
            light ? 'text-white/75' : 'text-iraa-muted'
          }`}
        >
          Himayatnagar
        </span>
      </div>
    </div>
  );
}
