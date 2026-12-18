// Synthesised sound: every flip, hit and chime is WebAudio oscillators and
// filtered noise. No audio files, nothing fetched, mute remembered per visit.

let audioContext = null;
let muted = false;

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }

function ensureContext() {
  if (muted) return null;
  try {
    if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  } catch (error) {
    return null;
  }
}

function tone(frequency, seconds, type, volume, slideTo) {
  const ctx = ensureContext();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type || 'sine';
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
  gain.gain.setValueAtTime(volume || 0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start();
  oscillator.stop(ctx.currentTime + seconds);
}

function noiseBurst(seconds, volume, filterFrequency) {
  const ctx = ensureContext();
  if (!ctx) return;
  const frames = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFrequency || 900;
  const gain = ctx.createGain();
  gain.gain.value = volume || 0.1;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
}

export const sounds = {
  select() { tone(660, 0.07, 'triangle', 0.06); },
  flip() { noiseBurst(0.12, 0.08, 1800); },
  place() { tone(220, 0.14, 'triangle', 0.14, 160); noiseBurst(0.08, 0.05, 500); },
  hit() { noiseBurst(0.16, 0.16, 320); tone(110, 0.16, 'square', 0.07, 70); },
  heroHit() { tone(180, 0.28, 'sawtooth', 0.1, 90); noiseBurst(0.2, 0.12, 260); },
  heal() { tone(523, 0.18, 'sine', 0.09); setTimeout(() => tone(784, 0.24, 'sine', 0.09), 90); },
  shield() { tone(1180, 0.16, 'triangle', 0.1, 880); },
  freeze() { tone(1500, 0.3, 'sine', 0.08, 700); noiseBurst(0.25, 0.05, 3200); },
  resonance() { [440, 554, 659].forEach((note, i) => setTimeout(() => tone(note, 0.22, 'triangle', 0.1), i * 80)); },
  nova() { tone(90, 0.7, 'sawtooth', 0.14, 40); noiseBurst(0.6, 0.18, 700); [880, 1174, 1568].forEach((note, i) => setTimeout(() => tone(note, 0.4, 'sine', 0.08), i * 110)); },
  win() { [523, 659, 784, 1046].forEach((note, i) => setTimeout(() => tone(note, 0.42, 'triangle', 0.12), i * 150)); },
  lose() { [392, 330, 262, 196].forEach((note, i) => setTimeout(() => tone(note, 0.45, 'triangle', 0.11), i * 180)); },
  turn() { tone(392, 0.12, 'triangle', 0.08); setTimeout(() => tone(587, 0.16, 'triangle', 0.08), 100); },
};
