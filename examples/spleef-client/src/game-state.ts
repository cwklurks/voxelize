export type RoundPhase = "lobby" | "playing" | "eliminated" | "round-over";

export interface PlayerInfo {
  id: string;
  username: string;
  score: number;
  alive: boolean;
}

export class GameState {
  phase: RoundPhase = "lobby";
  round = 0;
  players: PlayerInfo[] = [];
  winner: string | null = null;
  private myId: string;

  onPhaseChange: ((phase: RoundPhase) => void) | null = null;
  onPlayersChange: ((players: PlayerInfo[]) => void) | null = null;

  constructor(myId: string) {
    this.myId = myId;
  }

  get isPlaying(): boolean {
    return this.phase === "playing";
  }

  handleRoundStart(data: { round: number }): void {
    this.round = data.round;
    this.winner = null;
    this.setPhase("playing");
  }

  handleEliminated(data: { id: string; username: string }): void {
    if (data.id === this.myId) {
      this.setPhase("eliminated");
    }
    this.players = this.players.map((p) =>
      p.id === data.id ? { ...p, alive: false } : p
    );
    this.onPlayersChange?.(this.players);
  }

  handleRoundOver(data: {
    winner_id: string | null;
    winner: string | null;
    round: number;
    scores: PlayerInfo[];
  }): void {
    this.winner = data.winner;
    if (data.scores.length > 0) {
      this.players = data.scores;
      this.onPlayersChange?.(this.players);
    }
    this.setPhase("round-over");
  }

  handlePlayers(players: PlayerInfo[]): void {
    this.players = players;
    this.onPlayersChange?.(this.players);
  }

  private setPhase(phase: RoundPhase): void {
    this.phase = phase;
    this.onPhaseChange?.(phase);
  }
}
