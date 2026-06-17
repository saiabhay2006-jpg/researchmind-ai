export default function VoiceInput({ isListening, isSupported, start, stop, disabled }) {
  if (!isSupported) return null;

  return (
    <button
      type="button"
      onClick={isListening ? stop : start}
      disabled={disabled}
      className={`relative p-2.5 rounded-full transition-all duration-300 group select-none
        ${isListening
          ? 'bg-red-500/15 text-red-400 hover:bg-red-500/25 border border-red-500/20'
          : 'bg-surface-800/40 text-surface-400 hover:bg-surface-700/40 hover:text-accent-400 border border-surface-700/20'
        }
        ${disabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'}
      `}
      title={isListening ? 'Stop listening' : 'Voice input'}
    >
      {isListening && (
        <span className="absolute inset-0 rounded-full animate-ping bg-red-500/15" />
      )}
      <svg
        className="w-4 h-4 relative z-10"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2.5}
      >
        {isListening ? (
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1-0 01-1-1v-4z" />
        ) : (
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        )}
      </svg>
    </button>
  );
}
