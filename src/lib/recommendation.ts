import type { WeatherDay, Recommendation, RecommendationLevel } from '../types';

function scoreDay(day: WeatherDay): number {
  let score = 10;

  // Weather code penalties
  const code = day.weatherCode;
  if (code >= 95) score -= 4; // Thunderstorm
  else if (code >= 80) score -= 2; // Showers
  else if (code >= 61) score -= 2; // Rain
  else if (code >= 51) score -= 1; // Drizzle
  else if (code >= 45) score -= 1; // Fog

  // Precipitation penalty
  if (day.precipitation > 20) score -= 3;
  else if (day.precipitation > 10) score -= 2;
  else if (day.precipitation > 5) score -= 1;
  else if (day.precipitation > 2) score -= 0.5;

  // Temperature extremes
  if (day.tempMax > 35) score -= 2;
  else if (day.tempMax > 32) score -= 1;
  if (day.tempMax < 0) score -= 2;
  else if (day.tempMax < 5) score -= 1;

  return Math.max(0, Math.min(10, score));
}

export function getRecommendation(days: WeatherDay[]): Recommendation {
  if (days.length === 0) {
    return { level: 'fair', score: 5, label: 'No data', description: 'Weather data unavailable.' };
  }

  const avgScore = days.reduce((sum, day) => sum + scoreDay(day), 0) / days.length;
  const score = Math.round(avgScore * 10) / 10;

  let level: RecommendationLevel;
  let label: string;
  let description: string;

  if (score >= 8) {
    level = 'great';
    label = 'Excellent conditions';
    description = 'Weather looks fantastic for your trip! Expect clear skies and comfortable temperatures.';
  } else if (score >= 6) {
    level = 'good';
    label = 'Good conditions';
    description = 'Generally good weather with minor disruptions. A light jacket or umbrella may come in handy.';
  } else if (score >= 4) {
    level = 'fair';
    label = 'Mixed conditions';
    description = 'Expect some rain and variable weather. Pack layers and a good waterproof jacket.';
  } else {
    level = 'poor';
    label = 'Challenging weather';
    description = 'Significant rain, storms, or extreme temperatures expected. Plan indoor activities and pack accordingly.';
  }

  return { level, score, label, description };
}
