export type FurnitureKind = 'sofa' | 'chair' | 'table' | 'bed' | 'cabinet' | 'plant' | 'lamp';
export type StudioView = '3d' | 'plan';
export type CameraView = 'orbit' | 'top' | 'walkthrough';
export type TransformMode = 'translate' | 'rotate' | 'scale';

export interface FurnitureItem {
  id: string;
  kind: FurnitureKind;
  name: string;
  x: number;
  z: number;
  rotation: number;
  scale: number;
  color: string;
}

export interface RoomConfig {
  width: number;
  depth: number;
  height: number;
  wallColor: string;
  accentColor: string;
  floorColor: string;
  floorPreset: string;
  mood: string;
}

export interface StudioProject {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  room: RoomConfig;
  items: FurnitureItem[];
}

export interface TrialState {
  used: number;
  activeProjectId: string | null;
  projects: StudioProject[];
}
