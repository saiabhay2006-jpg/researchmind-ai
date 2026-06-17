import { useRef, useEffect, useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useAuth } from '../context/AuthContext';
import { documentsAPI } from '../api/client';
import ConfidenceBadge from './ConfidenceBadge';
import AgentTrace from './AgentTrace';
import SourceCitation from './SourceCitation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

// Custom code block component
const CodeBlock = ({ language, children }) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(children)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div style={{ position: 'relative', marginBottom: '16px' }}>
      {/* Top bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: '#1a1a2e',
        padding: '6px 14px',
        borderRadius: '8px 8px 0 0',
        borderBottom: '1px solid #3a3a3a',
      }}>
        <span style={{ fontSize: '12px', color: '#9aa0a6' }}>{language}</span>
        <button
          onClick={handleCopy}
          style={{
            background: 'none',
            border: '1px solid #3a3a3a',
            borderRadius: '6px',
            padding: '3px 10px',
            color: copied ? '#22c55e' : '#9aa0a6',
            fontSize: '12px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          {copied ? '✅ Copied!' : '📋 Copy'}
        </button>
      </div>

      {/* Code block */}
      <SyntaxHighlighter
        style={oneDark}
        language={language}
        PreTag="div"
        customStyle={{
          margin: 0,
          borderRadius: '0 0 8px 8px',
          fontSize: '13px',
        }}
      >
        {children}
      </SyntaxHighlighter>
    </div>
  )
}

