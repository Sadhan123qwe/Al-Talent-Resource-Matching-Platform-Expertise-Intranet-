import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function BrandLogo({ className = '', size = 'md' }: BrandLogoProps) {
  const isSm = size === 'sm';
  const isLg = size === 'lg';
  
  const heightClass = isSm ? 'h-7' : isLg ? 'h-14' : 'h-10';
  
  return (
    <div className={`flex items-center ${className}`}>
      <img 
        src="/logo.jpeg" 
        alt="Logo" 
        className={`${heightClass} w-auto object-contain rounded-md`}
      />
    </div>
  );
}
