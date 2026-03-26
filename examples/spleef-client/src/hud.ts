export class HUD {
  private overlay: HTMLDivElement;
  private titleCard: HTMLDivElement;
  private counter: HTMLDivElement;
  private onStart: () => void;

  constructor(onStart: () => void) {
    this.onStart = onStart;

    this.overlay = document.createElement("div");
    this.overlay.id = "hud-overlay";

    // Title card
    this.titleCard = document.createElement("div");
    this.titleCard.id = "title-card";
    this.titleCard.innerHTML = `
      <h1 class="title-text">SPLEEF</h1>
      <button id="start-btn">Start</button>
    `;
    this.overlay.appendChild(this.titleCard);

    // Block counter (top-right)
    this.counter = document.createElement("div");
    this.counter.id = "block-counter";
    this.counter.textContent = "0";
    this.counter.style.display = "none";
    this.overlay.appendChild(this.counter);

    document.body.appendChild(this.overlay);

    const btn = this.titleCard.querySelector("#start-btn")!  as HTMLButtonElement;
    btn.addEventListener("click", () => {
      this.hideTitle();
      this.counter.style.display = "block";
      this.onStart();
    });
  }

  setBlocksRemaining(n: number): void {
    this.counter.textContent = String(n);
  }

  showTitle(): void {
    this.titleCard.style.display = "flex";
    this.counter.style.display = "none";
  }

  hideTitle(): void {
    this.titleCard.style.display = "none";
  }

  hide(): void {
    this.overlay.style.display = "none";
  }

  showMessage(text: string): void {
    const msg = document.createElement("div");
    msg.className = "hud-message";
    msg.textContent = text;
    this.overlay.appendChild(msg);
    setTimeout(() => msg.remove(), 3000);
  }
}
