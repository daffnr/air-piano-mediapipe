/**
 * chords.js
 *
 * Single source of truth for the active chords used in Air Guitar V2:
 *  - C Major, D Major, E Major, F Major, G Major, A Major
 */

/**
 * @typedef {Object} ChordDef
 * @property {string} id        Short identifier   e.g. 'Am'
 * @property {string} label     Full display name  e.g. 'A Minor'
 * @property {string} color     Accent hex colour
 * @property {string} audioFile Path under /public/audio/
 */

/** @type {ChordDef[]} The 6 active chords in V2. */
export const CHORDS = [
  // LEFT HAND: Major Chords
  { id: 'C', label: 'C Major', color: '#22c55e', audioFile: '/audio/C-major.mp3' },
  { id: 'D', label: 'D Major', color: '#f97316', audioFile: '/audio/D-major.mp3' },
  { id: 'E', label: 'E Major', color: '#8b5cf6', audioFile: '/audio/E-major.mp3' },
  { id: 'F', label: 'F Major', color: '#06b6d4', audioFile: '/audio/F-major.mp3' },
  { id: 'G', label: 'G Major', color: '#3b82f6', audioFile: '/audio/G-major.mp3' },

  // RIGHT HAND: Additional Chords
  { id: 'A', label: 'A Major', color: '#14b8a6', audioFile: '/audio/A-major.mp3' },
  { id: 'Am', label: 'A Minor', color: '#ec4899', audioFile: '/audio/A-minor.mp3' },
  { id: 'Dm', label: 'D Minor', color: '#eab308', audioFile: '/audio/D-minor.mp3' },
  { id: 'Em', label: 'E Minor', color: '#ef4444', audioFile: '/audio/E-minor.mp3' },
  { id: 'B', label: 'B Major', color: '#a855f7', audioFile: '/audio/B-major.mp3' },
];

/** Quick lookup by chord id. */
export const CHORD_BY_ID = Object.fromEntries(CHORDS.map((c) => [c.id, c]));
