import type { Route } from '../../types';
import { Badge } from '../ui/Badge';

interface RouteOptionsProps {
  routes: Route[];
  destinationName: string;
}

const methodIcons: Record<string, string> = {
  shinkansen: '🚄',
  train: '🚆',
  bus: '🚌',
  ferry: '⛴️',
  flight: '✈️',
};

const methodLabels: Record<string, string> = {
  shinkansen: 'Shinkansen',
  train: 'Train',
  bus: 'Highway Bus',
  ferry: 'Ferry',
  flight: 'Flight',
};

export function RouteOptions({ routes, destinationName }: RouteOptionsProps) {
  if (routes.length === 0) {
    return (
      <div className="text-sm text-[#4a4a6a] py-4">
        No route information available for this destination.
      </div>
    );
  }

  return (
    <div>
      <h3
        className="text-lg font-semibold text-[#1a1a2e] mb-4"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        Getting to {destinationName}
      </h3>
      <div className="flex flex-col gap-3">
        {routes.map((route) => (
          <div
            key={route.id}
            className="bg-white rounded-xl p-4 shadow-[0_1px_6px_rgba(26,26,46,0.06)] flex items-center gap-4"
          >
            <div className="w-10 h-10 rounded-full bg-[#faf8f5] flex items-center justify-center flex-shrink-0 text-xl">
              {methodIcons[route.method]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-[#1a1a2e]">{route.origin}</span>
                <span className="text-[#4a4a6a]">→</span>
                <span className="text-sm font-semibold text-[#1a1a2e]">{destinationName}</span>
              </div>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="text-xs text-[#4a4a6a]">{methodLabels[route.method]}</span>
                {route.notes && (
                  <span className="text-xs text-[#4a4a6a]/60">· {route.notes}</span>
                )}
              </div>
            </div>
            <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
              <span className="text-sm font-bold text-[#1a1a2e]">{route.price}</span>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-[#4a4a6a]">⏱ {route.duration}</span>
                {route.jrPass && (
                  <Badge variant="vermillion">JR Pass ✓</Badge>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
