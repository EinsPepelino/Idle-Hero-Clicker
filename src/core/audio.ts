/**
 * Kleine Web-Audio-Engine für Chiptune-Sounds und Hintergrundmusik.
 * Läuft in Node/Testumgebungen (ohne AudioContext) gefahrlos als No-op.
 */

let context: AudioContext | null = null;
let sfxGain: GainNode | null = null;
let musicGain: GainNode | null = null;
let musicTimer: number | null = null;
let musicStep = 0;

let desiredMusic = 50;
let desiredSfx = 50;

function ensureContext(): AudioContext | null {
  if (typeof AudioContext === "undefined") return null;

  if (!context) {
    context = new AudioContext();
    sfxGain = context.createGain();
    musicGain = context.createGain();
    sfxGain.connect(context.destination);
    musicGain.connect(context.destination);
    applyVolumes();
  }

  if (context.state === "suspended") {
    void context.resume();
  }

  return context;
}

function applyVolumes(): void {
  if (!musicGain || !sfxGain) return;
  musicGain.gain.value = (desiredMusic / 100) * 0.25;
  sfxGain.gain.value = (desiredSfx / 100) * 0.4;
}

/** Lautstärken (0–100) aus den Einstellungen übernehmen. */
export function setVolumes(music: number, sfx: number): void {
  desiredMusic = music;
  desiredSfx = sfx;
  applyVolumes();
}

interface ToneOptions {
  frequency: number;
  duration: number;
  type?: OscillatorType;
  volume?: number;
  glideTo?: number;
  delay?: number;
  /** Absoluter Startzeitpunkt auf der Audio-Uhr (für Lookahead-Planung). */
  startAt?: number;
  target?: GainNode | null;
}

function playTone(options: ToneOptions): void {
  const ctx = ensureContext();
  const destination = options.target ?? sfxGain;
  if (!ctx || !destination) return;

  const now = options.startAt ?? ctx.currentTime + (options.delay ?? 0);
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = options.type ?? "triangle";
  oscillator.frequency.setValueAtTime(options.frequency, now);
  if (options.glideTo) {
    oscillator.frequency.exponentialRampToValueAtTime(
      options.glideTo,
      now + options.duration,
    );
  }

  // Sanfter Attack statt hartem Anschlag – klingt weniger penetrant.
  const volume = options.volume ?? 0.08;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, now + options.duration);

  oscillator.connect(gain);
  gain.connect(destination);
  oscillator.start(now);
  oscillator.stop(now + options.duration + 0.02);
}

export type SfxName =
  | "click"
  | "crit"
  | "buy"
  | "coin"
  | "boss"
  | "collect"
  | "travel"
  | "hammer"
  | "chest"
  | "ui";

export function playSfx(name: SfxName): void {
  switch (name) {
    case "ui":
      playTone({ frequency: 520, duration: 0.035, volume: 0.03 });
      break;
    case "click":
      playTone({ frequency: 360, duration: 0.05, volume: 0.045 });
      break;
    case "crit":
      playTone({ frequency: 300, glideTo: 720, duration: 0.15, volume: 0.07 });
      playTone({ frequency: 600, glideTo: 1200, duration: 0.12, volume: 0.025, delay: 0.02 });
      break;
    case "buy":
      playTone({ frequency: 523.25, duration: 0.09, volume: 0.045 });
      playTone({ frequency: 659.25, duration: 0.09, volume: 0.045, delay: 0.08 });
      playTone({ frequency: 783.99, duration: 0.16, volume: 0.045, delay: 0.16 });
      break;
    case "coin":
      playTone({ frequency: 987.77, duration: 0.07, type: "sine", volume: 0.05 });
      playTone({ frequency: 1318.51, duration: 0.16, type: "sine", volume: 0.05, delay: 0.07 });
      break;
    case "boss":
      playTone({ frequency: 90, glideTo: 55, duration: 0.6, type: "sine", volume: 0.07 });
      break;
    case "collect":
      playTone({ frequency: 659.25, duration: 0.09, volume: 0.045 });
      playTone({ frequency: 880, duration: 0.18, volume: 0.045, delay: 0.09 });
      break;
    case "travel":
      playTone({ frequency: 220, glideTo: 660, duration: 0.5, volume: 0.055 });
      break;
    case "hammer":
      // Drei Hammerschläge passend zur Schmiede-Animation (0 / 0,32 / 0,78 s)
      for (const delay of [0, 0.32, 0.78]) {
        playTone({ frequency: 170, glideTo: 90, duration: 0.08, type: "square", volume: 0.07, delay });
        playTone({ frequency: 1180, duration: 0.12, type: "sine", volume: 0.035, delay });
      }
      break;
    case "chest":
      // Knarzen, dann funkelndes Öffnen (Deckel öffnet sich bei ~0,9 s)
      playTone({ frequency: 180, glideTo: 340, duration: 0.35, type: "square", volume: 0.03 });
      playTone({ frequency: 659.25, duration: 0.12, type: "sine", volume: 0.045, delay: 0.85 });
      playTone({ frequency: 783.99, duration: 0.12, type: "sine", volume: 0.045, delay: 0.97 });
      playTone({ frequency: 987.77, duration: 0.16, type: "sine", volume: 0.045, delay: 1.09 });
      playTone({ frequency: 1318.51, duration: 0.22, type: "sine", volume: 0.04, delay: 1.25 });
      break;
  }
}

const BASS_NOTES = [110, 110, 146.83, 164.81]; // A2, A2, D3, E3

const MELODY = [
  440, 523.25, 659.25, 523.25,
  440, 392, 523.25, 440,
  349.23, 440, 523.25, 659.25,
  587.33, 523.25, 440, 392,
];

const MUSIC_STEP_SECONDS = 0.23;
const MUSIC_LOOKAHEAD_SECONDS = 0.6;
let nextNoteTime = 0;

/**
 * Lookahead-Scheduler: Noten werden anhand der Audio-Uhr im Voraus geplant.
 * Kurze Main-Thread-Blocker (z. B. Re-Render nach UI-Klicks) verzögern den
 * Timer, aber bereits geplante Noten spielen trotzdem lückenlos weiter.
 */
function scheduleMusic(): void {
  if (!context || !musicGain) return;

  if (nextNoteTime < context.currentTime) {
    nextNoteTime = context.currentTime + 0.05;
  }

  while (nextNoteTime < context.currentTime + MUSIC_LOOKAHEAD_SECONDS) {
    const step = musicStep;
    const at = nextNoteTime;

    playTone({
      frequency: MELODY[step % MELODY.length],
      duration: 0.16,
      type: "triangle",
      volume: 0.035,
      target: musicGain,
      startAt: at,
    });

    if (step % 2 === 0) {
      playTone({
        frequency: BASS_NOTES[Math.floor(step / 8) % BASS_NOTES.length],
        duration: 0.35,
        type: "sine",
        volume: 0.05,
        target: musicGain,
        startAt: at,
      });
    }

    musicStep += 1;
    nextNoteTime += MUSIC_STEP_SECONDS;
  }
}

/** Startet die Chiptune-Hintergrundmusik (Endlosschleife). */
export function startMusic(): void {
  if (musicTimer !== null) return;
  if (!ensureContext()) return;

  nextNoteTime = 0;
  scheduleMusic();
  musicTimer = window.setInterval(scheduleMusic, 50);
}

export function stopMusic(): void {
  if (musicTimer === null) return;
  window.clearInterval(musicTimer);
  musicTimer = null;
}

export function isMusicPlaying(): boolean {
  return musicTimer !== null;
}
