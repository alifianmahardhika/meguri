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
    icon: '✓',
    badge: 'bg-green-100 text-green-800',
  },
  good: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    iconBg: 'bg-blue-100',
    textColor: 'text-blue-800',
    subColor: 'text-blue-700',
    icon: '↑',
    badge: 'bg-blue-100 text-blue-800',
  },
  fair: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    iconBg: 'bg-yellow-100',
    textColor: 'text-yellow-800',
    subColor: 'text-yellow-700',
    icon: '~',
    badge: 'bg-yellow-100 text-yellow-800',
  },
  poor: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    iconBg: 'bg-red-100',
    textColor: 'text-red-800',
    subColor: 'text-red-700',
    icon: '!',
    badge: 'bg-red-100 text-red-800',
  },
};

export function Recommendation({ recommendation }: RecommendationProps) {
  const c = configs[recommendation.level];

  return (
    <div className={`rounded-2xl border ${c.bg} ${c.border} p-5 flex gap-4 items-start`}>
      <div className={`w-10 h-10 rounded-full ${c.iconBg} flex items-center justify-center flex-shrink-0`}>
        <span className={`font-bold text-lg ${c.textColor}`}>{c.icon}</span>
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className={`text-xs font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full ${c.badge}`}>
            {recommendation.level}
          </span>
          <span className={`font-semibold ${c.textColor}`}>{recommendation.label}</span>
          <span className={`text-xs ml-auto ${c.subColor}`}>Score: {recommendation.score}/10</span>
        </div>
        <p className={`text-sm ${c.subColor} leading-relaxed`}>{recommendation.description}</p>
      </div>
    </div>
  );
}
