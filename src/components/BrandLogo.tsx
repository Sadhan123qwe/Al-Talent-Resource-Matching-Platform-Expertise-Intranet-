import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function BrandLogo({ className = '', size = 'md' }: BrandLogoProps) {
  const isSm = size === 'sm';
  const isLg = size === 'lg';
  
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Brand Icon Mark representing United We Solve concept */}
      <div 
        id="united-techno-icon-mark"
        className={`relative flex items-center justify-center shrink-0 rounded-xl bg-gradient-to-br from-brand-royal to-brand-blue shadow-lg text-white
          ${isSm ? 'w-8 h-8 rounded-lg' : isLg ? 'w-14 h-14 rounded-2xl' : 'w-11 h-11'}`}
      >
        <svg 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          className={isSm ? 'w-4.5 h-4.5' : isLg ? 'w-8 h-8' : 'w-6 h-6'}
        >
          {/* Inner networking circle of talent & manager matching */}
          <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.2)" />
          <path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="2.5" />
          <path d="M12 22a10 10 0 0 1-10-10" stroke="white" strokeWidth="2.5" />
          <circle cx="12" cy="12" r="3" fill="white" />
        </svg>
        {/* Subtle glowing halo */}
        <span className="absolute inset-0 rounded-xl bg-brand-sky opacity-20 blur-sm animate-pulse"></span>
      </div>

      {/* Styled text block matching United Techno branding */}
      <div className="flex flex-col select-none">
        <div className="flex items-baseline gap-1">
          <span 
            className={`font-display font-black tracking-tight text-slate-900 
              ${isSm ? 'text-base' : isLg ? 'text-2xl' : 'text-lg'}`}
          >
            UNITED
          </span>
          <span 
            className={`font-display font-light tracking-wide text-brand-blue 
              ${isSm ? 'text-base' : isLg ? 'text-2xl' : 'text-lg'}`}
          >
            TECHNO
          </span>
        </div>
        <span 
          className="font-sans italic font-semibold text-brand-royal tracking-widest text-left uppercase leading-none"
          style={{ fontSize: isSm ? '8px' : isLg ? '10px' : '9px', marginTop: '-1px' }}
        >
          united we solve
        </span>
      </div>
    </div>
  );
}