export default function ChatWindow({ messages, isLoading, onUploadComplete }) {
  const bottomRef = useRef(null);
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);

  const username = user?.email ? user.email.split('@')[0] : 'Researcher';

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploading(true);
    setProgress(0);
    setError(null);

    try {
      const response = await documentsAPI.upload(file, (percent) => {
        setProgress(percent);
      });
      if (onUploadComplete) {
        onUploadComplete(response.data);
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed');
    } finally {
      setUploading(false);
    }
  }, [onUploadComplete]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024,
    disabled: uploading,
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-md w-full animate-fade-in space-y-6">
          {/* Hero icon */}
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-surface-800/60 border border-surface-700/40 shadow-lg shadow-black/10 select-none">
            <span className="text-4xl">🧠</span>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold gradient-text tracking-tight select-none">
              Welcome to ResearchMind AI
            </h2>
            <p className="text-base font-semibold text-surface-200">
              Hi {username}! 👋
            </p>
            <p className="text-surface-400 text-sm font-light select-none">
              Upload a PDF from the sidebar to get started
            </p>
          </div>

          {/* Central Drag & Drop Zone */}
          <div className="space-y-3">
            <div
              {...getRootProps()}
              className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 min-h-[160px] flex flex-col items-center justify-center
                ${isDragActive && !isDragReject
                  ? 'border-accent-400/60 bg-accent-500/8 scale-[1.02]'
                  : isDragReject
                  ? 'border-red-400/60 bg-red-500/8'
                  : uploading
                  ? 'border-surface-650/40 bg-surface-850/30 cursor-wait'
                  : 'border-surface-800/60 bg-surface-900/10 hover:border-surface-700/60 hover:bg-surface-900/20'
                }`}
            >
              <input {...getInputProps()} />

              {uploading ? (
                <div className="w-full space-y-3 px-4">
                  <div className="text-3xl animate-bounce">📄</div>
                  <p className="text-xs text-surface-300 font-semibold select-none">Uploading & processing…</p>
                  <div className="w-full bg-surface-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-accent-500 to-violet-500 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-surface-500 font-semibold select-none">{progress}%</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-3xl transition-transform duration-300">
                    {isDragActive ? '📥' : '📁'}
                  </div>
                  <p className="text-sm text-surface-350 font-semibold select-none">
                    {isDragActive ? 'Drop your PDF here' : 'Drop your PDF here'}
                  </p>
                  <p className="text-[10px] text-surface-500 font-semibold select-none">or click to browse</p>
                </div>
              )}
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/8 border border-red-500/15 animate-fade-in">
                <span className="text-sm">❌</span>
                <p className="text-xs text-red-400 font-medium">{error}</p>
                <button
                  onClick={() => setError(null)}
                  className="ml-auto text-red-400 hover:text-red-300 text-xs font-semibold"
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      flex: 1,
      height: 0,
      overflowY: 'auto',
      paddingBottom: '140px',
      paddingTop: '24px',
    }} className="px-4 sm:px-6 space-y-6">
      {messages.map((msg, index) => {
        if (msg.role === 'user') {
          return (
            <div
              key={index}
              className="animate-slide-up"
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginBottom: '16px',
                paddingRight: '32px',
                animationDelay: `${index * 0.05}s`,
              }}
            >
              <div style={{
                maxWidth: '70%',
                background: '#2a2a2a',
                borderRadius: '18px 18px 4px 18px',
                padding: '12px 16px',
                color: '#e8eaed',
                fontSize: '15px',
                lineHeight: '1.5',
              }}>
                <span style={{
                  display: 'block',
                  fontSize: '12px',
                  color: '#9aa0a6',
                  marginBottom: '4px',
                  fontWeight: '500',
                }}>You</span>
                {msg.content}
              </div>
            </div>
          );
        }

        return (
          <div
            key={index}
            className="flex gap-3.5 justify-start animate-slide-up"
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-violet-950/30 border border-violet-500/25 shrink-0 text-sm shadow-md shadow-violet-950/20 select-none">
              🧠
            </div>
            <div className="max-w-[85%] sm:max-w-[75%] glass rounded-2xl rounded-tl-none border border-surface-800/40 p-4 shadow-lg">
              {/* Message header */}
              <div className="flex items-center gap-2 mb-2.5">
                <span className="text-xs font-semibold text-violet-400">ResearchMind</span>
                {msg.tool_used && msg.tool_used !== 'None' && (
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-surface-850/80 text-surface-400 border border-surface-800/60 font-medium">
                    {msg.tool_used === 'search_documents' && '📄 Doc Search'}
                    {msg.tool_used === 'search_web' && '🌐 Web Search'}
                    {msg.tool_used === 'summarize_text' && '📝 Summarizer'}
                  </span>
                )}
              </div>

              {/* Message content */}
              <div className="text-sm text-surface-200 leading-relaxed markdown-content">
                <ReactMarkdown
                  components={{
                    code({node, inline, className, children, ...props}) {
                      const match = /language-(\w+)/.exec(className || '')
                      return !inline && match ? (
                        <CodeBlock language={match[1]}>
                          {String(children).replace(/\n$/, '')}
                        </CodeBlock>
                      ) : (
                        <code style={{
                          background: '#2a2a2a',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          fontSize: '13px',
                          color: '#e8eaed',
                        }} {...props}>
                          {children}
                        </code>
                      )
                    }
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              </div>

              {/* AI message extras */}
              <div className="mt-4 space-y-2">
                {((msg.confidence !== undefined && msg.confidence > 0) || msg.tool_used === 'search_web') && (
                  <ConfidenceBadge score={msg.confidence} tool={msg.tool_used} />
                )}
                <SourceCitation sources={msg.sources} />
                <AgentTrace trace={msg.thinking_trace} toolUsed={msg.tool_used || (msg.thinking_trace?.length ? msg.thinking_trace[0].tool : 'DirectAnswer')} />
              </div>
            </div>
          </div>
        );
      })}

      {isLoading && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🧠</div>
          <div style={{ display: 'flex', gap: '4px' }}>
            {[0,1,2].map(i => (
              <div key={i} style={{
                width: '8px', height: '8px', borderRadius: '50%',
                background: '#9aa0a6',
                animation: 'bounce 1.2s infinite',
                animationDelay: `${i * 0.2}s`,
              }} />
            ))}
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
