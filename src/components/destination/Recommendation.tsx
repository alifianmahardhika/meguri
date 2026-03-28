import type { Recommendation as RecommendationType } from '../../types';

interface RecommendationProps {
  recommendation: RecommendationType;
}

const configs = {
  great: {
    bg: 'bg-green-50',
    border: 'border-green-200',
    iconBg: 'bg-green-100',
    textColor: 'text-green-800',
    subColor: 'text-green-700',
    barColor: 'bg-green-500',
    icon: '✓',
    badge: 'bg-green-100 text-green-800',
  },
  good: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    iconBg: 'bg-blue-100',
    textColor: 'text-blue-800',
    subColor: 'text-blue-700',
    barColor: 'bg-blue-500',
    icon: '↑',
    badge: 'bg-blue-100 text-blue-800',
  },
  fair: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    iconBg: 'bg-yellow-100',
    textColor: 'text-yellow-800',
    subColor: 'text-yellow-700',
    barColor: 'bg-yellow-400',
    icon: '~',
    badge: 'bg-yellow-100 text-yellow-800',
  },
  poor: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    iconBg: 'bg-red-100',
    textColor: 'text-red-800',
    subColor: 'text-red-700',
    barColor: 'bg-red-500',
    icon: '!',
    badge: 'bg-red-100 text-red-800',
  },
};

const LEVELS = [
  { key: 'poor',  label: 'Poor',      min: 0,   max: 3.9 },
  { key: 'fair',  label: 'Fair',      min: 4,   max: 5.9 },
  { key: 'good',  label: 'Good',      min: 6,   max: 7.9 },
  { key: 'great', label: 'Excellent', min: 8,   max: 10  },
];

const segmentColor: Record<string, string> = {
  poor:  'bg-red-400',
  fair:  'bg-yellow-400',
  good:  'bg-blue-400',
  great: 'bg-green-500',
};

export function Recommendation({ recommendation }: RecommendationProps) {
  const c = configs[recommendation.level];
  const pct = (recommendation.score / 10) * 100;

  return (
    <div className={`rounded-2xl border ${c.bg} ${c.border} p-5`}>
      <div className="flex gap-4 items-start mb-4">
        <div className={`w-10 h-10 rounded-full ${c.iconBg} flex items-center justify-center flex-shrink-0`}>
          <span className={`font-bold text-lg ${c.textColor}`}>{c.icon}</span>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full ${c.badge}`}>
              {recommendation.level}
            </span>
            <span className={`font-semibold ${c.textColor}`}>{recommendation.label}</span>
            <span className={`text-xs ml-auto ${c.subColor}`}>{recommendation.score}/10</span>
          </div>
          <p className={`text-sm ${c.subColor} leading-relaxed`}>{recommendation.description}</p>
        </div>
      </div>

      {/* Score bar */}
      <div>
        {/* Segmented track */}
        <div className="relative h-3 rounded-full overflow-hidden flex gap-0.5 bg-transparent mb-1.5">
          {LEVELS.map((seg) => (
            <div
              key={seg.key}
              className={`flex-1 rounded-full ${segmentColor[seg.key]} opacity-20`}
            />
          ))}
          {/* Filled portion overlay */}
          <div
            className={`absolute inset-y-0 left-0 rounded-full ${c.barColor} transition-all duration-500`}
            style={{ width: `${pct}%` }}
          />
        </div>
        {/* Level labels */}
        <div className="flex">
          {LEVELS.map((seg) => (
            <div key={seg.key} className="flex-1 text-center">
              <span
                className={`text-[10px] font-medium ${
                  seg.key === recommendation.level ? c.subColor : 'text-[#4a4a6a]/40'
                }`}
              >
                {seg.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
