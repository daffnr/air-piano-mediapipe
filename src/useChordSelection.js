/**
 * useChordSelection.js
 *
 * Handles dual-hand finger-count chord selection.
 * Maps:
 *   Left Hand (Major): 1 -> C, 2 -> D, 3 -> E, 4 -> F, 5 -> G
 *   Right Hand (Additional): 1 -> A, 2 -> Am, 3 -> Dm, 4 -> Em, 5 -> B
 *
 * Applies a 300ms stability lock per hand.
 * Prioritizes the most recently changed valid chord when both hands are visible.
 */

import { useState, useEffect, useRef } from 'react';
import { CHORD_BY_ID } from './chords';

function dist3d(a, b) {
  if (!a || !b) return 0;
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = (a.z ?? 0) - (b.z ?? 0);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

// 300ms stability lock
const DWELL_MS = 300;

// Chord maps based on finger count
const LEFT_CHORD_MAP = {
  1: 'C',
  2: 'D',
  3: 'E',
  4: 'F',
  5: 'G',
};

const RIGHT_CHORD_MAP = {
  1: 'A',
  2: 'Am',
  3: 'Dm',
  4: 'Em',
  5: 'B',
};

function getFingerCount(lm) {
  if (!lm || lm.length < 21) return 0;

  // Four fingers: tip is further from the wrist than the PIP joint
  const indexExtended  = dist3d(lm[8], lm[0]) > dist3d(lm[6], lm[0]) * 1.05;
  const middleExtended = dist3d(lm[12], lm[0]) > dist3d(lm[10], lm[0]) * 1.05;
  const ringExtended   = dist3d(lm[16], lm[0]) > dist3d(lm[14], lm[0]) * 1.05;
  const pinkyExtended  = dist3d(lm[20], lm[0]) > dist3d(lm[18], lm[0]) * 1.05;

  // Thumb: tip is further from index base (5) and thumb base (2) than IP joint (3)
  const thumbExtended =
    dist3d(lm[4], lm[5]) > dist3d(lm[3], lm[5]) * 1.05 &&
    dist3d(lm[4], lm[2]) > dist3d(lm[3], lm[2]) * 1.1;

  let count = 0;
  if (thumbExtended) count++;
  if (indexExtended) count++;
  if (middleExtended) count++;
  if (ringExtended) count++;
  if (pinkyExtended) count++;

  return count;
}

export function useChordSelection(leftLandmarks, rightLandmarks) {
  const [selectedChord, setSelectedChord] = useState(null);
  const [detectedHand, setDetectedHand] = useState(null); // 'Left Hand' | 'Right Hand' | null
  const [fingerCount, setFingerCount] = useState(0);

  // Left hand stability refs
  const leftPendingCountRef = useRef(null);
  const leftDwellStartRef = useRef(null);
  const leftStableCountRef = useRef(null);
  const leftLastChangeTimeRef = useRef(0);

  // Right hand stability refs
  const rightPendingCountRef = useRef(null);
  const rightDwellStartRef = useRef(null);
  const rightStableCountRef = useRef(null);
  const rightLastChangeTimeRef = useRef(0);

  useEffect(() => {
    const now = Date.now();

    // ── 1. Process Left Hand ────────────────────────────────────────────────
    if (leftLandmarks && leftLandmarks.length >= 21) {
      const count = getFingerCount(leftLandmarks);
      if (count >= 1 && count <= 5) {
        if (leftPendingCountRef.current === count) {
          const elapsed = now - leftDwellStartRef.current;
          if (elapsed >= DWELL_MS) {
            if (leftStableCountRef.current !== count) {
              leftStableCountRef.current = count;
              leftLastChangeTimeRef.current = now;
            }
          }
        } else {
          leftPendingCountRef.current = count;
          leftDwellStartRef.current = now;
        }
      } else {
        // Count is 0 (or invalid), reset pending
        leftPendingCountRef.current = null;
        leftDwellStartRef.current = null;
        leftStableCountRef.current = null;
      }
    } else {
      // Left hand not detected
      leftPendingCountRef.current = null;
      leftDwellStartRef.current = null;
      leftStableCountRef.current = null;
    }

    // ── 2. Process Right Hand ───────────────────────────────────────────────
    if (rightLandmarks && rightLandmarks.length >= 21) {
      const count = getFingerCount(rightLandmarks);
      if (count >= 1 && count <= 5) {
        if (rightPendingCountRef.current === count) {
          const elapsed = now - rightDwellStartRef.current;
          if (elapsed >= DWELL_MS) {
            if (rightStableCountRef.current !== count) {
              rightStableCountRef.current = count;
              rightLastChangeTimeRef.current = now;
            }
          }
        } else {
          rightPendingCountRef.current = count;
          rightDwellStartRef.current = now;
        }
      } else {
        // Count is 0 (or invalid), reset pending
        rightPendingCountRef.current = null;
        rightDwellStartRef.current = null;
        rightStableCountRef.current = null;
      }
    } else {
      // Right hand not detected
      rightPendingCountRef.current = null;
      rightDwellStartRef.current = null;
      rightStableCountRef.current = null;
    }

    // ── 3. Dual-Hand Chord Selection & Prioritization ───────────────────────
    const leftStable = leftStableCountRef.current;
    const rightStable = rightStableCountRef.current;

    let targetChordId = null;
    let targetHand = null;
    let targetCount = 0;

    if (leftStable && rightStable) {
      // Both hands have stable chords: prioritize the most recently changed one
      if (leftLastChangeTimeRef.current >= rightLastChangeTimeRef.current) {
        targetChordId = LEFT_CHORD_MAP[leftStable];
        targetHand = 'Left Hand';
        targetCount = leftStable;
      } else {
        targetChordId = RIGHT_CHORD_MAP[rightStable];
        targetHand = 'Right Hand';
        targetCount = rightStable;
      }
    } else if (leftStable) {
      targetChordId = LEFT_CHORD_MAP[leftStable];
      targetHand = 'Left Hand';
      targetCount = leftStable;
    } else if (rightStable) {
      targetChordId = RIGHT_CHORD_MAP[rightStable];
      targetHand = 'Right Hand';
      targetCount = rightStable;
    }

    if (targetChordId) {
      const chord = CHORD_BY_ID[targetChordId];
      if (chord) {
        setSelectedChord(chord);
        setDetectedHand(targetHand);
        setFingerCount(targetCount);
      }
    }
  }, [leftLandmarks, rightLandmarks]);

  return { selectedChord, detectedHand, fingerCount };
}
