import { ArrowUpRight, Check, Compass } from 'lucide-react';
import { BUILDINGS } from '@/src/game/config/worldConfig';
import { GameModalShell } from '@/src/components/ui/GameModalShell';
import type { LocationId } from '@/src/types/game';

interface QuickNavModalProps {
  isOpen: boolean;
  onClose: () => void;
  exploredLocations: Set<LocationId>;
  onOpenSection: (locationId: LocationId) => void;
  onTravelToSection: (locationId: LocationId) => void;
  onSwitchToPortfolio?: () => void;
}

export function QuickNavModal({
  isOpen,
  onClose,
  exploredLocations,
  onOpenSection,
  onTravelToSection,
  onSwitchToPortfolio,
}: QuickNavModalProps) {
  return (
    <GameModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Quick Portfolio Navigation"
      subtitle="Direct access to every section without walking the island"
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-4">
        <div className="space-y-3">
          {BUILDINGS.map((b, idx) => {
            const explored = exploredLocations.has(b.id);
            return (
              <div
                key={b.id}
                className="border-2 border-black bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs font-mono-tabular text-black/70">
                    <span>0{idx + 1}.</span>
                    <span>{b.name}</span>
                    {explored && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-bold text-black">
                          <Check className="w-3 h-3" aria-hidden="true" />
                          Explored
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-extrabold text-black mt-0.5">
                    {b.shortName}
                  </h3>
                  <p className="text-sm text-black/75">{b.subtitle}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onTravelToSection(b.id)}
                    className="ink-btn inline-flex items-center gap-1.5 bg-white text-black px-3.5 py-2 text-xs font-bold hover:bg-black hover:text-white cursor-pointer whitespace-nowrap"
                  >
                    <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Walk Here</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSection(b.id)}
                    className="ink-btn inline-flex items-center gap-1.5 bg-black text-white px-4 py-2 text-xs font-bold hover:bg-white hover:text-black cursor-pointer whitespace-nowrap"
                  >
                    <span>Open Section</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {onSwitchToPortfolio && (
          <div className="border-t-2 border-black pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-black/75">
              Prefer a classic scrollable page without the 2D game world?
            </p>
            <button
              type="button"
              onClick={onSwitchToPortfolio}
              className="ink-btn inline-flex items-center justify-center gap-1.5 bg-white text-black px-4 py-2 text-xs font-bold hover:bg-black hover:text-white cursor-pointer whitespace-nowrap"
            >
              <span>Open Conventional Portfolio</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </GameModalShell>
  );
}
