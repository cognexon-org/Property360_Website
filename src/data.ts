import type { FurnitureItem, FurnitureKind, RoomConfig, StudioProject } from './types';

export const furnitureCatalog: Array<{ kind: FurnitureKind; name: string; category: string; color: string }> = [
  { kind: 'sofa', name: 'Cloud Sofa', category: 'Seating', color: '#a9b6ad' },
  { kind: 'chair', name: 'Orbit Chair', category: 'Seating', color: '#d59a73' },
  { kind: 'table', name: 'Halo Table', category: 'Tables', color: '#bc8b5c' },
  { kind: 'bed', name: 'Platform Bed', category: 'Bedroom', color: '#c8b6a6' },
  { kind: 'cabinet', name: 'Linear Storage', category: 'Storage', color: '#73503d' },
  { kind: 'plant', name: 'Monstera', category: 'Decor', color: '#4f8a68' },
  { kind: 'lamp', name: 'Arc Lamp', category: 'Lighting', color: '#d8c793' }
];

export const wallSwatches = ['#e9e6de', '#d7dfd5', '#c7d7da', '#d9c7bf', '#b7b0cb', '#7b8584'];
export const accentSwatches = ['#284f46', '#66537e', '#a85f43', '#2f5a73', '#6c7652', '#383c46'];
export const floorPresets = [
  { name: 'Nordic Oak', color: '#a9794f' },
  { name: 'Smoked Walnut', color: '#5e4032' },
  { name: 'Light Terrazzo', color: '#c7c0ae' },
  { name: 'Graphite Stone', color: '#595b5d' }
];

export const moodPresets = [
  { name: 'Aurora', wall: '#e9e6de', accent: '#284f46', floor: '#a9794f' },
  { name: 'Lunar', wall: '#dfe5e7', accent: '#383c46', floor: '#595b5d' },
  { name: 'Solstice', wall: '#efe5db', accent: '#a85f43', floor: '#bc8b5c' },
  { name: 'Violet Hour', wall: '#e4dfea', accent: '#66537e', floor: '#5e4032' }
];

const defaultRoom: RoomConfig = {
  width: 5.8,
  depth: 4.5,
  height: 2.85,
  wallColor: '#e9e6de',
  accentColor: '#284f46',
  floorColor: '#a9794f',
  floorPreset: 'Nordic Oak',
  mood: 'Aurora'
};

function item(id: string, kind: FurnitureKind, name: string, x: number, z: number, rotation: number, scale: number, color: string): FurnitureItem {
  return { id, kind, name, x, z, rotation, scale, color };
}

export function makeProject(sequence: number): StudioProject {
  const now = new Date().toISOString();
  return {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: sequence === 1 ? 'Aurora Living Studio' : 'My Second Space',
    createdAt: now,
    updatedAt: now,
    room: { ...defaultRoom },
    items: [
      item(`sofa-${Date.now()}`, 'sofa', 'Cloud Sofa', 0, 1.25, 0, 1, '#a9b6ad'),
      item(`table-${Date.now()}`, 'table', 'Halo Table', 0, 0, 0, 1, '#bc8b5c'),
      item(`plant-${Date.now()}`, 'plant', 'Monstera', -2.1, -1.45, 0, 1, '#4f8a68'),
      item(`lamp-${Date.now()}`, 'lamp', 'Arc Lamp', 2.1, 1.45, 0, 1, '#d8c793')
    ]
  };
}

export function makeFurniture(kind: FurnitureKind, existingCount: number): FurnitureItem {
  const source = furnitureCatalog.find((entry) => entry.kind === kind)!;
  const offset = ((existingCount % 4) - 1.5) * 0.55;
  return {
    id: `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind,
    name: source.name,
    x: offset,
    z: -0.25 + (existingCount % 3) * 0.42,
    rotation: 0,
    scale: 1,
    color: source.color
  };
}
