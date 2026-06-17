import React from 'react';

export function Avatar({ src, initials, className = '', square = false, alt = '', ...props }) {
  const roundedClass = square ? 'rounded-lg' : 'rounded-full';
  const hasSize = className.includes('size-') || className.includes('w-') || className.includes('h-');
  const sizeClass = hasSize ? '' : 'size-8';
  
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        className={`inline-block object-cover ${roundedClass} border border-zinc-200/10 ${sizeClass} ${className}`}
        {...props}
      />
    );
  }
  
  return (
    <div
      className={`inline-flex items-center justify-center ${roundedClass} bg-violet-600/80 text-white font-bold text-xs border border-violet-500/20 uppercase select-none ${sizeClass} ${className}`}
      {...props}
    >
      {initials || 'U'}
    </div>
  );
}
