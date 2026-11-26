import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { gameEventBus } from '@/src/game/events/GameEventBus';

interface TouchControlsProps {
  canInteract: boolean;
  onInteract: () => void;
}

export function TouchControls({ canInteract, onInteract }: TouchControlsProps) {
  const move = (dx: number, dy: number) => {
    gameEventBus.emit('SET_TOUCH_VECTOR', { dx, dy });
  };

  const stop = () => {
    gameEventBus.emit('SET_TOUCH_VECTOR', { dx: 0, dy: 0 });
  };

  const dpadBtn =
    'w-11 h-11 bg-white border-2 border-black flex items-center justify-center active:bg-black active:text-white touch-none select-none shadow-[2px_2px_0px_#000000]';

  return (
    <div className="md:hidden fixed bottom-16 left-0 right-0 z-30 px-4 flex items-end justify-between pointer-events-none">
      {/* Virtual D-Pad */}
      <div
        className="pointer-events-auto grid grid-cols-3 gap-1.5 w-[144px]"
        aria-label="Touch directional pad"
      >
        <div />
        <button
          type="button"
          className={dpadBtn}
          aria-label="Move up"
          onPointerDown={() => move(0, -1)}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div />

        <button
          type="button"
          className={dpadBtn}
          aria-label="Move left"
          onPointerDown={() => move(-1, 0)}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="w-11 h-11 border-2 border-black/30 bg-white/70" aria-hidden="true" />
        <button
          type="button"
          className={dpadBtn}
          aria-label="Move right"
          onPointerDown={() => move(1, 0)}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
        >
          <ArrowRight className="w-5 h-5" />
        </button>

        <div />
        <button
          type="button"
          className={dpadBtn}
          aria-label="Move down"
          onPointerDown={() => move(0, 1)}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
        >
          <ArrowDown className="w-5 h-5" />
        </button>
        <div />
      </div>

      {/* Mobile Interact Action Button */}
      <button
        type="button"
        disabled={!canInteract}
        onClick={onInteract}
        className={`pointer-events-auto w-14 h-14 border-2 border-black font-mono-tabular text-sm font-extrabold shadow-[3px_3px_0px_#000000] transition-colors ${
          canInteract
            ? 'bg-black text-white active:bg-white active:text-black'
            : 'bg-white text-black/35 border-black/40'
        }`}
        aria-label="Interact with nearby building or object"
      >
        E
      </button>
    </div>
  );
}
