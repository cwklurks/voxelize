import { BlockRemover } from "./block-remover";
import { isInKillVolume, regeneratePlatform, PLATFORM } from "./platform";

export class KillVolume {
  private getY: () => number;
  private teleport: (x: number, y: number, z: number) => void;
  private setBlock: (x: number, y: number, z: number, id: number) => void;
  private stoneId: number;
  private remover: BlockRemover;
  private threshold: number;
  private cooldownMs: number;
  private lastRespawnTime = -Infinity;
  onFell: (() => void) | null = null;

  constructor(
    getY: () => number,
    teleport: (x: number, y: number, z: number) => void,
    setBlock: (x: number, y: number, z: number, id: number) => void,
    stoneId: number,
    remover: BlockRemover,
    threshold = 30,
    cooldownMs = 2000
  ) {
    this.getY = getY;
    this.teleport = teleport;
    this.setBlock = setBlock;
    this.stoneId = stoneId;
    this.remover = remover;
    this.threshold = threshold;
    this.cooldownMs = cooldownMs;
  }

  update(): void {
    const now = Date.now();
    if (now - this.lastRespawnTime < this.cooldownMs) return;

    if (isInKillVolume(this.getY(), this.threshold)) {
      this.remover.clear();
      this.teleport(PLATFORM.spawnX, PLATFORM.spawnY, PLATFORM.spawnZ);
      if (this.onFell) {
        this.onFell();
      } else {
        regeneratePlatform(this.setBlock, this.stoneId);
      }
      this.lastRespawnTime = now;
    }
  }
}
