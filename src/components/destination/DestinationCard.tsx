import { Link } from 'react-router-dom';
import type { Destination } from '../../types';
import { Badge } from '../ui/Badge';

interface DestinationCardProps {
  destination: Destination;
}

export function DestinationCard({ destination }: DestinationCardProps) {
  return (
    <Link
      to={`/destination/${destination.id}`}
      className="group block bg-white rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(26,26,46,0.08)] hover:shadow-[0_8px_32px_rgba(26,26,46,0.14)] transition-all duration-300 hover:-translate-y-1"
    >
      <div className="relative h-52 overflow-hidden bg-[#e8e4dc]">
        <img
          src={destination.imageUrl}
          alt={destination.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        <div className="absolute bottom-3 left-4">
          <p className="text-white/80 text-sm font-medium" style={{ fontFamily: "'Noto Sans JP', sans-serif" }}>
            {destination.nameJa}
          </p>
        </div>
        <div className="absolute top-3 right-3">
          <Badge variant="default">{destination.region}</Badge>
        </div>
      </div>
      <div className="p-5">
        <h2
          className="text-xl font-bold text-[#1a1a2e] mb-2 group-hover:text-[#c0392b] transition-colors"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {destination.name}
        </h2>
        <p className="text-sm text-[#4a4a6a] leading-relaxed line-clamp-2 mb-4">
          {destination.description}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {destination.highlights.slice(0, 3).map((h) => (
            <Badge key={h} variant="default">
              {h}
            </Badge>
          ))}
          {destination.highlights.length > 3 && (
            <Badge variant="default">+{destination.highlights.length - 3} more</Badge>
          )}
        </div>
      </div>
    </Link>
  );
}
