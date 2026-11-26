import { Check, MapPin, Navigation } from 'lucide-react';
import { BUILDINGS, WORLD_HEIGHT, WORLD_WIDTH } from '@/src/game/config/worldConfig';
import { GameModalShell } from '@/src/components/ui/GameModalShell';
import type { LocationId } from '@/src/types/game';

interface MinimapModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerPos: { x: number; y: number };
  exploredLocations: Set<LocationId>;
  onNavigateTo: (locationId: LocationId, openAfterArrive: boolean) => void;
}

export function MinimapModal({
  isOpen,
  onClose,
  playerPos,
  exploredLocations,
  onNavigateTo,
}: MinimapModalProps) {
  const playerLeftPct = Math.max(8, Math.min(92, (playerPos.x / WORLD_WIDTH) * 100));
  const playerTopPct = Math.max(10, Math.min(90, (playerPos.y / WORLD_HEIGHT) * 100));

  return (
    <GameModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Developer Island Minimap"
      subtitle="Select any building to travel there immediately"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Schematic Island Map */}
        <div className="lg:col-span-7 relative aspect-[10/7] border-2 border-black bg-ink-dots overflow-hidden">
          {/* Island coastline schematic */}
          <div className="absolute inset-[8%] border-2 border-black bg-white">
            {/* Schematic cobblestone cross-paths */}
            <svg
              viewBox="0 0 100 70"
              className="w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <line x1="50" y1="36" x2="50" y2="16" stroke="#000" strokeWidth="1.5" strokeDasharray="2 2" />
              <line x1="50" y1="36" x2="23" y2="23" stroke="#000" strokeWidth="1.5" strokeDasharray="2 2" />
              <line x1="50" y1="36" x2="77" y2="23" stroke="#000" strokeWidth="1.5" strokeDasharray="2 2" />
              <line x1="50" y1="36" x2="27" y2="51" stroke="#000" strokeWidth="1.5" strokeDasharray="2 2" />
              <line x1="50" y1="36" x2="73" y2="51" stroke="#000" strokeWidth="1.5" strokeDasharray="2 2" />
              <circle cx="50" cy="36" r="4.5" fill="#fff" stroke="#000" strokeWidth="1.5" />
            </svg>
          </div>

          {/* Building Interactive Pins */}
          {BUILDINGS.map((b) => {
            const visited = exploredLocations.has(b.id);
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => onNavigateTo(b.id, false)}
                style={{ left: `${b.minimapX}%`, top: `${b.minimapY}%` }}
                className="ink-btn -translate-x-1/2 -translate-y-1/2 absolute bg-white text-black px-2 py-1 text-[11px] font-bold hover:bg-black hover:text-white cursor-pointer flex items-center gap-1 whitespace-nowrap"
                title={`Travel to ${b.name}`}
              >
                {visited ? (
                  <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                ) : (
                  <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                )}
                <span>{b.shortName}</span>
              </button>
            );
          })}

          {/* Live Player Silhouette Marker */}
          <div
            style={{ left: `${playerLeftPct}%`, top: `${playerTopPct}%` }}
            className="-translate-x-1/2 -translate-y-1/2 absolute pointer-events-none z-10 flex flex-col items-center"
            aria-label="Your current position"
          >
            <span className="w-4 h-4 rounded-full bg-black border-2 border-white shadow-[0_0_0_2px_#000000]" />
            <span className="mt-1 bg-black text-white px-1 font-mono-tabular text-[10px] font-bold">
              YOU
            </span>
          </div>
        </div>

        {/* Accessible Location Directory */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            {BUILDINGS.map((b, idx) => {
              const visited = exploredLocations.has(b.id);
              return (
                <div
                  key={b.id}
                  className="border-2 border-black bg-white p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-mono-tabular text-black/70">
                      <span>0{idx + 1}.</span>
                      <span>{visited ? 'Visited' : 'Unvisited'}</span>
                    </div>
                    <p className="font-bold text-sm text-black truncate">{b.name}</p>
                    <p className="text-xs text-black/75 truncate">{b.shortName}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onNavigateTo(b.id, false)}
                      className="ink-btn bg-white text-black px-2.5 py-1.5 text-xs font-bold hover:bg-black hover:text-white cursor-pointer"
                      title={`Walk to ${b.name}`}
                    >
                      Go
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateTo(b.id, true)}
                      className="ink-btn bg-black text-white px-2.5 py-1.5 text-xs font-bold hover:bg-white hover:text-black cursor-pointer inline-flex items-center gap-1"
                    >
                      <Navigation className="w-3 h-3" aria-hidden="true" />
                      <span>Open</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </GameModalShell>
  );
}
