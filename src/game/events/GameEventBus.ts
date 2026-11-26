import type { InteractableTarget, LocationId, WorldObjectId } from '@/src/types/game';

export interface GameEventMap {
  PROXIMITY_CHANGE: { target: InteractableTarget | null };
  LOCATION_ZONE_CHANGE: { zoneName: string };
  INTERACT_TRIGGERED:
    | { type: 'building'; id: LocationId }
    | { type: 'object'; id: WorldObjectId };
  PLAYER_MOVED: { x: number; y: number };
  GAME_READY: Record<string, never>;
  SET_INPUT_LOCKED: { locked: boolean };
  NAVIGATE_TO_LOCATION: { locationId: LocationId; openAfterArrive?: boolean };
  TRIGGER_INTERACT: Record<string, never>;
  SET_TOUCH_VECTOR: { dx: number; dy: number };
}

type Listener<K extends keyof GameEventMap> = (payload: GameEventMap[K]) => void;

class TypedEventBus {
  private listeners = new Map<keyof GameEventMap, Set<Listener<never>>>();

  on<K extends keyof GameEventMap>(event: K, listener: Listener<K>): () => void {
    let set = this.listeners.get(event) as Set<Listener<K>> | undefined;
    if (!set) {
      set = new Set<Listener<K>>();
      this.listeners.set(event, set as unknown as Set<Listener<never>>);
    }
    set.add(listener);
    return () => {
      set?.delete(listener);
    };
  }

  emit<K extends keyof GameEventMap>(event: K, payload: GameEventMap[K]): void {
    const set = this.listeners.get(event) as Set<Listener<K>> | undefined;
    if (!set) return;
    set.forEach((listener) => {
      listener(payload);
    });
  }
}

export const gameEventBus = new TypedEventBus();
