import { useState, useEffect } from 'react';
import type { WeatherData } from '../types';
import { fetchWeather } from '../lib/weather';

interface UseWeatherResult {
  data: WeatherData | null;
  loading: boolean;
  error: string | null;
}

export function useWeather(destinationId: string, lat: number, lon: number): UseWeatherResult {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    fetchWeather(destinationId, lat, lon)
      .then((result) => {
        setData(result);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Failed to load weather data');
        setLoading(false);
      });
  }, [destinationId, lat, lon]);

  return { data, loading, error };
}
