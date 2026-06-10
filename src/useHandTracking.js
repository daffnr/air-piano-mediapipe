/**
 * useHandTracking.js — V2 (Simplified)
 *
 * Sole responsibilities:
 *  1. Load MediaPipe Hands from CDN
 *  2. Manage webcam stream
 *  3. Draw mirrored video frame on canvas
 *  4. Draw hand skeletons (Left = Green, Right = Blue)
 *  5. Expose raw landmarks for useChordSelection and useStrumming
 */

import { useRef, useState, useCallback, useEffect } from 'react';

// Skeleton colours
const COLOR_LEFT_CONN      = 'rgba(34,197,94,0.6)';
const COLOR_LEFT_LANDMARK  = 'rgba(34,197,94,1)';
const COLOR_RIGHT_CONN     = 'rgba(59,130,246,0.6)';
const COLOR_RIGHT_LANDMARK = 'rgba(59,130,246,1)';

let _mpLoaded = false;
let _mpLoadPromise = null;

function loadMediaPipe() {
  if (_mpLoaded) return Promise.resolve();
  if (_mpLoadPromise) return _mpLoadPromise;

  _mpLoadPromise = new Promise((resolve, reject) => {
    const scripts = [
      'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js',
      'https://cdn.jsdelivr.net/npm/@mediapipe/control_utils/control_utils.js',
      'https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js',
      'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js',
    ];
    let loaded = 0;
    scripts.forEach((src) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        if (++loaded === scripts.length) { _mpLoaded = true; resolve(); }
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.crossOrigin = 'anonymous';
      s.onload = () => { if (++loaded === scripts.length) { _mpLoaded = true; resolve(); } };
      s.onerror = () => reject(new Error(`Failed to load script: ${src}`));
      document.head.appendChild(s);
    });
  });

  return _mpLoadPromise;
}

function drawSkeleton(ctx, landmarks, connColor, landmarkColor) {
  if (!window.drawConnectors || !window.HAND_CONNECTIONS) return;
  window.drawConnectors(ctx, landmarks, window.HAND_CONNECTIONS, { color: connColor, lineWidth: 2.5 });
  window.drawLandmarks(ctx, landmarks, { color: landmarkColor, fillColor: 'rgba(15,23,42,0.85)', lineWidth: 1, radius: 4 });
}

export function useHandTracking() {
  const videoRef  = useRef(null);
  const canvasRef = useRef(null);
  const handsRef  = useRef(null);
  const cameraRef = useRef(null);
  const streamRef = useRef(null);

  const [status, setStatus]                       = useState('idle');
  const [leftHandDetected, setLeftHandDetected]   = useState(false);
  const [rightHandDetected, setRightHandDetected] = useState(false);
  const [leftLandmarks, setLeftLandmarks]         = useState(null);
  const [rightLandmarks, setRightLandmarks]       = useState(null);

  const handleResults = useCallback((results) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // 1. Draw mirrored frame
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    const hasHands = results.multiHandLandmarks?.length > 0;
    if (!hasHands) {
      setLeftHandDetected(false);
      setRightHandDetected(false);
      setLeftLandmarks(null);
      setRightLandmarks(null);
      setStatus('detecting');
      return;
    }

    let leftLm  = null;
    let rightLm = null;

    results.multiHandLandmarks.forEach((lm, i) => {
      // Mirror flip: MediaPipe "Right" -> user's Left on display
      const raw       = results.multiHandedness?.[i]?.label ?? 'Left';
      const corrected = raw === 'Right' ? 'Left' : 'Right';
      if (corrected === 'Left')  leftLm  = lm;
      if (corrected === 'Right') rightLm = lm;
    });

    setLeftHandDetected(leftLm !== null);
    setRightHandDetected(rightLm !== null);
    setLeftLandmarks(leftLm);
    setRightLandmarks(rightLm);

    // 2. Draw skeletons
    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    if (leftLm)  drawSkeleton(ctx, leftLm,  COLOR_LEFT_CONN,  COLOR_LEFT_LANDMARK);
    if (rightLm) drawSkeleton(ctx, rightLm, COLOR_RIGHT_CONN, COLOR_RIGHT_LANDMARK);
    ctx.restore();

    setStatus('detecting');
  }, []);

  const startCamera = useCallback(async () => {
    setStatus('loading');
    try {
      await loadMediaPipe();

      // eslint-disable-next-line no-undef
      const hands = new Hands({
        locateFile: (f) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}`,
      });
      hands.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.65,
        minTrackingConfidence: 0.55,
      });
      hands.onResults(handleResults);
      handsRef.current = hands;

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 480 },
      });
      streamRef.current = stream;
      const video = videoRef.current;
      video.srcObject = stream;
      video.play();

      // eslint-disable-next-line no-undef
      const camera = new Camera(video, {
        onFrame: async () => {
          if (handsRef.current) await handsRef.current.send({ image: video });
        },
        width: 640,
        height: 480,
      });
      await camera.start();
      cameraRef.current = camera;
      setStatus('detecting');
    } catch (err) {
      console.error('[useHandTracking] Error:', err);
      setStatus('error');
    }
  }, [handleResults]);

  const stopCamera = useCallback(() => {
    cameraRef.current?.stop();
    cameraRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    handsRef.current?.close();
    handsRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    const c = canvasRef.current;
    if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height);
    setLeftHandDetected(false);
    setRightHandDetected(false);
    setLeftLandmarks(null);
    setRightLandmarks(null);
    setStatus('idle');
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  return {
    videoRef, canvasRef,
    status,
    leftHandDetected, rightHandDetected,
    leftLandmarks, rightLandmarks,
    startCamera, stopCamera,
  };
}
