import { useParams, Link } from 'react-router-dom';
import { destinations } from '../data/destinations';
import { routes } from '../data/routes';
import { useWeather } from '../hooks/useWeather';
import { getRecommendation } from '../lib/recommendation';
import { WeatherForecast } from '../components/destination/WeatherForecast';
import { Recommendation } from '../components/destination/Recommendation';
import { RouteOptions } from '../components/destination/RouteOptions';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { Badge } from '../components/ui/Badge';

export function DestinationPage() {
  const { id } = useParams<{ id: string }>();
  const destination = destinations.find((d) => d.id === id);

  if (!destination) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="text-3xl font-bold text-[#1a1a2e] mb-4">Destination not found</h1>
        <Link to="/" className="text-[#c0392b] hover:underline">
          ← Back to destinations
        </Link>
      </div>
    );
  }

  const { data: weatherData, loading, error } = useWeather(
    destination.id,
    destination.lat,
    destination.lon
  );

  const recommendation = weatherData ? getRecommendation(weatherData.days) : null;
  const destinationRoutes = routes.filter((r) => r.destinationId === destination.id);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Back nav */}
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-[#4a4a6a] hover:text-[#c0392b] transition-colors mb-8"
      >
        ← All destinations
      </Link>

      {/* Hero section */}
      <div className="relative rounded-3xl overflow-hidden mb-10 h-72 sm:h-96 bg-[#e8e4dc]">
        <img
          src={destination.imageUrl}
          alt={destination.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10">
          <p
            className="text-white/70 text-xl mb-1"
            style={{ fontFamily: "'Noto Sans JP', sans-serif" }}
          >
            {destination.nameJa}
          </p>
          <h1
            className="text-4xl sm:text-5xl font-bold text-white mb-2"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {destination.name}
          </h1>
          <Badge variant="default">{destination.region}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main column */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          {/* Description */}
          <section className="bg-white rounded-2xl p-6 shadow-[0_2px_12px_rgba(26,26,46,0.08)]">
            <h2
              className="text-xl font-bold text-[#1a1a2e] mb-3"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              About
            </h2>
            <p className="text-[#4a4a6a] leading-relaxed">{destination.description}</p>
            <div className="flex flex-wrap gap-2 mt-4">
              {destination.highlights.map((h) => (
                <Badge key={h} variant="default">
                  {h}
                </Badge>
              ))}
            </div>
          </section>

          {/* Recommendation */}
          {loading && <LoadingSpinner message="Fetching weather data..." />}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-5 text-sm text-red-700">
              Could not load weather data: {error}
            </div>
          )}
          {recommendation && (
            <section className="bg-white rounded-2xl p-6 shadow-[0_2px_12px_rgba(26,26,46,0.08)]">
              <h2
                className="text-xl font-bold text-[#1a1a2e] mb-4"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Should you visit?
              </h2>
              <Recommendation recommendation={recommendation} />
            </section>
          )}

          {/* Forecast */}
          {weatherData && (
            <section className="bg-white rounded-2xl p-6 shadow-[0_2px_12px_rgba(26,26,46,0.08)]">
              <WeatherForecast data={weatherData} />
            </section>
          )}
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-8">
          {/* Routes */}
          <section className="bg-white rounded-2xl p-6 shadow-[0_2px_12px_rgba(26,26,46,0.08)]">
            <RouteOptions routes={destinationRoutes} destinationName={destination.name} />
          </section>

          {/* Coordinates / quick info */}
          <section className="bg-white rounded-2xl p-6 shadow-[0_2px_12px_rgba(26,26,46,0.08)]">
            <h3
              className="text-base font-semibold text-[#1a1a2e] mb-3"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Location
            </h3>
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#4a4a6a]">Region</dt>
                <dd className="font-medium text-[#1a1a2e]">{destination.region}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4a4a6a]">Latitude</dt>
                <dd className="font-medium text-[#1a1a2e]">{destination.lat}°N</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4a4a6a]">Longitude</dt>
                <dd className="font-medium text-[#1a1a2e]">{destination.lon}°E</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
