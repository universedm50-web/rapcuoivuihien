"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Disc3, Music, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useCms } from "@/context/CmsContext";

/**
 * Soft felt-piano romantic 6/8 wedding waltz synth fallback (Web Audio API)
 * used gracefully until a custom .mp3 track is uploaded in Admin CMS.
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
    [233.08, 293.66, 349.23, 466.16, 440.0, 349.23], // Bb -> F
    [130.81, 196.0, 261.63, 329.63, 392.0, 523.25], // C7 resolve
  ];

  start() {
    if (this.running || typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.001;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    this.running = true;
    const now = this.ctx.currentTime;
    this.masterGain?.gain.cancelScheduledValues(now);
    this.masterGain?.gain.linearRampToValueAtTime(0.18, now + 0.9);

    const playNote = () => {
      if (!this.running || !this.ctx || !this.masterGain) return;
      const chordIdx = Math.floor(this.step / 6) % this.chords.length;
      const noteIdx = this.step % 6;
      const freq = this.chords[chordIdx][noteIdx];

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const harmonic = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      // Warm felt-piano tone (fundamental sine + soft triangle overtone)
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      harmonic.type = "triangle";
      harmonic.frequency.setValueAtTime(freq * 2, t);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1150, t);
      filter.frequency.exponentialRampToValueAtTime(420, t + 1.8);

      const peak = noteIdx === 0 ? 0.34 : 0.22;
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(peak, t + 0.055);
      env.gain.exponentialRampToValueAtTime(0.0008, t + 2.2);

      const harmGain = this.ctx.createGain();
      harmGain.gain.value = 0.14;

      osc.connect(filter);
      harmonic.connect(harmGain);
      harmGain.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);

      osc.start(t);
      harmonic.start(t);
      osc.stop(t + 2.3);
      harmonic.stop(t + 2.3);

      this.step++;
    };

    playNote();
    this.timer = window.setInterval(playNote, 560);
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
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
    }
  }
}

export function WeddingMusicPlayer() {
  const pathname = usePathname();
  const { cms } = useCms();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pianoRef = useRef<RomanticPianoFallback | null>(null);
  const userPausedRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const music = cms.music;
  const isDisabled = pathname?.startsWith("/admin") || !music?.enabled;

  const startPlayback = useCallback(async () => {
    if (isDisabled) return;

    if (music.audioUrl && audioRef.current) {
      pianoRef.current?.stop();
      audioRef.current.volume = 0.36;
      try {
        await audioRef.current.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
      return;
    }

    // Fallback: warm romantic piano waltz synth
    if (!pianoRef.current) {
      pianoRef.current = new RomanticPianoFallback();
    }
    pianoRef.current.start();
    setPlaying(true);
  }, [isDisabled, music?.audioUrl]);

  const stopPlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    pianoRef.current?.stop();
    setPlaying(false);
  }, []);

  const togglePlayback = () => {
    if (playing) {
      userPausedRef.current = true;
      stopPlayback();
    } else {
      userPausedRef.current = false;
      startPlayback();
    }
  };

  // Gentle auto-start on first user tap/click anywhere (compliant with Safari/Chrome policies)
  useEffect(() => {
    if (isDisabled) {
      stopPlayback();
      return;
    }

    const handleFirstInteraction = () => {
      if (userPausedRef.current || playing) return;
      startPlayback();
    };

    window.addEventListener("pointerdown", handleFirstInteraction, { once: true, passive: true });
    return () => {
      window.removeEventListener("pointerdown", handleFirstInteraction);
    };
  }, [isDisabled, playing, startPlayback, stopPlayback]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, [stopPlayback]);

  if (isDisabled) return null;

  return (
    <>
      {music.audioUrl && (
        <audio ref={audioRef} src={music.audioUrl} loop preload="none" />
      )}

      <div className="fixed bottom-[78px] left-3 sm:bottom-6 sm:left-6 z-40">
        <div
          onMouseEnter={() => setExpanded(true)}
          onMouseLeave={() => setExpanded(false)}
          className="glass-dark touch-luxury flex items-center gap-2.5 rounded-full p-1.5 pr-3.5 text-[#FAF7F2] shadow-[0_12px_34px_-8px_rgba(41,35,33,0.55)] transition-all duration-300"
        >
          {/* Spinning Champagne Vinyl Button */}
          <button
            type="button"
            onClick={togglePlayback}
            aria-label={playing ? "Tắt nhạc nền đám cưới" : "Bật nhạc nền đám cưới"}
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#DFC29D]/70 bg-gradient-to-br from-[#C59B6D] to-[#8F683E] text-[#FAF7F2] shadow-md cursor-pointer"
          >
            <Disc3
              className={`h-5 w-5 ${playing ? "animate-[spin_6s_linear_infinite]" : ""}`}
              strokeWidth={1.6}
            />
            <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#292321] border border-[#C59B6D] text-[#DFC29D]">
              {playing ? (
                <Pause className="h-2.5 w-2.5 fill-current" />
              ) : (
                <Play className="h-2.5 w-2.5 ml-0.5 fill-current" />
              )}
            </span>
          </button>

          {/* Song Label + Animated Mini Soundwave */}
          <button
            type="button"
            onClick={togglePlayback}
            className="flex items-center gap-2 text-left cursor-pointer"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#DFC29D] font-medium">
                  {playing ? "Đang phát" : "Nhạc cưới"}
                </span>
                {playing ? (
                  <Volume2 className="h-3 w-3 text-[#DFC29D]" />
                ) : (
                  <VolumeX className="h-3 w-3 text-[#FAF7F2]/50" />
                )}
              </div>
              <div
                className={`font-editorial italic text-sm text-[#FAF7F2] truncate transition-all duration-300 ${
                  expanded ? "max-w-[200px]" : "max-w-[115px] sm:max-w-[165px]"
                }`}
              >
                {music.title}
              </div>
            </div>

            {/* Subtle 3-bar equalizer */}
            <div className="hidden sm:flex items-end gap-[2.5px] h-3.5 pl-1" aria-hidden="true">
              {[0.55, 1, 0.72].map((h, i) => (
                <span
                  key={i}
                  className={`w-[2px] rounded-full bg-[#DFC29D] transition-all duration-300 ${
                    playing ? "animate-pulse" : "opacity-35"
                  }`}
                  style={{
                    height: playing ? `${Math.round(h * 14)}px` : "4px",
                    animationDelay: `${i * 0.22}s`,
                  }}
                />
              ))}
            </div>
          </button>
        </div>
      </div>
    </>
  );
}
