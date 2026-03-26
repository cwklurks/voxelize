import type { PlayerInfo } from "./game-state";

export class Scoreboard {
  private container: HTMLDivElement;

  constructor() {
    this.container = document.createElement("div");
    this.container.id = "scoreboard";
    this.container.style.display = "none";
    document.body.appendChild(this.container);
  }

  update(players: PlayerInfo[]): void {
    const sorted = [...players].sort((a, b) => b.score - a.score);
    this.container.innerHTML = sorted
      .map(
        (p) =>
          `<div class="scoreboard-row${p.alive ? "" : " eliminated"}">
            <span class="player-name">${this.escapeHtml(p.username)}</span>
            <span class="player-score">${p.score}</span>
          </div>`
      )
      .join("");
  }

  show(): void {
    this.container.style.display = "block";
  }

  hide(): void {
    this.container.style.display = "none";
  }

  private escapeHtml(str: string): string {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }
}
