import React from 'react';

export function Navbar({ children, className = '', ...props }) {
  return (
    <div className={`flex w-full items-center justify-between py-2 px-4 bg-zinc-950 border-b border-zinc-900 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function NavbarItem({ children, href, className = '', ...props }) {
  const classes = `p-2 text-zinc-400 hover:text-zinc-255 hover:bg-zinc-900 rounded-lg transition-colors cursor-pointer flex items-center justify-center ${className}`;
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }
  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}

export function NavbarSection({ children, className = '', ...props }) {
  return (
    <div className={`flex items-center gap-3 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function NavbarSpacer() {
  return <div className="flex-1" />;
}
