export const PLATFORM = {
  minX: -25,
  maxX: 25,
  minZ: -25,
  maxZ: 25,
  surfaceY: 64,
  baseY: 60,
  thickness: 4,
  spawnY: 70,
} as const;

export function worldToBlock(
  px: number,
  py: number,
  pz: number
): { x: number; y: number; z: number } {
  return {
    x: Math.floor(px),
    y: Math.floor(py) - 1,
    z: Math.floor(pz),
  };
}

export function isOnPlatform(bx: number, bz: number): boolean {
  return (
    bx >= PLATFORM.minX &&
    bx <= PLATFORM.maxX &&
    bz >= PLATFORM.minZ &&
    bz <= PLATFORM.maxZ
  );
}

export function isInKillVolume(py: number, threshold = 30): boolean {
  return py < threshold;
}

export function regeneratePlatform(
  setBlock: (x: number, y: number, z: number, id: number) => void,
  stoneId: number
): void {
  for (let x = PLATFORM.minX; x < PLATFORM.maxX; x++) {
    for (let z = PLATFORM.minZ; z < PLATFORM.maxZ; z++) {
      for (let y = PLATFORM.baseY + 1; y <= PLATFORM.surfaceY; y++) {
        setBlock(x, y, z, stoneId);
      }
    }
  }
}
