export type TickHandler = (deltaSeconds: number) => void;

/**
 * Startet den Spiel-Loop über requestAnimationFrame.
 * Gibt eine Funktion zurück, die den Loop stoppt.
 */
export function startTick(handler: TickHandler): () => void {
  let last = performance.now();
  let running = true;

  const frame = (now: number): void => {
    if (!running) return;
    // Delta deckeln, damit ein Tab-Wechsel keine Riesen-Sprünge erzeugt.
    const delta = Math.min((now - last) / 1000, 0.1);
    last = now;
    handler(delta);
    requestAnimationFrame(frame);
  };

  requestAnimationFrame(frame);

  return () => {
    running = false;
  };
}
