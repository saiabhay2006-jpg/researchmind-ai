import { useState } from 'react';

export default function SourceCitation({ sources }) {
  const [expandedIndex, setExpandedIndex] = useState(null);

  if (!sources || sources.length === 0) return null;

  // Deduplicate sources
  const uniqueSources = sources.reduce((acc, src) => {
    const key = `${src.source}-${src.page}`;
    if (!acc.find((s) => `${s.source}-${s.page}` === key)) {
      acc.push(src);
    }
    return acc;
  }, []);

  return (
    <div className="mt-3.5 space-y-2.5">
      <div className="flex flex-wrap gap-2">
        {uniqueSources.map((src, index) => (
          <button
            key={index}
            onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border transition-all duration-300 select-none cursor-pointer
              ${expandedIndex === index
                ? 'bg-accent-500/15 text-accent-300 border-accent-500/35 shadow-sm shadow-accent-500/5 scale-105'
                : 'bg-surface-850/60 text-surface-400 border-surface-800/80 hover:bg-surface-800/40 hover:text-surface-200 hover:border-surface-700/65'
              }`}
          >
            <span className="text-[10px]">📌</span>
            <span>{src.source}</span>
            <span className="text-surface-600 font-bold">•</span>
            <span className="opacity-80">Page {src.page}</span>
          </button>
        ))}
      </div>

      {expandedIndex !== null && (
        <div className="glass rounded-xl p-3.5 border border-surface-800/60 text-xs text-surface-400 leading-relaxed animate-fade-in">
          <p className="font-semibold text-surface-300 mb-1">Source Details</p>
          <p className="font-mono bg-surface-950/30 p-2 rounded border border-surface-900 mt-1.5 break-all">
            File: {uniqueSources[expandedIndex].source} (Page {uniqueSources[expandedIndex].page})
          </p>
        </div>
      )}
    </div>
  );
}
