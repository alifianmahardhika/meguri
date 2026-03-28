import type { Destination } from '../../types';
import { routes } from '../../data/routes';
import { useWeather } from '../../hooks/useWeather';
import { getRecommendation } from '../../lib/recommendation';
import { WeatherForecast } from './WeatherForecast';
import { Recommendation } from './Recommendation';
import { RouteOptions } from './RouteOptions';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { Badge } from '../ui/Badge';

interface DestinationDetailProps {
  destination: Destination;
}

export function DestinationDetail({ destination }: DestinationDetailProps) {
  const { data: weatherData, loading, error } = useWeather(
    destination.id,
    destination.lat,
    destination.lon
  );

  const recommendation = weatherData ? getRecommendation(weatherData.days) : null;
  const destinationRoutes = routes.filter((r) => r.destinationId === destination.id);

  return (
    <div className="flex flex-col gap-6">
      {/* Heading */}
      <div className="border-b border-[#e8e4dc] pb-6">
        <p
          className="text-[#4a4a6a] text-lg mb-1"
          style={{ fontFamily: "'Noto Sans JP', sans-serif" }}
        >
          {destination.nameJa}
        </p>
        <h1
          className="text-3xl sm:text-4xl font-bold text-[#1a1a2e] mb-3"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {destination.name}
        </h1>
        <Badge variant="default">{destination.region}</Badge>
      </div>

      {/* Weather recommendation */}
      {loading && <LoadingSpinner message="Fetching weather data..." />}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-700">
          Could not load weather: {error}
        </div>
      )}
      {recommendation && <Recommendation recommendation={recommendation} />}

      {/* 10-day forecast */}
      {weatherData && (
        <section className="bg-white rounded-2xl p-5 shadow-[0_2px_12px_rgba(26,26,46,0.08)]">
          <WeatherForecast data={weatherData} />
        </section>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* About */}
        <section className="xl:col-span-2 bg-white rounded-2xl p-5 shadow-[0_2px_12px_rgba(26,26,46,0.08)]">
          <h2
            className="text-base font-semibold text-[#1a1a2e] mb-2"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            About
          </h2>
          <p className="text-sm text-[#4a4a6a] leading-relaxed mb-4">{destination.description}</p>
          <div className="flex flex-wrap gap-1.5">
            {destination.highlights.map((h) => (
              <Badge key={h} variant="default">{h}</Badge>
            ))}
          </div>
        </section>

        {/* Location */}
        <section className="bg-white rounded-2xl p-5 shadow-[0_2px_12px_rgba(26,26,46,0.08)]">
          <h2
            className="text-base font-semibold text-[#1a1a2e] mb-3"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Location
          </h2>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[#4a4a6a]">Region</dt>
              <dd className="font-medium text-[#1a1a2e] text-right">{destination.region}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#4a4a6a]">Latitude</dt>
              <dd className="font-medium text-[#1a1a2e]">{destination.lat}°N</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#4a4a6a]">Longitude</dt>
              <dd className="font-medium text-[#1a1a2e]">{destination.lon}°E</dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Routes */}
      <section className="bg-white rounded-2xl p-5 shadow-[0_2px_12px_rgba(26,26,46,0.08)]">
        <RouteOptions routes={destinationRoutes} destinationName={destination.name} />
      </section>
    </div>
  );
}
