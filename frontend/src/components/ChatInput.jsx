import { useState, useRef, useEffect } from 'react';
import { documentsAPI } from '../api/client';

export default function ChatInput({ onSend, disabled, onUploadComplete, isCentered = false, value, onChange }) {
  const [localMessage, setLocalMessage] = useState('');
  const isControlled = value !== undefined && onChange !== undefined;
  const message = isControlled ? value : localMessage;
  const setMessage = isControlled ? onChange : setLocalMessage;

  const input = message;
  const setInput = setMessage;

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);

  // Auto-focus when parent updates value (e.g., clicking chips)
  useEffect(() => {
    if (isControlled && value) {
      inputRef.current?.focus();
    }
  }, [value, isControlled]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    const trimmed = message.trim();
    if (!trimmed || disabled || uploading) return;
    onSend(trimmed);
    setMessage('');
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset file input value so same file can be uploaded again
    e.target.value = '';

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
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={isCentered ? "chat-input-container" : "chat-input-container-fixed"}>
      {/* Upload Error Display */}
      {error && (
        <div className="max-w-[680px] mx-auto mb-2.5 flex items-center gap-2 p-3 rounded-xl bg-red-500/8 border border-red-500/15 animate-fade-in text-xs text-red-400">
          <span>❌</span>
          <p className="font-medium">{error}</p>
          <button
            type="button"
            onClick={() => setError(null)}
            className="ml-auto text-red-400 hover:text-red-300 font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="w-full">
        <div style={{
          display: 'flex',
          alignItems: 'center',
          width: '100%',
          maxWidth: '680px',
          background: '#1e1e1e',
          border: '1px solid #3a3a3a',
          borderRadius: '999px',
          padding: '12px 16px',
          gap: '10px',
          margin: '0 auto',
        }}>
          {/* Left + icon */}
          <button 
            type="button"
            onClick={triggerFileInput}
            disabled={disabled || uploading}
            style={{
              background: 'none',
              border: 'none',
              color: '#9aa0a6',
              fontSize: '20px',
              cursor: 'pointer',
              lineHeight: '1',
              padding: '0',
              display: 'flex',
              alignItems: 'center',
              flexShrink: 0,
            }}
          >+</button>

          {/* Input */}
          <input
            type="text"
            ref={inputRef}
            placeholder="Ask anything..."
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={disabled || uploading}
            style={{
              flex: 1,
              background: 'none',
              border: 'none',
              outline: 'none',
              color: '#e8eaed',
              fontSize: '15px',
              lineHeight: '1.5',
              padding: '0',
            }}
          />


          {/* Send button */}
          <button 
            type="submit"
            disabled={disabled || uploading}
            style={{
              background: '#4f7dff',
              border: 'none',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
              fontSize: '16px',
              color: '#ffffff',
            }}
          >▶</button>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="application/pdf"
          className="hidden"
        />
      </form>

      <p style={{
        textAlign: 'center',
        fontSize: '12px',
        color: '#9aa0a6',
        marginTop: '8px',
      }}>
        ResearchMind AI can make mistakes. Please double-check important info.
      </p>
    </div>
  );
}
