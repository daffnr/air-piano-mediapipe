/**
 * CameraFeed.jsx — V1 Refactor
 *
 * Renders the webcam feed and handles HUD overlays:
 *   - Live canvas skeletons (drawn by useHandTracking)
 *   - "LIVE" badge (top-left)
 *   - Mini Hand Tracking Status badges (top-right: Left = L, Right = R)
 */

import React from 'react';

export default function CameraFeed({
  videoRef,
  canvasRef,
  status,
  selectedChord,
  leftHandDetected,
  rightHandDetected,
}) {
  const isActive = status === 'detecting';
  const glowColor = selectedChord?.color ?? '#3b82f6';

  return (
    <div className="relative w-full mx-auto" style={{ maxWidth: '720px' }}>
      {/* ── Active Border Glow ─────────────────────────────────────────── */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none transition-all duration-700"
        style={{
          boxShadow: isActive
            ? `0 0 0 2px ${glowColor}88, 0 0 45px ${glowColor}25, 0 0 90px ${glowColor}10`
            : '0 0 0 1px rgba(255,255,255,0.06)',
          borderRadius: '1rem',
          zIndex: 0,
        }}
      />

      {/* ── Camera Viewport Container ──────────────────────────────────── */}
      <div
        className="relative rounded-2xl overflow-hidden bg-slate-950 scanlines"
        style={{ aspectRatio: '4/3' }}
      >
        {/* Hidden video element serving as source for MediaPipe */}
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover opacity-0 pointer-events-none"
          playsInline
          muted
          autoPlay
        />

        {/* Canvas where frame + skeleton connections are rendered */}
        <canvas
          ref={canvasRef}
          width={640}
          height={480}
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* ── Camera Off Overlay ────────────────────────────────────────── */}
        {!isActive && status !== 'loading' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/85 backdrop-blur-sm z-30">
            <div className="text-7xl mb-5 opacity-25">🎹</div>
            <p className="text-slate-500 text-xs font-semibold tracking-widest uppercase">
              Camera Off
            </p>
          </div>
        )}

        {/* ── Loading Overlay ──────────────────────────────────────────── */}
        {status === 'loading' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/85 backdrop-blur-sm z-30 gap-4">
            <div className="w-10 h-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-emerald-400 text-xs font-semibold tracking-widest uppercase">
              Initialising MediaPipe…
            </p>
          </div>
        )}

        {/* ── LIVE HUD Badge ───────────────────────────────────────────── */}
        {isActive && (
          <div className="absolute top-4 left-4 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/60 backdrop-blur border border-white/10">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="text-[10px] font-bold text-slate-300 tracking-wider">LIVE</span>
          </div>
        )}

        {/* ── Hand Status Mini Indicators (top-right) ──────────────────── */}
        {isActive && (
          <div className="absolute top-4 right-4 z-20 flex gap-2">
            <MiniHandBadge label="L" detected={leftHandDetected} color="#22c55e" />
            <MiniHandBadge label="R" detected={rightHandDetected} color="#3b82f6" />
          </div>
        )}
      </div>
    </div>
  );
}

// ── MiniHandBadge ────────────────────────────────────────────────────────────
function MiniHandBadge({ label, detected, color }) {
  return (
    <div
      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-all duration-400 bg-slate-900/60 backdrop-blur"
      style={{
        border: `1px solid ${detected ? color + '44' : 'rgba(255,255,255,0.06)'}`,
      }}
    >
      <span className="relative flex h-1.5 w-1.5">
        {detected && (
          <span
            className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
            style={{ backgroundColor: color }}
          />
        )}
        <span
          className="relative inline-flex h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: detected ? color : '#475569' }}
        />
      </span>
      <span
        className="text-[9px] font-bold"
        style={{ color: detected ? color : '#64748b' }}
      >
        {label}
      </span>
    </div>
  );
}
