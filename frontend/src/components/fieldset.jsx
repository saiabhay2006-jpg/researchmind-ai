import React from 'react';

export function Field({ children, className = '', ...props }) {
  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`} {...props}>
      {children}
    </div>
  );
}

export function Label({ children, className = '', ...props }) {
  return (
    <label className={`text-xs font-semibold text-surface-400 select-none px-1 ${className}`} {...props}>
      {children}
    </label>
  );
}
