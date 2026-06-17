import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { documentsAPI } from '../api/client';

export default function PDFUpload({ onUploadComplete }) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploading(true);
    setProgress(0);
    setError(null);
    setResult(null);

    try {
      const response = await documentsAPI.upload(file, (percent) => {
        setProgress(percent);
      });
      setResult(response.data);
      if (onUploadComplete) {
        onUploadComplete(response.data);
      }
      // Auto-clear success state after 5s
      setTimeout(() => setResult(null), 5000);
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
    maxSize: 50 * 1024 * 1024, // 50MB
    disabled: uploading,
  });

  return (
    <div className="space-y-3">
      <div
        {...getRootProps()}
        className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all-200
          ${isDragActive && !isDragReject
            ? 'border-accent-400/60 bg-accent-500/8 scale-[1.02]'
            : isDragReject
            ? 'border-red-400/60 bg-red-500/8'
            : uploading
            ? 'border-surface-600/50 bg-surface-800/30 cursor-wait'
            : 'border-surface-600/40 bg-surface-800/20 hover:border-surface-500/50 hover:bg-surface-800/40'
          }`}
      >
        <input {...getInputProps()} />
        
        {uploading ? (
          <div className="space-y-3">
            <div className="text-3xl animate-bounce">📄</div>
            <p className="text-sm text-surface-300 font-medium">Uploading & processing…</p>
            <div className="w-full bg-surface-700 rounded-full h-1.5 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-accent-500 to-violet-500 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-surface-500 font-medium">{progress}%</p>
          </div>
        ) : result ? (
          <div className="space-y-2 animate-fade-in">
            <div className="text-3xl">✅</div>
            <p className="text-sm text-emerald-400 font-semibold">Document ready — ask anything!</p>
            <p className="text-xs text-surface-400">
              {result.filename} • {result.chunks} chunks • {result.pages} pages
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-3xl">{isDragActive ? '📥' : '📁'}</div>
            <p className="text-sm text-surface-300 font-medium">
              {isDragActive ? 'Drop your PDF here' : 'Drag & drop PDF, or click to select'}
            </p>
            <p className="text-xs text-surface-500">Max 50MB • PDF only</p>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-red-500/8 border border-red-500/15 animate-fade-in">
          <span className="text-sm">❌</span>
          <p className="text-xs text-red-400 font-medium">{error}</p>
          <button
            onClick={() => setError(null)}
            className="ml-auto text-red-400 hover:text-red-300 text-xs font-medium"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
