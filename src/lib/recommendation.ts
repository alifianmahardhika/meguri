import type { WeatherDay, Recommendation, RecommendationLevel } from '../types';

function scoreDay(day: WeatherDay): number {
  let score = 10;

  // Weather code penalties
  const code = day.weatherCode;
  if (code >= 95) score -= 6;      // Thunderstorm
  else if (code >= 80) score -= 4; // Rain/snow showers
  else if (code >= 61) score -= 4; // Rain
  else if (code >= 51) score -= 2; // Drizzle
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

function buildDescription(days: WeatherDay[], level: RecommendationLevel): string {
  const rainyDays = days.filter((d) => d.weatherCode >= 51).length;
  const stormDays = days.filter((d) => d.weatherCode >= 95).length;
  const total = days.length;

  if (stormDays > 0) {
    return `${stormDays} stormy day${stormDays > 1 ? 's' : ''} expected across the ${total}-day window. Plan indoor alternatives and monitor forecasts closely.`;
  }

  if (level === 'great') {
    if (rainyDays === 0) return `Mostly clear skies across all ${total} days. Excellent time to visit.`;
    return `${rainyDays} rainy day${rainyDays > 1 ? 's' : ''} out of ${total}, but the rest look great. An umbrella for those days is all you need.`;
  }
  if (level === 'good') {
    if (rainyDays === 0) return `Generally pleasant weather with comfortable temperatures across the ${total}-day window.`;
    return `${rainyDays} rainy day${rainyDays > 1 ? 's' : ''} out of ${total}. Pack a light jacket and a compact umbrella.`;
  }
  if (level === 'fair') {
    return `${rainyDays} rainy day${rainyDays > 1 ? 's' : ''} out of ${total}. Expect variable conditions — pack layers and a waterproof jacket.`;
  }
  return `${rainyDays} rainy or stormy day${rainyDays > 1 ? 's' : ''} out of ${total}. Challenging conditions — prioritise indoor activities and pack full rain gear.`;
}

export function getRecommendation(days: WeatherDay[]): Recommendation {
  if (days.length === 0) {
    return { level: 'fair', score: 5, label: 'No data', description: 'Weather data unavailable.' };
  }

  const avgScore = days.reduce((sum, day) => sum + scoreDay(day), 0) / days.length;
  const score = Math.round(avgScore * 10) / 10;

  let level: RecommendationLevel;
  let label: string;

  if (score >= 8) {
    level = 'great';
    label = 'Excellent conditions';
  } else if (score >= 6) {
    level = 'good';
    label = 'Good conditions';
  } else if (score >= 4) {
    level = 'fair';
    label = 'Mixed conditions';
  } else {
    level = 'poor';
    label = 'Challenging weather';
  }

  return { level, score, label, description: buildDescription(days, level) };
}
