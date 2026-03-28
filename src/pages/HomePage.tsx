import { useParams, useNavigate } from 'react-router-dom';
import { destinations } from '../data/destinations';
import { DestinationDetail } from '../components/destination/DestinationDetail';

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
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8">
      {/* ── Destination selector ─────────────────────────── */}
      <div className="mb-8 bg-white rounded-2xl border border-[#e8e4dc] shadow-[0_2px_12px_rgba(26,26,46,0.06)] p-5">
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
            className="w-full appearance-none bg-[#faf8f5] border border-[#e8e4dc] rounded-xl px-4 py-3 pr-9 text-base font-medium text-[#1a1a2e] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#c0392b]/30 focus:border-[#c0392b] transition-colors"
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

      {/* ── Destination detail ───────────────────────────── */}
      <DestinationDetail key={selected.id} destination={selected} />
    </div>
  );
}
