import { worldToBlock, isOnPlatform } from "./platform";

export class StepTracker {
  private lastBlock: { x: number; z: number } | null = null;
  private getPosition: () => { x: number; y: number; z: number };
  private emitter: EventTarget;

  constructor(
    getPosition: () => { x: number; y: number; z: number },
    emitter: EventTarget
  ) {
    this.getPosition = getPosition;
    this.emitter = emitter;
  }

  update(): void {
    const pos = this.getPosition();
    const block = worldToBlock(pos.x, pos.y, pos.z);

    if (!isOnPlatform(block.x, block.z)) {
      this.lastBlock = null;
      return;
    }

    if (
      this.lastBlock !== null &&
      block.x === this.lastBlock.x &&
      block.z === this.lastBlock.z
    ) {
      return;
    }

    const prev = this.lastBlock;
    const curr = { x: block.x, z: block.z };
    this.lastBlock = curr;

    this.emitter.dispatchEvent(
      new CustomEvent("step", { detail: { prev, curr } })
    );
  }
}
