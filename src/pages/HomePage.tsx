import { useParams, useNavigate } from 'react-router-dom';
import { destinations } from '../data/destinations';
import { DestinationDetail } from '../components/destination/DestinationDetail';

// Group destinations by broad region for sidebar display
const REGION_ORDER = ['Hokkaido', 'Kanto', 'Chubu', 'Hokuriku', 'Kansai', 'Chugoku', 'Kyushu'];

function broadRegion(region: string): string {
  if (region.startsWith('Hokkaido')) return 'Hokkaido';
  if (region.startsWith('Kanto')) return 'Kanto';
  if (region.startsWith('Kansai')) return 'Kansai';
  if (region.startsWith('Chubu')) return 'Chubu';
  if (region.startsWith('Hokuriku')) return 'Hokuriku';
  if (region.startsWith('Chugoku')) return 'Chugoku';
  if (region.startsWith('Kyushu')) return 'Kyushu';
  return region;
}

const grouped = REGION_ORDER.reduce<Record<string, typeof destinations>>((acc, r) => {
  acc[r] = destinations.filter((d) => broadRegion(d.region) === r);
  return acc;
}, {});

export function HomePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const selected = destinations.find((d) => d.id === id) ?? destinations[0];

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* ── Sidebar ──────────────────────────────────────── */}
      <aside className="hidden md:flex flex-col w-64 lg:w-72 flex-shrink-0 border-r border-[#e8e4dc] bg-white">
        <div className="p-6 flex flex-col gap-5">
          <div>
            <label
              htmlFor="destination-select"
              className="block text-xs font-semibold uppercase tracking-widest text-[#4a4a6a] mb-2"
            >
              Select Destination
            </label>
            <div className="relative">
              <select
                id="destination-select"
                value={selected.id}
                onChange={(e) => navigate(`/${e.target.value}`)}
                className="w-full appearance-none bg-[#faf8f5] border border-[#e8e4dc] rounded-xl px-4 py-3 pr-9 text-sm font-medium text-[#1a1a2e] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#c0392b]/30 focus:border-[#c0392b] transition-colors"
              >
                {REGION_ORDER.filter((r) => grouped[r]?.length > 0).map((region) => (
                  <optgroup key={region} label={region}>
                    {grouped[region].map((dest) => (
                      <option key={dest.id} value={dest.id}>
                        {dest.name} — {dest.nameJa}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#4a4a6a]">
                ▾
              </span>
            </div>
          </div>

          {/* Selected destination summary card */}
          <div className="rounded-xl border border-[#e8e4dc] p-4 flex flex-col gap-2 bg-[#faf8f5]">
            <p
              className="text-xs text-[#4a4a6a]/60"
              style={{ fontFamily: "'Noto Sans JP', sans-serif" }}
            >
              {selected.nameJa}
            </p>
            <p className="font-semibold text-[#1a1a2e]" style={{ fontFamily: "'Playfair Display', serif" }}>
              {selected.name}
            </p>
            <p className="text-xs text-[#4a4a6a] leading-relaxed line-clamp-3">
              {selected.description}
            </p>
            <div className="pt-1 flex flex-col gap-1 text-xs text-[#4a4a6a]/70 border-t border-[#e8e4dc] mt-1">
              <span>{selected.region}</span>
              <span>{selected.lat}°N, {selected.lon}°E</span>
            </div>
          </div>

          <p className="text-[10px] text-[#4a4a6a]/40 text-center">
            {destinations.length} destinations · live weather
          </p>
        </div>
      </aside>

      {/* ── Mobile top strip ─────────────────────────────── */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#e8e4dc] overflow-x-auto">
        <div className="flex gap-1 px-3 py-2 min-w-max">
          {destinations.map((dest) => {
            const isActive = dest.id === selected.id;
            return (
              <button
                key={dest.id}
                onClick={() => navigate(`/${dest.id}`)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-[#c0392b] text-white'
                    : 'bg-[#f0ede6] text-[#4a4a6a] hover:bg-[#e8e4dc]'
                }`}
              >
                {dest.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Detail panel ─────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 pb-20 md:pb-8">
          <DestinationDetail key={selected.id} destination={selected} />
        </div>
      </div>
    </div>
  );
}
