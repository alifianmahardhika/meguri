import type { WeatherData } from '../../types';
import { WeatherDay } from './WeatherDay';

interface WeatherForecastProps {
  data: WeatherData;
}

export function WeatherForecast({ data }: WeatherForecastProps) {
  return (
    <div>
      <h3 className="text-lg font-semibold text-[#1a1a2e] mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
        10-Day Forecast
      </h3>
      <div className="overflow-x-auto pb-2 -mx-1">
        <div className="flex gap-3 px-1 min-w-max">
          {data.days.map((day) => (
            <WeatherDay key={day.date} day={day} />
          ))}
        </div>
      </div>
      <p className="text-xs text-[#4a4a6a]/60 mt-3">
        Temperature in °C · Precipitation in mm · Data from Open-Meteo
      </p>
    </div>
  );
}
