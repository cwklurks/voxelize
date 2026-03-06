import { describe, it, expect, vi } from "vitest";
import { StepTracker } from "./step-tracker";

function makePosition(x: number, y: number, z: number) {
  return { x, y, z };
}

describe("StepTracker", () => {
  it("fires step event when player moves to a new block", () => {
    let pos = makePosition(0.5, 65, 0.5);
    const emitter = new EventTarget();
    const tracker = new StepTracker(() => pos, emitter);

    const handler = vi.fn();
    emitter.addEventListener("step", handler);

    tracker.update();
    expect(handler).toHaveBeenCalledTimes(1);

    pos = makePosition(1.5, 65, 0.5);
    tracker.update();
    expect(handler).toHaveBeenCalledTimes(2);
    const detail = (handler.mock.calls[1][0] as CustomEvent).detail;
    expect(detail.prev).toEqual({ x: 0, z: 0 });
    expect(detail.curr).toEqual({ x: 1, z: 0 });
  });

  it("does not fire when standing on the same block", () => {
    const pos = makePosition(0.5, 65, 0.5);
    const emitter = new EventTarget();
    const tracker = new StepTracker(() => pos, emitter);

    const handler = vi.fn();
    emitter.addEventListener("step", handler);

    tracker.update();
    expect(handler).toHaveBeenCalledTimes(1); // initial step

    tracker.update();
    tracker.update();
    expect(handler).toHaveBeenCalledTimes(1); // no new events
  });

  it("does not fire when player is off platform", () => {
    const pos = makePosition(100, 65, 100);
    const emitter = new EventTarget();
    const tracker = new StepTracker(() => pos, emitter);

    const handler = vi.fn();
    emitter.addEventListener("step", handler);

    tracker.update();
    expect(handler).not.toHaveBeenCalled();
  });

  it("fires again after returning to platform from off-platform", () => {
    let pos = makePosition(0.5, 65, 0.5);
    const emitter = new EventTarget();
    const tracker = new StepTracker(() => pos, emitter);

    const handler = vi.fn();
    emitter.addEventListener("step", handler);

    tracker.update(); // on platform
    expect(handler).toHaveBeenCalledTimes(1);

    pos = makePosition(100, 65, 100); // off platform
    tracker.update();
    expect(handler).toHaveBeenCalledTimes(1);

    pos = makePosition(0.5, 65, 0.5); // back on platform
    tracker.update();
    expect(handler).toHaveBeenCalledTimes(2);
  });

  it("provides prev as null on first step", () => {
    const pos = makePosition(0.5, 65, 0.5);
    const emitter = new EventTarget();
    const tracker = new StepTracker(() => pos, emitter);

    const handler = vi.fn();
    emitter.addEventListener("step", handler);

    tracker.update();
    const detail = (handler.mock.calls[0][0] as CustomEvent).detail;
    expect(detail.prev).toBeNull();
    expect(detail.curr).toEqual({ x: 0, z: 0 });
  });
});
