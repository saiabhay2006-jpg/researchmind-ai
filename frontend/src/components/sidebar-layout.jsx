import React, { useState } from 'react';

export function SidebarLayout({ navbar, sidebar, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="h-screen flex flex-col bg-zinc-975">
      {/* Mobile Top Navbar */}
      <div className="lg:hidden shrink-0 flex items-center border-b border-zinc-900 bg-zinc-950 px-4 py-2.5 justify-between">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 transition-colors cursor-pointer"
          aria-label="Open sidebar"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="flex-1">
          {navbar}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar container (Slide-out on mobile, static on desktop) */}
        <div
          className={`fixed lg:static inset-y-0 left-0 z-50 w-72 lg:w-[280px] xl:w-[280px] bg-zinc-950 border-r border-zinc-900
            transform transition-transform duration-300 ease-out flex flex-col
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}
        >
          {/* Mobile close header */}
          <div className="lg:hidden flex items-center justify-between p-4 border-b border-zinc-900 shrink-0">
            <span className="text-sm font-semibold text-zinc-350">ResearchMind AI</span>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-250 hover:bg-zinc-900 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex-1 flex flex-col overflow-hidden" onClick={() => setSidebarOpen(false)}>
            {sidebar}
          </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col overflow-hidden bg-zinc-975">
          {children}
        </main>
      </div>
    </div>
  );
}
