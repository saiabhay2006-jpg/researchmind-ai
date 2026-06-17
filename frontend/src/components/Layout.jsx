import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children, sidebar }) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="h-screen flex flex-col bg-surface-950">
      {/* Top Navigation */}
      <header className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-surface-800/60 glass z-20">
        <div className="flex items-center gap-3">
          {/* Mobile sidebar toggle */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded-xl text-surface-400 hover:text-surface-200 hover:bg-surface-700/50 transition-all-200"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-surface-800/80 border border-surface-700/40">
              <span className="text-lg">🧠</span>
            </div>
            <h1 className="text-base font-bold gradient-text hidden sm:block tracking-tight">ResearchMind AI</h1>
            <h1 className="text-base font-bold gradient-text sm:hidden tracking-tight">RM AI</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Header is clean, sidebar will house user info/logout */}
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar overlay (mobile) */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-40 w-72 lg:w-[280px] xl:w-80
            border-r border-surface-800/40 sidebar-gradient
            backdrop-blur-xl
            transform transition-transform duration-300 ease-out
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            flex flex-col overflow-hidden`}
        >
          {/* Mobile close button */}
          <div className="flex items-center justify-between p-4 lg:hidden border-b border-surface-800/60 shrink-0">
            <span className="text-sm font-semibold text-surface-300">ResearchMind AI</span>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 rounded-lg text-surface-400 hover:text-surface-200 hover:bg-surface-700/50"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div className="flex-1 flex flex-col overflow-hidden">
            {sidebar}
          </div>
        </aside>


        {/* Main content area */}
        <main className="flex-1 flex flex-col overflow-hidden bg-surface-950/80">
          {children}
        </main>
      </div>
    </div>
  );
}
