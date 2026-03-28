export interface DestinationLink {
  name: string;
  url: string;
  verified?: boolean; // true = manually confirmed working; skipped by check-links
}

export interface Destination {
  id: string;
  name: string;
  nameJa: string;
  region: string;
  description: string;
  highlights: string[];
  lat: number;
  lon: number;
  imageUrl: string;
  links?: DestinationLink[];
}

export interface Route {
  id: string;
  destinationId: string;
  origin: string;
  method: 'shinkansen' | 'train' | 'bus' | 'ferry' | 'flight';
  duration: string;
  price: string;
  jrPass: boolean;
  notes?: string;
}

export interface WeatherDay {
  date: string;
  tempMax: number;
  tempMin: number;
  precipitation: number;
  weatherCode: number;
}

export interface WeatherData {
  destination: string;
  days: WeatherDay[];
  fetchedAt: number;
}

export type RecommendationLevel = 'great' | 'good' | 'fair' | 'poor';

export interface Recommendation {
  level: RecommendationLevel;
  score: number;
  label: string;
  description: string;
}
