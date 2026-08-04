import type { FurnitureKind } from '../types';

export const furnitureFootprints: Record<FurnitureKind, [number, number, number]> = {
  sofa: [2.2, 0.88, 0.82],
  chair: [0.78, 0.78, 0.92],
  table: [1.18, 0.76, 0.46],
  bed: [2.05, 1.65, 0.58],
  cabinet: [1.45, 0.48, 1.85],
  plant: [0.72, 0.72, 1.45],
  lamp: [0.65, 0.65, 1.75]
};
