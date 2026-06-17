import { useState } from 'react';
import { documentsAPI } from '../api/client';

export default function DocumentList({ documents, onRefresh, loading }) {
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (docId) => {
    if (!window.confirm('Delete this document? This cannot be undone.')) return;
    
    setDeletingId(docId);
    try {
      await documentsAPI.delete(docId);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error('Delete failed:', err);
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-xl p-3.5">
            <div className="h-3 skeleton rounded w-3/4 mb-2.5"></div>
            <div className="h-2 skeleton rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!documents || documents.length === 0) {
    return (
      <div className="text-center py-10">
        <div className="text-3xl mb-2.5 opacity-30">📭</div>
        <p className="text-xs text-surface-500 font-medium">No documents yet</p>
        <p className="text-xs text-surface-600 mt-1">Upload a PDF to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {documents.map((doc) => (
        <div
          key={doc.id}
          className={`group glass-light rounded-xl p-3.5 border border-surface-800/40 hover:border-surface-700/60 hover:bg-surface-800/30 hover:-translate-y-0.5 transition-all duration-300 shadow-sm hover:shadow-black/20 ${
            deletingId === doc.id ? 'opacity-50' : ''
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-surface-900/60 border border-surface-800/50 shrink-0 text-sm group-hover:scale-105 transition-transform duration-300">
                <span>📄</span>
                {/* Active Indicator Dot */}
                <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-surface-200 group-hover:text-accent-300 transition-colors duration-200 truncate">
                  {doc.filename}
                </p>
                <p className="text-[10px] text-surface-500 mt-0.5 font-medium">
                  {doc.chunks} chunks • {doc.pages || '?'} pages • {formatDate(doc.uploaded_at)}
                </p>
              </div>
            </div>
            <button
              onClick={() => handleDelete(doc.id)}
              disabled={deletingId === doc.id}
              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-surface-500 hover:text-red-400 hover:bg-red-500/10 transition-all-200 shrink-0"
              title="Delete document"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
