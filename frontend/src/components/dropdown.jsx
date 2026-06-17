import React, { createContext, useContext, useState, useRef, useEffect } from 'react';

const DropdownContext = createContext(null);

export function Dropdown({ children }) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <DropdownContext.Provider value={{ open, setOpen }}>
      <div ref={dropdownRef} className="relative inline-block w-full">
        {children}
      </div>
    </DropdownContext.Provider>
  );
}

export function DropdownButton({ children, as: Component = 'button', onClick, className = '', ...props }) {
  const { open, setOpen } = useContext(DropdownContext);
  
  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen(!open);
    if (onClick) onClick(e);
  };

  return (
    <Component
      onClick={handleClick}
      className={`w-full flex items-center justify-between text-left cursor-pointer ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}

export function DropdownMenu({ children, className = '', anchor = 'bottom start', ...props }) {
  const { open } = useContext(DropdownContext);
  if (!open) return null;

  const anchorClasses = {
    'bottom start': 'left-0 mt-2 top-full origin-top-left',
    'bottom end': 'right-0 mt-2 top-full origin-top-right',
    'top start': 'left-0 mb-2 bottom-full origin-bottom-left',
    'top end': 'right-0 mb-2 bottom-full origin-bottom-right',
  };

  return (
    <div
      className={`absolute z-50 rounded-xl bg-zinc-900 border border-zinc-800/80 p-1.5 shadow-2xl backdrop-blur-xl animate-fade-in ${
        anchorClasses[anchor] || 'left-0 mt-2 top-full'
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function DropdownItem({ children, href, onClick, className = '', ...props }) {
  const { setOpen } = useContext(DropdownContext);

  const handleClick = (e) => {
    setOpen(false);
    if (onClick) onClick(e);
  };

  const baseClasses = "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all duration-200 cursor-pointer";

  if (href) {
    return (
      <a href={href} onClick={handleClick} className={`${baseClasses} ${className}`} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type="button" onClick={handleClick} className={`${baseClasses} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function DropdownLabel({ children, className = '', ...props }) {
  return (
    <span className={`truncate ${className}`} {...props}>
      {children}
    </span>
  );
}

export function DropdownDivider() {
  return <div className="my-1 border-t border-zinc-850" />;
}
