// Original 12-second cue. Stereo floating point, 48 kHz, sent to standard output.
const rate = 48000,
  length = 12 * rate
const samples = new Float32Array(length * 2)
const tau = Math.PI * 2
function note(midi, at, level, pan, pad = false) {
  const pitch = 440 * 2 ** ((midi - 69) / 12)
  const start = Math.floor(at * rate)
  for (let i = start; i < length && i < start + 4 * rate; i++) {
    const t = (i - start) / rate
    const phase = t * pitch * tau
    const envelope = pad
      ? (1 - Math.exp(-2.1 * t)) * Math.exp(-0.75 * t)
      : (1 - Math.exp(-86 * t)) * Math.exp(-2.2 * t)
    const wave = pad
      ? Math.sin(phase) + 0.48 * Math.sin(phase * 1.003) + 0.18 * Math.sin(2 * phase)
      : Math.sin(phase + 0.47 * Math.sin(phase * 2.005) * Math.exp(-4 * t)) + 0.18 * Math.sin(3.01 * phase)
    samples[2 * i] += wave * level * envelope * (1 - pan)
    samples[2 * i + 1] += wave * level * envelope * (1 + pan)
  }
}
const chords = [
  [38, 45, 54, 61, 64],
  [35, 42, 54, 57, 62],
  [31, 38, 50, 57, 59],
  [33, 40, 52, 57, 62],
  [38, 45, 54, 61, 66],
]
const melody = [
  [0.35, 78],
  [1.55, 81],
  [2.4, 85],
  [3.0, 81],
  [3.9, 76],
  [4.8, 78],
  [5.25, 81],
  [5.7, 83],
  [6.6, 78],
  [7.2, 76],
  [8.1, 81],
  [9.6, 86],
]
chords.forEach((chord, i) =>
  chord.forEach((n, j) => note(n, i * 2.4 + 0.036 * j, j < 2 ? 0.15 : 0.076, 0.28 * Math.sin(j * 5), true)),
)
melody.forEach(([t, n], i) => note(n, t, 0.093, Math.sin(i * 3.5) * 0.35))
for (let i = 0; i < length; i++) {
  const gain = Math.min(1, i / rate, (length - 1 - i) / (rate * 1.3))
  for (let ch = 0; ch < 2; ch++) {
    const j = 2 * i + ch
    const delay = (ch ? 16800 : 20760) * 2
    if (j >= delay) samples[j] += 0.32 * samples[j - delay]
    samples[j] = gain * Math.tanh(samples[j] * 1.8)
  }
}
process.stdout.write(Buffer.from(samples.buffer))
