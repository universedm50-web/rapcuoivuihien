"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Pause, Play } from "lucide-react";
import { useCms } from "@/context/CmsContext";

/**
 * Warm felt-piano romantic 6/8 wedding waltz synth fallback (Web Audio API)
 * tuned for clear, warm playback on both iPhone/Android speakers and desktop.
 */
class RomanticPianoFallback {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private running = false;

  // Classic romantic 6/8 wedding ballad progression in F major (Hz)
  private readonly chords: number[][] = [
    [174.61, 220.0, 261.63, 349.23, 440.0, 349.23], // F maj
    [220.0, 261.63, 329.63, 440.0, 523.25, 440.0], // Am
    [146.83, 220.0, 293.66, 349.23, 440.0, 349.23], // Dm
    [233.08, 293.66, 349.23, 466.16, 587.33, 466.16], // Bb maj
    [174.61, 220.0, 261.63, 349.23, 440.0, 523.25], // F maj
    [130.81, 196.0, 261.63, 329.63, 392.0, 329.63], // C maj
    [233.08, 293.66, 349.23, 466.16, 587.33, 466.16], // Bb maj
    [130.81, 196.0, 261.63, 329.63, 392.0, 523.25], // C resolve
  ];

  private playSingleNote() {
    if (!this.running || !this.ctx || !this.masterGain) return;
    if (this.ctx.state !== "running") return;

    const chordIdx = Math.floor(this.step / 6) % this.chords.length;
    const noteIdx = this.step % 6;
    const freq = this.chords[chordIdx][noteIdx];

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();
    const harmGain = this.ctx.createGain();

    // Warm felt-piano timbre clearly audible on mobile speakers
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);
    harmonic.type = "triangle";
    harmonic.frequency.setValueAtTime(freq * 2, t);
    harmGain.gain.value = 0.22;

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, t);
    filter.frequency.exponentialRampToValueAtTime(520, t + 1.9);

    const peak = noteIdx === 0 ? 0.52 : 0.36;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(peak, t + 0.045);
    env.gain.exponentialRampToValueAtTime(0.001, t + 2.1);

    osc.connect(filter);
    harmonic.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(t);
    harmonic.start(t);
    osc.stop(t + 2.2);
    harmonic.stop(t + 2.2);

    this.step++;
  }

  start(): boolean {
    if (typeof window === "undefined") return false;
    if (this.running) return true;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.42;
      this.masterGain.connect(this.ctx.destination);
    }

    // Synchronous iOS Safari silent-buffer unlock inside user gesture
    try {
      const silentBuf = this.ctx.createBuffer(1, 1, 22050);
      const src = this.ctx.createBufferSource();
      src.buffer = silentBuf;
      src.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // ignore
    }

    this.running = true;

    const beginLoop = () => {
      if (!this.running || !this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(0.02, now);
      this.masterGain.gain.linearRampToValueAtTime(0.45, now + 0.6);

      this.playSingleNote();
      if (this.timer !== null) window.clearInterval(this.timer);
      this.timer = window.setInterval(() => this.playSingleNote(), 560);
    };

    if (this.ctx.state === "suspended") {
      this.ctx
        .resume()
        .then(beginLoop)
        .catch(() => {
          this.running = false;
        });
    } else {
      beginLoop();
    }

    return true;
  }

  stop() {
    this.running = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
    }
  }
}

