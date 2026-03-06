export class BlockRemover {
  private pending = new Map<string, { x: number; y: number; z: number; elapsed: number; warned: boolean }>();
  private setBlock: (x: number, y: number, z: number, id: number) => void;
  private getBlock: (x: number, y: number, z: number) => number;
  private delay: number;
  private warningThreshold: number;

  onWarning: ((x: number, y: number, z: number) => void) | null = null;
  onChange: ((count: number) => void) | null = null;

  constructor(
    setBlock: (x: number, y: number, z: number, id: number) => void,
    getBlock: (x: number, y: number, z: number) => number,
    delay = 300
  ) {
    this.setBlock = setBlock;
    this.getBlock = getBlock;
    this.delay = delay;
    this.warningThreshold = delay - 100;
  }

  schedule(x: number, y: number, z: number): void {
    const key = `${x},${y},${z}`;
    if (this.pending.has(key)) return;
    if (this.getBlock(x, y, z) === 0) return;
    this.pending.set(key, { x, y, z, elapsed: 0, warned: false });
    this.onChange?.(this.pending.size);
  }

  update(dt: number): void {
    let changed = false;
    for (const [key, entry] of this.pending) {
      entry.elapsed += dt;
      if (!entry.warned && entry.elapsed >= this.warningThreshold) {
        entry.warned = true;
        this.onWarning?.(entry.x, entry.y, entry.z);
      }
      if (entry.elapsed >= this.delay) {
        this.setBlock(entry.x, entry.y, entry.z, 0);
        this.pending.delete(key);
        changed = true;
      }
    }
    if (changed) {
      this.onChange?.(this.pending.size);
    }
  }

  clear(): void {
    this.pending.clear();
    this.onChange?.(0);
  }
}
