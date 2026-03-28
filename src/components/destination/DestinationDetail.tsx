import type { Destination, DestinationLink } from '../../types';
import { routes } from '../../data/routes';
import { useWeather } from '../../hooks/useWeather';
import { getRecommendation } from '../../lib/recommendation';
import { WeatherForecast } from './WeatherForecast';
import { Recommendation } from './Recommendation';
import { RouteOptions } from './RouteOptions';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { Badge } from '../ui/Badge';
import { ShareButtons } from '../ui/ShareButtons';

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
          <dl className="flex flex-col gap-2 text-sm mb-4">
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
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${destination.lat},${destination.lon}&destination_place_id=${encodeURIComponent(destination.name)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#fdf2f1] border border-[#f5c6c2] text-[#c0392b] text-sm font-medium hover:bg-[#c0392b] hover:text-white hover:border-[#c0392b] transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
            </svg>
            Open in Google Maps
          </a>

          {destination.links && destination.links.length > 0 && (
            <div className="mt-4 pt-4 border-t border-[#e8e4dc]">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#4a4a6a] mb-2">
                Official Sites
              </p>
              <ul className="flex flex-col gap-1.5">
                {destination.links.map((link: DestinationLink) => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-[#1a1a2e] hover:text-[#c0392b] transition-colors group"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 flex-shrink-0 text-[#4a4a6a]/40 group-hover:text-[#c0392b] transition-colors">
                        <path fillRule="evenodd" d="M4.25 5.5a.75.75 0 0 0-.75.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 0 0 .75-.75v-4a.75.75 0 0 1 1.5 0v4A2.25 2.25 0 0 1 12.75 17h-8.5A2.25 2.25 0 0 1 2 14.75v-8.5A2.25 2.25 0 0 1 4.25 4h5a.75.75 0 0 1 0 1.5h-5Zm6.75-3a.75.75 0 0 1 .75-.75h3.5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0V3.56l-4.72 4.72a.75.75 0 0 1-1.06-1.06l4.72-4.72H11a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" />
                      </svg>
                      <span className="truncate flex-1">{link.name}</span>
                      {link.verified
                        ? <span title="Link verified" className="flex-shrink-0 text-[10px] font-semibold text-green-600 bg-green-50 border border-green-200 px-1.5 py-0.5 rounded-full">✓ verified</span>
                        : <span title="Link not yet verified" className="flex-shrink-0 text-[10px] text-[#4a4a6a]/40">unverified</span>
                      }
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      {/* Routes */}
      <section className="bg-white rounded-2xl p-5 shadow-[0_2px_12px_rgba(26,26,46,0.08)]">
        <RouteOptions routes={destinationRoutes} destinationName={destination.name} />
      </section>

      {/* Share */}
      <div className="flex items-center justify-center gap-3 pt-2">
        <span className="text-sm text-[#4a4a6a]">Share</span>
        <ShareButtons destinationName={destination.name} destinationNameJa={destination.nameJa} />
      </div>
    </div>
  );
}
