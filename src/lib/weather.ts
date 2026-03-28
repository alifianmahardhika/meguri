import type { WeatherData, WeatherDay } from '../types';

const BASE_URL = 'https://api.open-meteo.com/v1/forecast';
const CACHE_TTL = 1000 * 60 * 30; // 30 minutes

export async function fetchWeather(
  destinationId: string,
  lat: number,
  lon: number
): Promise<WeatherData> {
  const cacheKey = `meguri_weather_${destinationId}`;
  const cached = sessionStorage.getItem(cacheKey);
  if (cached) {
    const parsed: WeatherData = JSON.parse(cached);
    if (Date.now() - parsed.fetchedAt < CACHE_TTL) {
      return parsed;
    }
  }

  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lon.toString(),
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code',
    timezone: 'Asia/Tokyo',
    forecast_days: '10',
  });

  const response = await fetch(`${BASE_URL}?${params}`);
  if (!response.ok) {
    throw new Error(`Weather fetch failed: ${response.status}`);
  }

  const json = await response.json();
  const days: WeatherDay[] = json.daily.time.map((date: string, i: number) => ({
    date,
    tempMax: json.daily.temperature_2m_max[i],
    tempMin: json.daily.temperature_2m_min[i],
    precipitation: json.daily.precipitation_sum[i],
    weatherCode: json.daily.weather_code[i],
  }));

  const data: WeatherData = {
    destination: destinationId,
    days,
    fetchedAt: Date.now(),
  };

  sessionStorage.setItem(cacheKey, JSON.stringify(data));
  return data;
}

export interface WmoInfo {
  label: string;
  icon: string;
}

export function getWmoInfo(code: number): WmoInfo {
  if (code === 0) return { label: 'Clear sky', icon: '☀️' };
  if (code <= 2) return { label: 'Partly cloudy', icon: '⛅' };
  if (code === 3) return { label: 'Overcast', icon: '☁️' };
  if (code <= 49) return { label: 'Fog', icon: '🌫️' };
  if (code <= 59) return { label: 'Drizzle', icon: '🌦️' };
  if (code <= 69) return { label: 'Rain', icon: '🌧️' };
  if (code <= 79) return { label: 'Snow', icon: '❄️' };
  if (code <= 82) return { label: 'Rain showers', icon: '🌦️' };
  if (code <= 86) return { label: 'Snow showers', icon: '🌨️' };
  if (code <= 99) return { label: 'Thunderstorm', icon: '⛈️' };
  return { label: 'Unknown', icon: '🌡️' };
}
