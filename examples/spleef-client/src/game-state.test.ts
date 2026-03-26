import { describe, it, expect, vi } from "vitest";
import { GameState } from "./game-state";

describe("GameState", () => {
  it("starts in lobby phase with no players", () => {
    const gs = new GameState("my-id");
    expect(gs.phase).toBe("lobby");
    expect(gs.round).toBe(0);
    expect(gs.players).toEqual([]);
    expect(gs.winner).toBe(null);
  });

  it("transitions to playing on round-start", () => {
    const gs = new GameState("my-id");
    gs.handleRoundStart({ round: 1 });
    expect(gs.phase).toBe("playing");
    expect(gs.round).toBe(1);
    expect(gs.winner).toBe(null);
  });

  it("transitions to eliminated when my id is eliminated", () => {
    const gs = new GameState("my-id");
    gs.handleRoundStart({ round: 1 });
    gs.handleEliminated({ id: "my-id", username: "me" });
    expect(gs.phase).toBe("eliminated");
  });

  it("stays playing when another player is eliminated", () => {
    const gs = new GameState("my-id");
    gs.handleRoundStart({ round: 1 });
    gs.handleEliminated({ id: "other-id", username: "other" });
    expect(gs.phase).toBe("playing");
  });

  it("marks eliminated player as not alive in players list", () => {
    const gs = new GameState("my-id");
    gs.handlePlayers([
      { id: "my-id", username: "me", score: 0, alive: true },
      { id: "other", username: "them", score: 0, alive: true },
    ]);
    gs.handleRoundStart({ round: 1 });
    gs.handleEliminated({ id: "other", username: "them" });
    const other = gs.players.find((p) => p.id === "other");
    expect(other?.alive).toBe(false);
  });

  it("transitions to round-over from playing", () => {
    const gs = new GameState("my-id");
    gs.handleRoundStart({ round: 1 });
    gs.handleRoundOver({
      winner_id: "my-id",
      winner: "me",
      round: 1,
      scores: [{ id: "my-id", username: "me", score: 1, alive: true }],
    });
    expect(gs.phase).toBe("round-over");
    expect(gs.winner).toBe("me");
  });

  it("transitions to round-over from eliminated", () => {
    const gs = new GameState("my-id");
    gs.handleRoundStart({ round: 1 });
    gs.handleEliminated({ id: "my-id", username: "me" });
    gs.handleRoundOver({
      winner_id: "other",
      winner: "them",
      round: 1,
      scores: [],
    });
    expect(gs.phase).toBe("round-over");
    expect(gs.winner).toBe("them");
  });

  it("handles draw (no winner)", () => {
    const gs = new GameState("my-id");
    gs.handleRoundStart({ round: 1 });
    gs.handleRoundOver({
      winner_id: null,
      winner: null,
      round: 1,
      scores: [],
    });
    expect(gs.phase).toBe("round-over");
    expect(gs.winner).toBe(null);
  });

  it("transitions from round-over back to playing on next round", () => {
    const gs = new GameState("my-id");
    gs.handleRoundStart({ round: 1 });
    gs.handleRoundOver({
      winner_id: "my-id",
      winner: "me",
      round: 1,
      scores: [],
    });
    gs.handleRoundStart({ round: 2 });
    expect(gs.phase).toBe("playing");
    expect(gs.round).toBe(2);
    expect(gs.winner).toBe(null);
  });

  it("updates players list on players event", () => {
    const gs = new GameState("my-id");
    gs.handlePlayers([
      { id: "a", username: "Alice", score: 3, alive: true },
      { id: "b", username: "Bob", score: 1, alive: false },
    ]);
    expect(gs.players).toHaveLength(2);
    expect(gs.players[0].username).toBe("Alice");
  });

  it("updates players from round-over scores", () => {
    const gs = new GameState("my-id");
    gs.handleRoundStart({ round: 1 });
    gs.handleRoundOver({
      winner_id: "a",
      winner: "Alice",
      round: 1,
      scores: [{ id: "a", username: "Alice", score: 1, alive: true }],
    });
    expect(gs.players).toHaveLength(1);
    expect(gs.players[0].score).toBe(1);
  });

  it("isPlaying returns true only in playing phase", () => {
    const gs = new GameState("my-id");
    expect(gs.isPlaying).toBe(false);
    gs.handleRoundStart({ round: 1 });
    expect(gs.isPlaying).toBe(true);
    gs.handleEliminated({ id: "my-id", username: "me" });
    expect(gs.isPlaying).toBe(false);
  });

  it("fires onPhaseChange callback on transitions", () => {
    const gs = new GameState("my-id");
    const fn = vi.fn();
    gs.onPhaseChange = fn;
    gs.handleRoundStart({ round: 1 });
    expect(fn).toHaveBeenCalledWith("playing");
    gs.handleEliminated({ id: "my-id", username: "me" });
    expect(fn).toHaveBeenCalledWith("eliminated");
  });

  it("fires onPlayersChange callback when players update", () => {
    const gs = new GameState("my-id");
    const fn = vi.fn();
    gs.onPlayersChange = fn;
    gs.handlePlayers([{ id: "a", username: "A", score: 0, alive: true }]);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
