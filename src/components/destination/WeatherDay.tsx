import type { WeatherDay as WeatherDayType } from '../../types';
import { WeatherIcon } from '../ui/WeatherIcon';
import { getWmoInfo } from '../../lib/weather';

interface WeatherDayProps {
  day: WeatherDayType;
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr + 'T12:00:00');
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const diff = Math.round((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diff === 0) return { day: 'Today', date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) };
  if (diff === 1) return { day: 'Tomorrow', date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) };
  return {
    day: date.toLocaleDateString('en-US', { weekday: 'short' }),
    date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  };
}

export function WeatherDay({ day }: WeatherDayProps) {
  const { label } = getWmoInfo(day.weatherCode);
  const { day: dayLabel, date: dateLabel } = formatDate(day.date);

  return (
    <div className="flex-shrink-0 w-24 bg-white rounded-xl p-3 shadow-[0_1px_6px_rgba(26,26,46,0.06)] flex flex-col items-center gap-2">
      <div className="text-center">
        <p className="text-xs font-semibold text-[#1a1a2e]">{dayLabel}</p>
        <p className="text-[10px] text-[#4a4a6a]">{dateLabel}</p>
      </div>
      <WeatherIcon code={day.weatherCode} size="md" />
      <p className="text-[10px] text-[#4a4a6a] text-center leading-tight">{label}</p>
      <div className="flex items-center gap-1 text-xs">
        <span className="font-semibold text-[#1a1a2e]">{Math.round(day.tempMax)}°</span>
        <span className="text-[#4a4a6a]">{Math.round(day.tempMin)}°</span>
      </div>
      {day.precipitation > 0.1 && (
        <div className="flex items-center gap-0.5 text-[10px] text-blue-500">
          <span>💧</span>
          <span>{day.precipitation.toFixed(1)}mm</span>
        </div>
      )}
    </div>
  );
}
