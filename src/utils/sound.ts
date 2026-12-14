let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainValue = 0.08,
  delay = 0
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainValue, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

export function playMoveSound(player: 'X' | 'O', enabled: boolean): void {
  if (!enabled) return;
  if (player === 'X') {
    playTone(540, 0.1, 'triangle', 0.07);
  } else {
    playTone(410, 0.11, 'sine', 0.07);
  }
}

export function playWinSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 0.14, 'triangle', 0.08, 0);
  playTone(659.25, 0.14, 'triangle', 0.08, 0.09);
  playTone(783.99, 0.18, 'triangle', 0.09, 0.18);
  playTone(1046.5, 0.3, 'sine', 0.09, 0.27);
}

export function playLoseSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(360, 0.15, 'sine', 0.07, 0);
  playTone(280, 0.22, 'sine', 0.07, 0.12);
}

export function playDrawSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(440, 0.12, 'sine', 0.06, 0);
  playTone(440, 0.14, 'sine', 0.05, 0.13);
}

export function playClickSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(620, 0.05, 'sine', 0.04);
}
