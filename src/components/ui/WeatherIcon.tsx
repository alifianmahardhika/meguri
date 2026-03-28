import { getWmoInfo } from '../../lib/weather';

interface WeatherIconProps {
  code: number;
  size?: 'sm' | 'md' | 'lg';
}

export function WeatherIcon({ code, size = 'md' }: WeatherIconProps) {
  const { icon, label } = getWmoInfo(code);
  const sizeClass = size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-4xl' : 'text-2xl';

  return (
    <span className={sizeClass} title={label} role="img" aria-label={label}>
      {icon}
    </span>
  );
}
