/**
 * generate-audio.mjs  — V2
 *
 * Generates synthesized guitar-like chord WAV files for all 10 chords.
 * Files are saved as .mp3 (WAV data — browsers accept both).
 *
 * Chord frequencies (fundamental Hz of constituent notes):
 *   C Major:  C4, E4, G4, C5
 *   D Major:  D4, F#4, A4, D5
 *   E Major:  E3, G#3, B3, E4
 *   F Major:  F3, A3, C4, F4
 *   G Major:  G3, B3, D4, G4
 *   A Major:  A3, C#4, E4, A4
 *   B Major:  B3, D#4, F#4, B4
 *   A Minor:  A3, C4, E4, A4
 *   D Minor:  D4, F4, A4, D5
 *   E Minor:  E3, G3, B3, E4
 *
 * Run with: node generate-audio.mjs
 */

import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const AUDIO_DIR = join(__dirname, 'public', 'audio');

mkdirSync(AUDIO_DIR, { recursive: true });

// ── Chord definitions ─────────────────────────────────────────────────────────
const CHORDS = {
  'C-major':  [261.63, 329.63, 392.00, 523.25],   // C4, E4, G4, C5
  'D-major':  [293.66, 369.99, 440.00, 587.33],   // D4, F#4, A4, D5
  'E-major':  [164.81, 207.65, 246.94, 329.63],   // E3, G#3, B3, E4
  'F-major':  [174.61, 220.00, 261.63, 349.23],   // F3, A3, C4, F4
  'G-major':  [196.00, 246.94, 293.66, 392.00],   // G3, B3, D4, G4
  'A-major':  [220.00, 277.18, 329.63, 440.00],   // A3, C#4, E4, A4
  'B-major':  [246.94, 311.13, 369.99, 493.88],   // B3, D#4, F#4, B4
  'A-minor':  [220.00, 261.63, 329.63, 440.00],   // A3, C4, E4, A4
  'D-minor':  [293.66, 349.23, 440.00, 587.33],   // D4, F4, A4, D5
  'E-minor':  [164.81, 196.00, 246.94, 329.63],   // E3, G3, B3, E4
};

const SAMPLE_RATE = 44100;
const DURATION    = 1.8;  // seconds — a bit longer for a fuller sound

// ── Synthesis ─────────────────────────────────────────────────────────────────

/**
 * Generate a guitar-pluck simulation using:
 *  - Karplus-Strong-inspired exponential decay
 *  - Multiple harmonics to approximate string timbre
 *  - A brief attack to avoid clicks
 */
function generateChordWav(frequencies) {
  const numSamples = Math.floor(SAMPLE_RATE * DURATION);
  const samples    = new Float32Array(numSamples);

  for (const freq of frequencies) {
    const amp   = 0.22 / frequencies.length;  // normalise
    const decay = 2.8;                         // decay rate

    for (let i = 0; i < numSamples; i++) {
      const t        = i / SAMPLE_RATE;
      const attack   = Math.min(1, t / 0.005);   // 5ms attack ramp
      const envelope = attack * Math.exp(-decay * t);

      // Fundamental + 3 harmonics (plucked string approximation)
      const wave =
        Math.sin(2 * Math.PI * freq * t)       * 0.55 +
        Math.sin(2 * Math.PI * freq * 2 * t)   * 0.25 +
        Math.sin(2 * Math.PI * freq * 3 * t)   * 0.12 +
        Math.sin(2 * Math.PI * freq * 4 * t)   * 0.05 +
        Math.sin(2 * Math.PI * freq * 0.5 * t) * 0.03; // sub-harmonic warmth

      samples[i] += wave * envelope * amp;
    }
  }

  // Soft clip to prevent harsh clipping (tanh curve)
  for (let i = 0; i < numSamples; i++) {
    samples[i] = Math.tanh(samples[i] * 1.5) * 0.9;
  }

  return samplesToWav(samples, SAMPLE_RATE);
}

/**
 * Encode Float32 PCM samples into a standard WAV buffer (16-bit mono).
 */
function samplesToWav(samples, sampleRate) {
  const numSamples    = samples.length;
  const numChannels   = 1;
  const bitsPerSample = 16;
  const byteRate      = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign    = numChannels * (bitsPerSample / 8);
  const dataSize      = numSamples * blockAlign;
  const buffer        = Buffer.alloc(44 + dataSize);

  // RIFF header
  buffer.write('RIFF', 0, 'ascii');
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8, 'ascii');

  // fmt chunk
  buffer.write('fmt ', 12, 'ascii');
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);              // PCM
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);

  // data chunk
  buffer.write('data', 36, 'ascii');
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const val = Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767);
    buffer.writeInt16LE(val, 44 + i * 2);
  }

  return buffer;
}

// ── Generate all 10 chord files ───────────────────────────────────────────────
console.log('Generating chord audio files…\n');

for (const [name, freqs] of Object.entries(CHORDS)) {
  const wav  = generateChordWav(freqs);
  const path = join(AUDIO_DIR, `${name}.mp3`);
  writeFileSync(path, wav);
  const kb = (wav.length / 1024).toFixed(1);
  console.log(`  ✓  ${name}.mp3  (${kb} KB)  —  ${freqs.map(f => f.toFixed(1) + 'Hz').join(', ')}`);
}

console.log(`\nDone! ${Object.keys(CHORDS).length} files saved to public/audio/`);
console.log('Note: WAV data encoded as .mp3 — browsers play both transparently.');
console.log('Replace with real guitar recordings for production use.\n');
