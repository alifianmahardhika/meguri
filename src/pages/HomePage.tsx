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
      <aside className="hidden md:flex flex-col w-64 lg:w-72 flex-shrink-0 border-r border-[#e8e4dc] overflow-y-auto bg-white">
        <div className="p-4 border-b border-[#e8e4dc]">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#4a4a6a]">
            {destinations.length} Destinations
          </p>
        </div>
        <nav className="flex-1 py-2">
          {REGION_ORDER.filter((r) => grouped[r]?.length > 0).map((region) => (
            <div key={region}>
              <p className="px-4 pt-4 pb-1 text-[10px] font-bold uppercase tracking-widest text-[#4a4a6a]/50">
                {region}
              </p>
              {grouped[region].map((dest) => {
                const isActive = dest.id === selected.id;
                return (
                  <button
                    key={dest.id}
                    onClick={() => navigate(`/${dest.id}`)}
                    className={`w-full text-left px-4 py-2.5 flex items-center gap-3 transition-colors group ${
                      isActive
                        ? 'bg-[#fdf2f1] border-r-2 border-[#c0392b]'
                        : 'hover:bg-[#faf8f5]'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${
                          isActive ? 'text-[#c0392b]' : 'text-[#1a1a2e] group-hover:text-[#c0392b]'
                        } transition-colors`}
                      >
                        {dest.name}
                      </p>
                      <p
                        className="text-[11px] text-[#4a4a6a]/60 truncate"
                        style={{ fontFamily: "'Noto Sans JP', sans-serif" }}
                      >
                        {dest.nameJa}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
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
