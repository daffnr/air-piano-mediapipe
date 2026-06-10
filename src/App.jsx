/**
 * App.jsx — Air Piano UI Redesign
 *
 * Implements a modern piano-app aesthetic and responsive dual-hand finger counting interface.
 */

import React, { useEffect, useState } from 'react';
import { useHandTracking }    from './useHandTracking';
import { useChordSelection }  from './useChordSelection';
import { useChordAudio }      from './useChordAudio';
import CameraFeed             from './CameraFeed';

export default function App() {
  const [isInstructionsOpen, setIsInstructionsOpen] = useState(false);
  const [keyTriggered, setKeyTriggered] = useState(false);

  // ── Camera + Landmark tracking ───────────────────────────────────────────
  const {
    videoRef,
    canvasRef,
    status,
    leftHandDetected,
    rightHandDetected,
    leftLandmarks,
    rightLandmarks,
    startCamera,
    stopCamera,
  } = useHandTracking();

  // ── Chord Selection (Dual-Hand Finger Counting) ──────────────────────────
  const {
    selectedChord,
    detectedHand,
    fingerCount,
  } = useChordSelection(leftLandmarks, rightLandmarks);

  // ── Audio Engine (trigger on chord/note change) ──────────────────────────
  const { playChord, unlockAudio } = useChordAudio();

  useEffect(() => {
    if (selectedChord) {
      playChord(selectedChord.audioFile);
      
      // Trigger piano keypress visual animation (duration 250ms)
      setKeyTriggered(true);
      const timer = setTimeout(() => setKeyTriggered(false), 250);
      return () => clearTimeout(timer);
    }
  }, [selectedChord, playChord]);

  const isRunning = status === 'detecting' || status === 'loading';

  const handleStart = async () => {
    try {
      unlockAudio();
      await startCamera();
    } catch (err) {
      console.error('[App] handleStart error:', err);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-between text-white font-sans bg-slate-950 relative overflow-x-hidden selection:bg-blue-500/30"
      style={{
        background: 'radial-gradient(ellipse at 50% 0%, #0d0f14 0%, #07080c 60%, #020204 100%)',
      }}
    >
      {/* ── Ambient Background Glows ── */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* ── Main Responsive Layout ────────────────────────────────────────── */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-8 md:py-12 flex flex-col lg:flex-row gap-8 items-stretch min-h-0">
        
        {/* LEFT COLUMN: Hero Section, Controls, Hand Indicators, Guides */}
        <div className="w-full lg:w-[350px] flex flex-col gap-6 shrink-0 justify-between">
          <div className="flex flex-col gap-6">
            
            {/* Hero Header Section */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="text-3xl filter drop-shadow-[0_0_12px_rgba(59,130,246,0.3)]">🎹</span>
                <h1 className="text-2xl sm:text-3xl font-display font-black tracking-widest bg-gradient-to-r from-slate-100 via-slate-300 to-slate-400 bg-clip-text text-transparent uppercase leading-none">
                  Air Piano
                </h1>
              </div>
              <p className="text-xs text-slate-400 tracking-wide font-medium">
                Play piano notes using hand tracking
              </p>
            </div>

            {/* Compact Controls & Status Indicators */}
            <div className="rounded-2xl p-5 bg-slate-900/40 border border-white/5 backdrop-blur-md flex flex-col gap-4">
              
              {/* Compact Hand Status Indicators */}
              <div className="flex gap-2 justify-between items-center bg-black/35 p-2.5 rounded-xl border border-white/5">
                <div className="flex items-center gap-2 px-1">
                  <span className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${leftHandDetected && isRunning ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'}`} />
                  <span className="text-[11px] font-bold tracking-wider uppercase text-slate-400">
                    Left Hand {leftHandDetected && isRunning ? '✅' : '❌'}
                  </span>
                </div>
                <div className="w-px h-4 bg-white/10" />
                <div className="flex items-center gap-2 px-1">
                  <span className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${rightHandDetected && isRunning ? 'bg-blue-500 shadow-[0_0_8px_#3b82f6]' : 'bg-slate-700'}`} />
                  <span className="text-[11px] font-bold tracking-wider uppercase text-slate-400">
                    Right Hand {rightHandDetected && isRunning ? '✅' : '❌'}
                  </span>
                </div>
              </div>

              {/* Start / Stop Webcam buttons */}
              <div className="flex gap-3">
                <button
                  id="btn-start"
                  className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-2 border border-white/5 ${
                    isRunning 
                      ? 'bg-slate-900/80 text-slate-600 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-emerald-500/90 to-teal-600/90 text-white hover:brightness-110 shadow-lg shadow-emerald-950/20 active:scale-[0.98]'
                  }`}
                  onClick={handleStart}
                  disabled={isRunning}
                >
                  <svg className="w-3 h-3 text-emerald-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Start
                </button>
                
                <button
                  id="btn-stop"
                  className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-2 border border-white/5 ${
                    !isRunning 
                      ? 'bg-slate-900/80 text-slate-600 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-rose-500/90 to-red-600/90 text-white hover:brightness-110 shadow-lg shadow-rose-950/20 active:scale-[0.98]'
                  }`}
                  onClick={stopCamera}
                  disabled={!isRunning}
                >
                  <svg className="w-3 h-3 text-rose-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                  </svg>
                  Stop
                </button>
              </div>
            </div>

            {/* Note Instructions (Collapsible Section on Mobile) */}
            <div className="w-full flex flex-col gap-3">
              <button
                className="lg:hidden w-full py-3 px-4 rounded-xl bg-slate-900/40 border border-white/5 flex items-center justify-between text-xs tracking-wider uppercase font-bold text-slate-300 hover:bg-slate-900/60 transition-colors"
                onClick={() => setIsInstructionsOpen(!isInstructionsOpen)}
              >
                <span className="flex items-center gap-2">
                  <span>📖</span>
                  <span>Finger Note Guide</span>
                </span>
                <span className="text-[10px] text-slate-500">{isInstructionsOpen ? '▲ Close' : '▼ Expand'}</span>
              </button>

              <div className={`${isInstructionsOpen ? 'flex' : 'hidden'} lg:flex flex-col gap-5 w-full bg-slate-900/20 lg:bg-transparent p-4 lg:p-0 rounded-2xl border lg:border-none border-white/5`}>
                
                {/* Left Hand list */}
                <div className="flex flex-col gap-2">
                  <h3 className="text-[10px] font-black tracking-[0.25em] uppercase text-slate-400 pb-1.5 border-b border-white/10">
                    LEFT HAND (Piano Notes)
                  </h3>
                  <div className="flex flex-col gap-1">
                    {[
                      { f: '1 Finger', c: 'C', color: 'text-slate-200' },
                      { f: '2 Fingers', c: 'D', color: 'text-slate-200' },
                      { f: '3 Fingers', c: 'E', color: 'text-slate-200' },
                      { f: '4 Fingers', c: 'F', color: 'text-slate-200' },
                      { f: '5 Fingers', c: 'G', color: 'text-slate-200' },
                    ].map(item => (
                      <div key={item.c} className="flex justify-between items-center bg-slate-900/30 px-3 py-2 rounded-xl border border-white/5 text-[11px] hover:bg-slate-900/50 transition-colors">
                        <span className="text-slate-450 font-medium">{item.f}</span>
                        <span className={`font-mono font-bold tracking-widest ${item.color}`}>{item.c}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Hand list */}
                <div className="flex flex-col gap-2">
                  <h3 className="text-[10px] font-black tracking-[0.25em] uppercase text-slate-450 pb-1.5 border-b border-white/10">
                    RIGHT HAND (Piano Notes)
                  </h3>
                  <div className="flex flex-col gap-1">
                    {[
                      { f: '1 Finger', c: 'A', color: 'text-slate-200' },
                      { f: '2 Fingers', c: 'Am', color: 'text-slate-300' },
                      { f: '3 Fingers', c: 'Dm', color: 'text-slate-300' },
                      { f: '4 Fingers', c: 'Em', color: 'text-slate-300' },
                      { f: '5 Fingers', c: 'B', color: 'text-slate-200' },
                    ].map(item => (
                      <div key={item.c} className="flex justify-between items-center bg-slate-900/30 px-3 py-2 rounded-xl border border-white/5 text-[11px] hover:bg-slate-900/50 transition-colors">
                        <span className="text-slate-450 font-medium">{item.f}</span>
                        <span className={`font-mono font-bold tracking-widest ${item.color}`}>{item.c}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Active Note display & Camera feed */}
        <div className="flex-1 w-full flex flex-col gap-6 items-center justify-center">
          
          {/* ── Large Active Note Display ── */}
          <div className="w-full text-center py-4 flex flex-col items-center">
            {selectedChord ? (
              <div className="flex flex-col items-center">
                <span className="text-[9px] uppercase tracking-[0.3em] text-slate-500 font-bold mb-2">
                  Active Note
                </span>
                
                {/* Piano Key visual display */}
                <div 
                  className={`px-8 py-5 rounded-2xl bg-slate-900/50 border backdrop-blur-md transition-all duration-200 transform ${
                    keyTriggered ? 'scale-[0.96] translate-y-0.5' : 'scale-100 translate-y-0'
                  }`}
                  style={{
                    boxShadow: keyTriggered 
                      ? `0 0 35px ${selectedChord.color}88, inset 0 0 15px ${selectedChord.color}44` 
                      : `0 0 20px ${selectedChord.color}18`,
                    borderColor: keyTriggered ? selectedChord.color : 'rgba(255, 255, 255, 0.08)'
                  }}
                >
                  <h2 
                    className="text-5xl sm:text-6xl md:text-7xl font-black font-display tracking-widest leading-none select-none transition-all duration-300"
                    style={{
                      color: selectedChord.color,
                      textShadow: `0 0 30px ${selectedChord.color}66`
                    }}
                  >
                    🎹 {selectedChord.id}
                  </h2>
                </div>

                <div className="flex items-center gap-3 mt-4 text-[11px] text-slate-400 font-semibold tracking-wider uppercase bg-slate-900/30 px-4 py-1.5 rounded-full border border-white/5">
                  <span>Hand: <strong className="text-white">{detectedHand}</strong></span>
                  <span className="w-1 h-1 rounded-full bg-slate-700" />
                  <span>Fingers: <strong className="text-white font-mono">{fingerCount}</strong></span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center py-3 opacity-45">
                <span className="text-[9px] uppercase tracking-[0.3em] text-slate-600 font-bold mb-2.5">
                  Air Piano System
                </span>
                <div className="px-8 py-5 rounded-2xl bg-slate-900/20 border border-white/5">
                  <h2 className="text-4xl sm:text-5xl font-black font-display text-slate-500 tracking-widest uppercase">
                    🎹 Show Hand
                  </h2>
                </div>
              </div>
            )}
          </div>

          {/* ── Webcam Viewport Feed ── */}
          <div className="w-full flex justify-center">
            <CameraFeed
              videoRef={videoRef}
              canvasRef={canvasRef}
              status={status}
              selectedChord={selectedChord}
              leftHandDetected={leftHandDetected}
              rightHandDetected={rightHandDetected}
            />
          </div>

        </div>
      </main>

      {/* ── Polished Footer ── */}
      <footer className="w-full py-6 mt-8 text-center text-[10px] text-slate-500 border-t border-white/5 bg-slate-950/40 backdrop-blur flex flex-col gap-1.5">
        <p className="font-semibold tracking-wider text-slate-400">
          Developed by Daffa Naufal Ramadhan
        </p>
        <p className="tracking-widest uppercase text-slate-600 font-medium">
          Built with React • MediaPipe • Web Audio API
        </p>
      </footer>
    </div>
  );
}
