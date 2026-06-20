const audioCtx = typeof window !== 'undefined' ? new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)() : null;

function playTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume = 0.15) {
  if (!audioCtx) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

export function playCompleteSound() {
  playTone(523.25, 0.1, 'sine', 0.12);
  setTimeout(() => playTone(659.25, 0.1, 'sine', 0.12), 80);
  setTimeout(() => playTone(783.99, 0.15, 'sine', 0.12), 160);
}

export function playUndoSound() {
  playTone(440, 0.15, 'sine', 0.08);
}

export function playSidebarSound() {
  playTone(392, 0.08, 'sine', 0.06);
  setTimeout(() => playTone(523.25, 0.08, 'sine', 0.06), 60);
}

export function playAchievementSound() {
  playTone(523.25, 0.12, 'sine', 0.15);
  setTimeout(() => playTone(659.25, 0.12, 'sine', 0.15), 100);
  setTimeout(() => playTone(783.99, 0.12, 'sine', 0.15), 200);
  setTimeout(() => playTone(1046.5, 0.2, 'sine', 0.15), 300);
}

export function playSpaceModeSound() {
  playTone(261.63, 0.3, 'sine', 0.1);
  setTimeout(() => playTone(329.63, 0.3, 'sine', 0.1), 200);
  setTimeout(() => playTone(392, 0.3, 'sine', 0.1), 400);
  setTimeout(() => playTone(523.25, 0.5, 'triangle', 0.1), 600);
}
