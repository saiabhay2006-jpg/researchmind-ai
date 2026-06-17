import React from 'react';

export function Sidebar({ children, className = '', ...props }) {
  return (
    <aside className={`flex flex-col h-full bg-zinc-950 text-zinc-200 overflow-hidden leading-[1.5] ${className}`} {...props}>
      {children}
    </aside>
  );
}

export function SidebarHeader({ children, className = '', ...props }) {
  return (
    <div className={`p-4 flex flex-col gap-2.5 border-b border-zinc-900 shrink-0 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function SidebarBody({ children, className = '', ...props }) {
  return (
    <div className={`flex-1 overflow-y-auto p-4 space-y-5 pr-1.5 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent ${className}`} {...props}>
      {children}
    </div>
  );
}

export function SidebarFooter({ children, className = '', ...props }) {
  return (
    <div className={`p-4 border-t border-zinc-900 mt-auto bg-zinc-950 shrink-0 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function SidebarHeading({ children, className = '', ...props }) {
  return (
    <h4 className={`text-[12px] font-medium text-zinc-500 uppercase tracking-[0.5px] px-3 mt-6 mb-3 select-none ${className}`} {...props}>
      {children}
    </h4>
  );
}

export function SidebarItem({ children, href, onClick, active = false, className = '', ...props }) {
  const baseClasses = `flex items-center gap-3.5 px-4 py-3 rounded-xl cursor-pointer transition-all duration-250 text-[15px] font-normal border min-h-[44px]
    ${active
      ? 'bg-zinc-850 text-zinc-100 border-zinc-800/10 border-l-zinc-300 border-l-[3px] shadow-md shadow-black/5'
      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border-transparent hover:border-zinc-900/40'
    } ${className}`;

  if (href) {
    return (
      <a href={href} onClick={onClick} className={baseClasses} {...props}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={baseClasses} {...props}>
      {children}
    </button>
  );
}

export function SidebarLabel({ children, className = '', ...props }) {
  return (
    <span className={`truncate flex-1 text-left ${className}`} {...props}>
      {children}
    </span>
  );
}

export function SidebarSection({ children, className = '', ...props }) {
  return (
    <div className={`flex flex-col gap-1 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function SidebarSpacer() {
  return <div className="my-2.5 border-t border-zinc-900/40" />;
}
