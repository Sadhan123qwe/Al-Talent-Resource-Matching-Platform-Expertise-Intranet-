import React from 'react';
import { motion } from 'motion/react';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function BrandLogo({ className = '', size = 'md' }: BrandLogoProps) {
  const isSm = size === 'sm';
  const isLg = size === 'lg';

  const logoSize = isSm ? 28 : isLg ? 52 : 38;
  const textSize = isSm ? 'text-sm' : isLg ? 'text-2xl' : 'text-lg';
  const subSize = isSm ? 'text-[7px]' : 'text-[9px]';

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* Neural Icon SVG */}
      <div className="relative shrink-0" style={{ width: logoSize, height: logoSize }}>
        <svg
          width={logoSize}
          height={logoSize}
          viewBox="0 0 52 52"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Outer glow ring */}
          <circle cx="26" cy="26" r="25" stroke="url(#ringGrad)" strokeWidth="1" opacity="0.6" />
          {/* Neural nodes */}
          <circle cx="26" cy="10" r="3.5" fill="#10b981" opacity="0.9" />
          <circle cx="40" cy="20" r="3" fill="#7c3aed" opacity="0.9" />
          <circle cx="40" cy="35" r="3" fill="#7c3aed" opacity="0.9" />
          <circle cx="26" cy="42" r="3.5" fill="#10b981" opacity="0.9" />
          <circle cx="12" cy="35" r="3" fill="#a78bfa" opacity="0.9" />
          <circle cx="12" cy="20" r="3" fill="#a78bfa" opacity="0.9" />
          {/* Center hub */}
          <circle cx="26" cy="26" r="6" fill="url(#centerGrad)" />
          <circle cx="26" cy="26" r="3" fill="#06ffa5" opacity="0.9" />
          {/* Connections */}
          <line x1="26" y1="10" x2="26" y2="20" stroke="#10b981" strokeWidth="1.2" opacity="0.6" />
          <line x1="26" y1="10" x2="40" y2="20" stroke="#7c3aed" strokeWidth="1" opacity="0.5" />
          <line x1="40" y1="20" x2="40" y2="35" stroke="#7c3aed" strokeWidth="1.2" opacity="0.6" />
          <line x1="40" y1="35" x2="26" y2="42" stroke="#10b981" strokeWidth="1" opacity="0.5" />
          <line x1="26" y1="42" x2="12" y2="35" stroke="#a78bfa" strokeWidth="1.2" opacity="0.6" />
          <line x1="12" y1="35" x2="12" y2="20" stroke="#a78bfa" strokeWidth="1.2" opacity="0.6" />
          <line x1="12" y1="20" x2="26" y2="10" stroke="#7c3aed" strokeWidth="1" opacity="0.5" />
          {/* Spokes to center */}
          <line x1="26" y1="10" x2="26" y2="20" stroke="#06ffa5" strokeWidth="0.8" opacity="0.4" />
          <line x1="26" y1="20" x2="26" y2="26" stroke="#06ffa5" strokeWidth="0.8" opacity="0.4" />
          <line x1="40" y1="20" x2="26" y2="26" stroke="#06ffa5" strokeWidth="0.8" opacity="0.4" />
          <line x1="40" y1="35" x2="26" y2="26" stroke="#06ffa5" strokeWidth="0.8" opacity="0.4" />
          <line x1="26" y1="42" x2="26" y2="26" stroke="#06ffa5" strokeWidth="0.8" opacity="0.4" />
          <line x1="12" y1="35" x2="26" y2="26" stroke="#06ffa5" strokeWidth="0.8" opacity="0.4" />
          <line x1="12" y1="20" x2="26" y2="26" stroke="#06ffa5" strokeWidth="0.8" opacity="0.4" />
          <defs>
            <radialGradient id="centerGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.2" />
            </radialGradient>
            <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7c3aed" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
        </svg>
        {/* Animated pulse ring */}
        <motion.div
          className="absolute inset-0 rounded-full border border-emerald-400/30"
          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {/* Brand Text */}
      {!isSm && (
        <div className="flex flex-col leading-none">
          <span className={`${textSize} font-display font-black tracking-tight`}
            style={{
              background: 'linear-gradient(135deg, #a78bfa 0%, #10b981 60%, #06ffa5 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
            NeuralHire
          </span>
          <span className={`${subSize} font-mono font-bold uppercase tracking-widest mt-0.5`}
            style={{ color: '#4ade80', opacity: 0.7 }}>
            AI Recruitment Engine
          </span>
        </div>
      )}
    </div>
  );
}
