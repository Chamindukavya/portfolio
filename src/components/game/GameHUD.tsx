import { Compass, LayoutGrid, Map as MapIcon, Volume2, VolumeX } from 'lucide-react';
import { BUILDINGS } from '@/src/game/config/worldConfig';
import type { InteractableTarget, LocationId } from '@/src/types/game';

interface GameHUDProps {
  currentZone: string;
  exploredLocations: Set<LocationId>;
  proximityTarget: InteractableTarget | null;
  muted: boolean;
  onToggleSound: () => void;
  onOpenMinimap: () => void;
  onOpenQuickNav: () => void;
  onInteract: () => void;
  onReturnToTitle: () => void;
}

export function GameHUD({
  currentZone,
  exploredLocations,
  proximityTarget,
  muted,
  onToggleSound,
  onOpenMinimap,
  onOpenQuickNav,
  onInteract,
  onReturnToTitle,
}: GameHUDProps) {
  const totalBuildings = BUILDINGS.length;
  const exploredCount = exploredLocations.size;

  return (
    <>
      {/* Top Minimal HUD Bar */}
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-30 p-3 sm:p-4">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-3">
          {/* Brand + Current Location */}
          <div className="pointer-events-auto flex items-center gap-3 bg-white border-2 border-black px-3 py-2 shadow-[3px_3px_0px_#000000]">
            <button
              type="button"
              onClick={onReturnToTitle}
              className="font-display text-sm sm:text-base font-extrabold tracking-tight text-black hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              title="Return to Title Screen"
            >
              CHAMINDU.EXE
            </button>
            <span className="hidden sm:inline text-black/40" aria-hidden="true">
              /
            </span>
            <span className="hidden sm:inline text-xs font-semibold text-black truncate max-w-[200px]">
              {currentZone}
            </span>
          </div>

          {/* Right HUD Controls */}
          <div className="pointer-events-auto flex items-center gap-2">
            {/* Exploration Progress */}
            <div
              className="hidden md:flex items-center gap-2.5 bg-white border-2 border-black px-3 py-2 shadow-[3px_3px_0px_#000000]"
              aria-label={`Exploration progress: ${exploredCount} of ${totalBuildings} locations explored`}
            >
              <Compass className="w-4 h-4 text-black shrink-0" aria-hidden="true" />
              <span className="font-mono-tabular text-xs font-bold text-black whitespace-nowrap">
                {exploredCount}/{totalBuildings} Explored
              </span>
              <div className="flex items-center gap-1" aria-hidden="true">
                {BUILDINGS.map((b) => (
                  <span
                    key={b.id}
                    className={`w-2.5 h-2.5 border border-black ${
                      exploredLocations.has(b.id) ? 'bg-black' : 'bg-white'
                    }`}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenMinimap}
              className="ink-btn inline-flex items-center gap-1.5 bg-white px-3 py-2 text-xs font-bold text-black hover:bg-black hover:text-white cursor-pointer whitespace-nowrap"
              aria-label="Open Minimap (M)"
            >
              <MapIcon className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Map</span>
              <span className="hidden lg:inline font-mono-tabular opacity-70">[M]</span>
            </button>

            <button
              type="button"
              onClick={onOpenQuickNav}
              className="ink-btn inline-flex items-center gap-1.5 bg-white px-3 py-2 text-xs font-bold text-black hover:bg-black hover:text-white cursor-pointer whitespace-nowrap"
              aria-label="Open Quick Navigation (Tab)"
            >
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Menu</span>
              <span className="hidden lg:inline font-mono-tabular opacity-70">[TAB]</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              className="ink-btn inline-flex items-center justify-center bg-white p-2 text-black hover:bg-black hover:text-white cursor-pointer"
              aria-label={muted ? 'Unmute game audio' : 'Mute game audio'}
              title={muted ? 'Unmute sound' : 'Mute sound'}
            >
              {muted ? (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Interaction Prompt Bar (clickable on desktop & mobile) */}
      <div className="pointer-events-none fixed bottom-4 left-1/2 -translate-x-1/2 z-30 px-4 w-full max-w-md flex justify-center">
        {proximityTarget ? (
          <button
            type="button"
            onClick={onInteract}
            className="pointer-events-auto ink-btn bg-black text-white px-5 py-3 flex items-center gap-3 text-sm font-bold hover:bg-white hover:text-black cursor-pointer"
          >
            <span className="border border-current px-1.5 py-0.5 font-mono-tabular text-xs">
              E
            </span>
            <span className="truncate">
              Press E to Explore · {proximityTarget.title}
            </span>
          </button>
        ) : (
          <div className="hidden md:flex items-center gap-3 bg-white border-2 border-black px-4 py-2 text-xs font-medium text-black shadow-[2px_2px_0px_#000000]">
            <span className="font-mono-tabular font-bold">WASD / Arrows</span>
            <span aria-hidden="true">·</span>
            <span>Walk around Developer Island or click a building</span>
          </div>
        )}
      </div>
    </>
  );
}
