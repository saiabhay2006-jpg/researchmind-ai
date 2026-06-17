export default function ConfidenceBadge({ score, tool }) {
  if (tool === 'search_web') {
    return (
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 hover:bg-blue-500/15 text-blue-400 border-blue-500/20 border shadow-sm select-none transition-all duration-300">
        <span className="text-[10px]">🌐</span>
        <span>Web Source</span>
      </div>
    );
  }

  const getBadgeData = () => {
    if (score >= 75) {
      return {
        bg: 'bg-emerald-500/10 hover:bg-emerald-500/15',
        text: 'text-emerald-400',
        border: 'border-emerald-500/20',
        icon: '🟢',
        label: 'High',
      };
    }
    if (score >= 50) {
      return {
        bg: 'bg-amber-500/10 hover:bg-amber-500/15',
        text: 'text-amber-400',
        border: 'border-amber-500/20',
        icon: '🟡',
        label: 'Medium',
      };
    }
    return {
      bg: 'bg-red-500/10 hover:bg-red-500/15',
      text: 'text-red-400',
      border: 'border-red-500/20',
      icon: '🔴',
      label: 'Low',
    };
  };

  const badge = getBadgeData();
  const displayScore = Number(score).toFixed(1);

  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${badge.bg} ${badge.text} ${badge.border} border shadow-sm select-none transition-all duration-300`}>
      <span className="text-[10px]">{badge.icon}</span>
      <span>{badge.label} Confidence</span>
      <span className="opacity-60 font-medium ml-0.5">({displayScore}%)</span>
    </div>
  );
}
