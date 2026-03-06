import { describe, it, expect, vi } from "vitest";
import { BlockRemover } from "./block-remover";

describe("BlockRemover", () => {
  function setup(delay = 300) {
    const setBlock = vi.fn();
    const getBlock = vi.fn().mockReturnValue(1); // non-air by default
    const remover = new BlockRemover(setBlock, getBlock, delay);
    return { setBlock, getBlock, remover };
  }

  it("does not remove block before delay elapses", () => {
    const { setBlock, remover } = setup();
    remover.schedule(5, 64, 10);
    remover.update(299);
    expect(setBlock).not.toHaveBeenCalled();
  });

  it("removes block when delay elapses exactly", () => {
    const { setBlock, remover } = setup();
    remover.schedule(5, 64, 10);
    remover.update(300);
    expect(setBlock).toHaveBeenCalledWith(5, 64, 10, 0);
    expect(setBlock).toHaveBeenCalledTimes(1);
  });

  it("removes block when accumulated dt exceeds delay", () => {
    const { setBlock, remover } = setup();
    remover.schedule(5, 64, 10);
    remover.update(150);
    remover.update(160);
    expect(setBlock).toHaveBeenCalledWith(5, 64, 10, 0);
    expect(setBlock).toHaveBeenCalledTimes(1);
  });

  it("does not double-queue the same block", () => {
    const { setBlock, remover } = setup();
    remover.schedule(5, 64, 10);
    remover.schedule(5, 64, 10);
    remover.update(300);
    expect(setBlock).toHaveBeenCalledTimes(1);
  });

  it("skips scheduling air blocks (id=0)", () => {
    const { setBlock, getBlock, remover } = setup();
    getBlock.mockReturnValue(0);
    remover.schedule(5, 64, 10);
    remover.update(300);
    expect(setBlock).not.toHaveBeenCalled();
  });

  it("handles multiple blocks independently", () => {
    const { setBlock, remover } = setup();
    remover.schedule(0, 64, 0);
    remover.update(100);
    remover.schedule(1, 64, 1);
    remover.update(200); // first block at 300ms total, second at 200ms
    expect(setBlock).toHaveBeenCalledWith(0, 64, 0, 0);
    expect(setBlock).toHaveBeenCalledTimes(1);
    remover.update(100); // second block at 300ms
    expect(setBlock).toHaveBeenCalledWith(1, 64, 1, 0);
    expect(setBlock).toHaveBeenCalledTimes(2);
  });

  it("clear() cancels pending removals without calling setBlock", () => {
    const { setBlock, remover } = setup();
    remover.schedule(5, 64, 10);
    remover.update(150);
    remover.clear();
    remover.update(200);
    expect(setBlock).not.toHaveBeenCalled();
  });
});
