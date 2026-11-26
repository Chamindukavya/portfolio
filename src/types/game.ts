export type LocationId =
  | 'about'
  | 'skills'
  | 'projects'
  | 'academy'
  | 'contact';

export type WorldObjectId =
  | 'sign-welcome'
  | 'sign-projects'
  | 'terminal-island'
  | 'mailbox-post'
  | 'chest-secret'
  | 'board-plaza-north'
  | 'board-plaza-west'
  | 'board-plaza-east'
  | 'board-plaza-south'
  | 'board-west-about'
  | 'board-west-academy'
  | 'board-east-projects'
  | 'board-east-contact';

export type InteractableType = 'building' | 'object';

export interface InteractableTarget {
  id: LocationId | WorldObjectId;
  type: InteractableType;
  title: string;
  subtitle: string;
  promptLabel: string;
  x: number;
  y: number;
}

export interface BuildingConfig {
  id: LocationId;
  name: string;
  shortName: string;
  subtitle: string;
  x: number;
  y: number;
  width: number;
  height: number;
  doorX: number;
  doorY: number;
  interactionRadius: number;
  minimapX: number;
  minimapY: number;
}

export interface WorldObjectConfig {
  id: WorldObjectId;
  kind: 'signboard' | 'computer' | 'mailbox' | 'chest';
  title: string;
  subtitle: string;
  boardLabel?: string;
  targetLocation?: LocationId;
  message: string;
  detail?: string;
  x: number;
  y: number;
  interactionRadius: number;
  collides: boolean;
}

export type AppScreenMode = 'landing' | 'game' | 'portfolio';

export type ActiveModalType =
  | { kind: 'none' }
  | { kind: 'location'; locationId: LocationId }
  | { kind: 'object'; objectId: WorldObjectId }
  | { kind: 'minimap' }
  | { kind: 'quicknav' };

export type MoveDirection = 'up' | 'down' | 'left' | 'right' | 'none';

export interface TouchInputState {
  dx: number;
  dy: number;
}
