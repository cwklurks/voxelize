export class BlockRemover {
  private pending = new Map<string, { x: number; y: number; z: number; elapsed: number }>();
  private setBlock: (x: number, y: number, z: number, id: number) => void;
  private getBlock: (x: number, y: number, z: number) => number;
  private delay: number;

  constructor(
    setBlock: (x: number, y: number, z: number, id: number) => void,
    getBlock: (x: number, y: number, z: number) => number,
    delay = 300
  ) {
    this.setBlock = setBlock;
    this.getBlock = getBlock;
    this.delay = delay;
  }

  schedule(x: number, y: number, z: number): void {
    const key = `${x},${y},${z}`;
    if (this.pending.has(key)) return;
    if (this.getBlock(x, y, z) === 0) return;
    this.pending.set(key, { x, y, z, elapsed: 0 });
  }

  update(dt: number): void {
    for (const [key, entry] of this.pending) {
      entry.elapsed += dt;
      if (entry.elapsed >= this.delay) {
        this.setBlock(entry.x, entry.y, entry.z, 0);
        this.pending.delete(key);
      }
    }
  }

  clear(): void {
    this.pending.clear();
  }
}