export function WeddingMusicPlayer() {
  const pathname = usePathname();
  const { cms } = useCms();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pianoRef = useRef<RomanticPianoFallback | null>(null);
  const playingRef = useRef(false);
  const userPausedRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const music = cms.music;
  const isDisabled = pathname?.startsWith("/admin") || !music?.enabled;

  const startPlayback = useCallback(() => {
    if (isDisabled || playingRef.current) return;

    if (music.audioUrl && audioRef.current) {
      pianoRef.current?.stop();
      audioRef.current.volume = 0.45;
      const p = audioRef.current.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          playingRef.current = true;
          setPlaying(true);
        }).catch(() => {
          playingRef.current = false;
          setPlaying(false);
        });
      } else {
        playingRef.current = true;
        setPlaying(true);
      }
      return;
    }

    if (!pianoRef.current) {
      pianoRef.current = new RomanticPianoFallback();
    }
    const ok = pianoRef.current.start();
    playingRef.current = ok;
    setPlaying(ok);
  }, [isDisabled, music?.audioUrl]);

  const stopPlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    pianoRef.current?.stop();
    playingRef.current = false;
    setPlaying(false);
  }, []);

  const togglePlayback = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (playingRef.current) {
      userPausedRef.current = true;
      stopPlayback();
    } else {
      userPausedRef.current = false;
      startPlayback();
    }
  };

  // Gentle auto-start on first trusted click/touchend outside the player button itself
  useEffect(() => {
    if (isDisabled) {
      stopPlayback();
      return;
    }

    const handleFirstInteraction = (e: Event) => {
      if (userPausedRef.current || playingRef.current) return;
      const target = e.target as HTMLElement | null;
      // Don't double-toggle when the user directly taps the music button!
      if (target?.closest("#vh-music-player")) return;
      startPlayback();
    };

    window.addEventListener("touchend", handleFirstInteraction, { passive: true });
    window.addEventListener("click", handleFirstInteraction, { passive: true });
    return () => {
      window.removeEventListener("touchend", handleFirstInteraction);
      window.removeEventListener("click", handleFirstInteraction);
    };
  }, [isDisabled, startPlayback, stopPlayback]);

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, [stopPlayback]);

  if (isDisabled) return null;

  return (
    <>
      {music.audioUrl && (
        <audio ref={audioRef} src={music.audioUrl} loop playsInline preload="auto" />
      )}

      <div
        id="vh-music-player"
        className="fixed bottom-[78px] left-3.5 sm:bottom-6 sm:left-6 z-40"
      >
        <div
          className="relative group"
          onMouseEnter={() => setExpanded(true)}
          onMouseLeave={() => setExpanded(false)}
        >
          {/* Subtle desktop hover tooltip showing song title */}
          {expanded && (
            <div className="pointer-events-none hidden sm:block absolute bottom-full left-0 mb-2.5 whitespace-nowrap rounded-full border border-[#C59B6D]/55 bg-[#292321]/92 backdrop-blur-md px-3.5 py-1.5 text-[11px] text-[#FAF7F2] shadow-lg">
              <span className="text-[#DFC29D] mr-1.5">
                {playing ? "♪ Đang phát:" : "♪ Nhạc cưới:"}
              </span>
              <span className="font-editorial italic text-sm">{music.title}</span>
            </div>
          )}

          {/* Compact Luxury Heart Vinyl Disc Button */}
          <button
            type="button"
            onClick={togglePlayback}
            aria-label={playing ? "Tắt nhạc nền đám cưới" : "Bật nhạc nền đám cưới"}
            className="touch-luxury relative flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center cursor-pointer focus:outline-none"
          >
            {/* Soft Champagne heartbeat halo when playing */}
            {playing && (
              <span
                aria-hidden="true"
                className="animate-ping absolute inset-1.5 rounded-full bg-[#C59B6D]/30"
                style={{ animationDuration: "2.4s" }}
              />
            )}

            {/* Bespoke Heart-Shaped Champagne Vinyl Disc SVG */}
            <svg
              viewBox="0 0 64 60"
              className={`relative z-10 h-12 w-12 sm:h-13 sm:w-13 drop-shadow-[0_8px_20px_rgba(41,35,33,0.45)] transition-transform duration-500 ${
                playing ? "scale-105" : "scale-100 opacity-90"
              }`}
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="vh-heart-disc-bg" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4A3D37" />
                  <stop offset="55%" stopColor="#2F2724" />
                  <stop offset="100%" stopColor="#1F1917" />
                </linearGradient>
                <linearGradient id="vh-heart-disc-rim" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F0D7B4" />
                  <stop offset="50%" stopColor="#C59B6D" />
                  <stop offset="100%" stopColor="#D8A7A7" />
                </linearGradient>
              </defs>

              {/* Outer Heart Disc Body */}
              <path
                d="M32 54.5C32 54.5 7 39.2 7 21.2C7 12.6 13.8 6 22 6C26.9 6 30.3 8.5 32 11.4C33.7 8.5 37.1 6 42 6C50.2 6 57 12.6 57 21.2C57 39.2 32 54.5 32 54.5Z"
                fill="url(#vh-heart-disc-bg)"
                stroke="url(#vh-heart-disc-rim)"
                strokeWidth="2.2"
              />

              {/* Delicate Vinyl Grooves rotating inside the heart when playing */}
              <g
                className={playing ? "origin-[32px_28px] animate-[spin_7s_linear_infinite]" : ""}
                opacity="0.55"
              >
                <circle
                  cx="32"
                  cy="28"
                  r="14"
                  stroke="#DFC29D"
                  strokeWidth="0.7"
                  strokeDasharray="10 6"
                />
                <circle
                  cx="32"
                  cy="28"
                  r="10"
                  stroke="#D8A7A7"
                  strokeWidth="0.6"
                  strokeDasharray="7 5"
                />
              </g>

              {/* Center Champagne Gold Disc Label */}
              <circle
                cx="32"
                cy="28"
                r="7.5"
                fill="url(#vh-heart-disc-rim)"
              />
            </svg>

            {/* Play / Pause micro icon centered on the Champagne label */}
            <span className="pointer-events-none absolute z-20 flex items-center justify-center text-[#292321] translate-y-[-1px]">
              {playing ? (
                <Pause className="h-3 w-3 fill-current" />
              ) : (
                <Play className="h-3 w-3 ml-0.5 fill-current" />
              )}
            </span>
          </button>
        </div>
      </div>
    </>
  );
}
