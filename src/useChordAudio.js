/**
 * useChordAudio.js — V2
 *
 * Preloads and plays guitar chord audio files when triggered by right-hand strum gestures.
 */

import { useRef, useEffect, useCallback } from 'react';
import { CHORDS } from './chords';

// Collect all unique audio file paths from the active chords
const ALL_AUDIO_FILES = [...new Set(CHORDS.map((c) => c.audioFile))];

export function useChordAudio() {
  /** Map: audioFile path → HTMLAudioElement */
  const audioMap = useRef({});

  // Pre-create and preload all audio elements on mount
  useEffect(() => {
    ALL_AUDIO_FILES.forEach((path) => {
      const el = new Audio(path);
      el.preload = 'auto';
      el.volume  = 0.85;
      audioMap.current[path] = el;
    });

    return () => {
      Object.values(audioMap.current).forEach((el) => {
        el.pause();
        el.src = '';
      });
    };
  }, []);

  /**
   * Play the chord identified by its audio file path.
   * Stops all other currently-playing elements first.
   *
   * @param {string} audioFile  e.g. '/audio/G-major.mp3'
   */
  const playChord = useCallback((audioFile) => {
    if (!audioFile) return;

    // Stop everything else to prevent overlapping chords
    Object.entries(audioMap.current).forEach(([path, el]) => {
      if (path !== audioFile) {
        el.pause();
        el.currentTime = 0;
      }
    });

    const el = audioMap.current[audioFile];
    if (!el) {
      console.warn(`[useChordAudio] No audio element preloaded for path: ${audioFile}`);
      return;
    }
    
    el.currentTime = 0;
    el.play().catch((err) =>
      console.warn('[useChordAudio] Autoplay blocked:', err.message)
    );
  }, []);

  /**
   * Unlock browser's autoplay policy on all audio elements inside a user gesture.
   */
  const unlockAudio = useCallback(() => {
    Object.values(audioMap.current).forEach((el) => {
      el.play()
        .then(() => {
          el.pause();
          el.currentTime = 0;
        })
        .catch(() => {});
    });
  }, []);

  return { playChord, unlockAudio };
}
