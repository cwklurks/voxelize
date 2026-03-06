import { describe, it, expect, vi } from "vitest";
import {
  PLATFORM,
  worldToBlock,
  isOnPlatform,
  isInKillVolume,
  regeneratePlatform,
} from "./platform";

describe("worldToBlock", () => {
  it("floors positive fractional coords and subtracts 1 from y", () => {
    expect(worldToBlock(1.9, 65.0, -0.1)).toEqual({ x: 1, y: 64, z: -1 });
  });

  it("handles integer coords", () => {
    expect(worldToBlock(0, 65, 0)).toEqual({ x: 0, y: 64, z: 0 });
  });

  it("handles negative coords", () => {
    expect(worldToBlock(-3.5, 62.9, -10.01)).toEqual({
      x: -4,
      y: 61,
      z: -11,
    });
  });
});

describe("isOnPlatform", () => {
  it("returns true at corners", () => {
    expect(isOnPlatform(PLATFORM.minX, PLATFORM.minZ)).toBe(true);
    expect(isOnPlatform(PLATFORM.maxX, PLATFORM.maxZ)).toBe(true);
    expect(isOnPlatform(25, 25)).toBe(true);
  });

  it("returns true at origin", () => {
    expect(isOnPlatform(0, 0)).toBe(true);
  });

  it("returns false outside bounds", () => {
    expect(isOnPlatform(26, 0)).toBe(false);
    expect(isOnPlatform(0, 26)).toBe(false);
    expect(isOnPlatform(-26, 0)).toBe(false);
    expect(isOnPlatform(0, -26)).toBe(false);
  });
});

describe("isInKillVolume", () => {
  it("returns true below threshold", () => {
    expect(isInKillVolume(29)).toBe(true);
  });

  it("returns false at threshold", () => {
    expect(isInKillVolume(30)).toBe(false);
  });

  it("returns false above threshold", () => {
    expect(isInKillVolume(65)).toBe(false);
  });

  it("supports custom threshold", () => {
    expect(isInKillVolume(49, 50)).toBe(true);
    expect(isInKillVolume(50, 50)).toBe(false);
  });
});

describe("regeneratePlatform", () => {
  it("calls setBlock exactly 10000 times (50*50*4)", () => {
    const setBlock = vi.fn();
    regeneratePlatform(setBlock, 1);
    expect(setBlock).toHaveBeenCalledTimes(10000);
  });

  it("passes the correct stoneId", () => {
    const setBlock = vi.fn();
    regeneratePlatform(setBlock, 42);
    expect(setBlock.mock.calls[0][3]).toBe(42);
  });

  it("fills the correct y range", () => {
    const setBlock = vi.fn();
    regeneratePlatform(setBlock, 1);
    const yValues = new Set(setBlock.mock.calls.map((c: number[]) => c[1]));
    expect(yValues).toEqual(new Set([61, 62, 63, 64]));
  });
});
