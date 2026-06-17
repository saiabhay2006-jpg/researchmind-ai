import React, { forwardRef } from 'react';

export const Textarea = forwardRef(({ className = '', ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={`w-full bg-surface-900/50 border border-surface-800/80 rounded-xl px-3.5 py-2.5 text-sm text-surface-150 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-accent-500/25 focus:border-accent-500/40 glow-focus transition-all duration-300 resize-none ${className}`}
      {...props}
    />
  );
});

Textarea.displayName = 'Textarea';
