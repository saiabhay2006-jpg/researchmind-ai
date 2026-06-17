import { useState } from 'react';

export default function AgentTrace({ trace, toolUsed }) {
  const [expanded, setExpanded] = useState(false);

  // Map the backend tool names to the user's config
  const toolConfig = {
    'search_documents': { icon: '📄', color: '#4f46e5', label: 'Document Search' },
    'search_web': { icon: '🌐', color: '#0ea5e9', label: 'Web Search' },
    'DirectAnswer': { icon: '🧠', color: '#22c55e', label: 'Direct Answer' },
    'summarize_text': { icon: '📝', color: '#f59e0b', label: 'Summarizer' },
    'DocumentSearch': { icon: '📄', color: '#4f46e5', label: 'Document Search' },
    'WebSearch': { icon: '🌐', color: '#0ea5e9', label: 'Web Search' },
    'Summarizer': { icon: '📝', color: '#f59e0b', label: 'Summarizer' },
  };

  const tool = toolConfig[toolUsed] || { icon: '⚙️', color: '#9aa0a6', label: toolUsed || 'Unknown' };
  
  // Extract steps from trace
  const steps = trace?.map(t => typeof t.input === 'string' ? t.input : JSON.stringify(t.input)) || [];

  return (
    <div style={{ marginTop: '10px' }}>
      {/* Collapsed bar */}
      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: 'transparent', border: 'none',
          cursor: 'pointer', padding: '0',
        }}
      >
        {/* Tool badge */}
        <span style={{
          display: 'flex', alignItems: 'center', gap: '5px',
          padding: '3px 10px', borderRadius: '999px',
          border: `1px solid ${tool.color}`,
          fontSize: '11px', color: tool.color,
        }}>
          {tool.icon} {tool.label}
        </span>
        <span style={{ fontSize: '11px', color: '#9aa0a6' }}>
          {steps.length || 1} step{steps.length !== 1 ? 's' : ''}
        </span>
        <span style={{ fontSize: '10px', color: '#9aa0a6' }}>
          {expanded ? '▲' : '▼'}
        </span>
      </button>

      {/* Expanded steps */}
      {expanded && (
        <div style={{
          marginTop: '8px', padding: '12px 16px',
          borderRadius: '8px', border: '1px solid #2a2a2a',
          background: '#161616', fontSize: '12px',
          color: '#9aa0a6', lineHeight: '1.6',
        }}>
          {steps.length > 0 ? steps.map((step, i) => (
            <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
              <span style={{ color: tool.color, flexShrink: 0 }}>→</span>
              <span>{step}</span>
            </div>
          )) : <span>Agent used {tool.label} to find this answer</span>}
        </div>
      )}
    </div>
  );
}
