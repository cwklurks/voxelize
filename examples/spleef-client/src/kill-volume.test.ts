import { describe, it, expect, vi, beforeEach } from "vitest";
import { KillVolume } from "./kill-volume";
import { BlockRemover } from "./block-remover";
import { PLATFORM } from "./platform";

function makeRemover() {
  const setBlock = vi.fn();
  const getBlock = vi.fn().mockReturnValue(1);
  return new BlockRemover(setBlock, getBlock);
}

describe("KillVolume", () => {
  let teleport: ReturnType<typeof vi.fn>;
  let setBlock: ReturnType<typeof vi.fn>;
  let remover: BlockRemover;
  let currentY: number;

  beforeEach(() => {
    teleport = vi.fn();
    setBlock = vi.fn();
    remover = makeRemover();
    currentY = 50;
    vi.spyOn(Date, "now").mockReturnValue(0);
  });

  it("does not trigger when above threshold", () => {
    currentY = 35;
    const kv = new KillVolume(() => currentY, teleport, setBlock, 1, remover);
    kv.update();
    expect(teleport).not.toHaveBeenCalled();
  });

  it("triggers respawn when below threshold (Y < 30)", () => {
    currentY = 29;
    const kv = new KillVolume(() => currentY, teleport, setBlock, 1, remover);
    kv.update();
    expect(teleport).toHaveBeenCalledWith(0, PLATFORM.spawnY, 0);
  });

  it("clears the block remover queue on respawn", () => {
    currentY = 10;
    const clearSpy = vi.spyOn(remover, "clear");
    const kv = new KillVolume(() => currentY, teleport, setBlock, 1, remover);
    kv.update();
    expect(clearSpy).toHaveBeenCalled();
  });

  it("regenerates the platform on respawn", () => {
    currentY = 10;
    const kv = new KillVolume(() => currentY, teleport, setBlock, 42, remover);
    kv.update();
    expect(setBlock).toHaveBeenCalled();
    // All calls should use stoneId 42
    for (const call of setBlock.mock.calls) {
      expect(call[3]).toBe(42);
    }
  });

  it("respawn cooldown prevents double-trigger", () => {
    currentY = 10;
    const nowMock = vi.spyOn(Date, "now");
    nowMock.mockReturnValue(1000);

    const kv = new KillVolume(() => currentY, teleport, setBlock, 1, remover);
    kv.update();
    expect(teleport).toHaveBeenCalledTimes(1);

    // 500ms later — still in cooldown
    nowMock.mockReturnValue(1500);
    kv.update();
    expect(teleport).toHaveBeenCalledTimes(1);

    // 2001ms later — cooldown expired
    nowMock.mockReturnValue(3001);
    kv.update();
    expect(teleport).toHaveBeenCalledTimes(2);
  });

  it("Y exactly at threshold (30) does not trigger", () => {
    currentY = 30;
    const kv = new KillVolume(() => currentY, teleport, setBlock, 1, remover);
    kv.update();
    expect(teleport).not.toHaveBeenCalled();
  });

  it("calls onFell instead of regenerating when callback is set", () => {
    const getY = vi.fn(() => 10);
    const teleport = vi.fn();
    const setBlock = vi.fn();
    const remover = { clear: vi.fn() } as unknown as BlockRemover;
    const onFell = vi.fn();

    const kv = new KillVolume(getY, teleport, setBlock, 1, remover);
    kv.onFell = onFell;
    kv.update();

    expect(onFell).toHaveBeenCalledTimes(1);
    expect(teleport).toHaveBeenCalledWith(0, 70, 0);
    expect(remover.clear).toHaveBeenCalled();
    // setBlock should NOT have been called (no platform regeneration)
    expect(setBlock).not.toHaveBeenCalled();
  });

  it("still regenerates when onFell is not set", () => {
    const getY = vi.fn(() => 10);
    const teleport = vi.fn();
    const setBlock = vi.fn();
    const remover = { clear: vi.fn() } as unknown as BlockRemover;

    const kv = new KillVolume(getY, teleport, setBlock, 1, remover);
    kv.update();

    // setBlock SHOULD have been called (platform regeneration)
    expect(setBlock).toHaveBeenCalled();
  });
});
