import { destinations } from '../data/destinations';
import { DestinationCard } from '../components/destination/DestinationCard';

export function HomePage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      {/* Hero */}
      <div className="text-center mb-16">
        <p className="text-[#c0392b] text-sm font-semibold uppercase tracking-widest mb-4">
          Japan Trip Planner
        </p>
        <h1
          className="text-4xl sm:text-5xl md:text-6xl font-bold text-[#1a1a2e] mb-6 leading-tight"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Discover Japan,
          <br />
          <em className="italic text-[#c0392b]">season by season</em>
        </h1>
        <p className="text-lg text-[#4a4a6a] max-w-2xl mx-auto leading-relaxed">
          Live 10-day weather forecasts, go/no-go travel recommendations, and transportation
          routes for Japan's most captivating destinations.
        </p>
      </div>

      {/* Destination grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {destinations.map((dest) => (
          <DestinationCard key={dest.id} destination={dest} />
        ))}
      </div>

      {/* Info strip */}
      <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
        {[
          { icon: '🌤', title: 'Live Weather', desc: '10-day forecasts updated every 30 minutes' },
          { icon: '🚄', title: 'Route Options', desc: 'Shinkansen, bus, and local train connections' },
          { icon: '✓', title: 'Go/No-Go Rating', desc: 'AI-scored recommendations per destination' },
        ].map((item) => (
          <div key={item.title} className="bg-white rounded-2xl p-6 shadow-[0_2px_12px_rgba(26,26,46,0.06)]">
            <div className="text-3xl mb-3">{item.icon}</div>
            <h3
              className="font-semibold text-[#1a1a2e] mb-1"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {item.title}
            </h3>
            <p className="text-sm text-[#4a4a6a]">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
