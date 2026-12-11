"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { STORY_TRACKS, StoryTrackId } from "@/data/storyScript";
import type { PortfolioConfig } from "@/data/portfolio";

export interface StoryVoiceEngineState {
  voiceEnabled: boolean;
  isMuted: boolean;
  isPlaying: boolean;
  modeLabel: string;
  activeSubtitle: string;
  speakingRef: React.MutableRefObject<boolean>;
  voiceEnabledRef: React.MutableRefObject<boolean>;
  toggleMute: () => void;
  togglePlayPause: () => void;
  enableAndPlayTrack: (trackId: StoryTrackId) => void;
  speakCustomText: (text: string, forceSpeak?: boolean) => void;
}

/**
 * Zero-re-render storytelling & audio engine:
 * - Plays Chinmay's real recorded audio if provided in `portfolio.voiceRecordings`
 * - Otherwise transparently uses browser Text-to-Speech labeled "TTS Narration"
 * - Updates subtitle React state ONLY when the active cue text actually changes
 *   (no 60fps setState calls!)
 */
export function useStoryVoiceEngine(
  currentTrackId: StoryTrackId,
  portfolio: PortfolioConfig
): StoryVoiceEngineState {
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [activeSubtitle, setActiveSubtitle] = useState("");

  const trackStartRef = useRef<number>(0);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const ambientCtxRef = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null);
  const currentTrackRef = useRef<StoryTrackId>(currentTrackId);
  const lastSubtitleRef = useRef<string>("");
  const speakingRef = useRef(false);
  const voiceEnabledRef = useRef(false);

  const hasRecordingForCurrent = Boolean(portfolio.voiceRecordings?.[currentTrackId]);
  const modeLabel = hasRecordingForCurrent ? "Recorded Voice" : "TTS Narration";

  const ensureAmbient = useCallback(async (unmute: boolean) => {
    if (typeof window === "undefined") return;
    if (!ambientCtxRef.current) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const gain = ctx.createGain();
      gain.gain.value = 0.0001;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 460;

      [73.42, 110.0, 164.81].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = i === 0 ? "sine" : "triangle";
        osc.frequency.value = freq;
        g.gain.value = i === 0 ? 0.1 : 0.04;
        osc.connect(g);
        g.connect(filter);
        osc.start();
      });

      filter.connect(gain);
      gain.connect(ctx.destination);
      ambientCtxRef.current = { ctx, gain };
    }

    const eng = ambientCtxRef.current;
    if (!eng) return;
    if (eng.ctx.state === "suspended") {
      await eng.ctx.resume().catch(() => {});
    }
    const now = eng.ctx.currentTime;
    eng.gain.gain.cancelScheduledValues(now);
    eng.gain.gain.setTargetAtTime(unmute ? 0.11 : 0.0001, now, 0.35);
  }, []);

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
    speakingRef.current = false;
  }, []);

  const speakTrack = useCallback(
    (trackId: StoryTrackId, shouldSpeak: boolean) => {
      stopSpeech();
      trackStartRef.current = performance.now();
      currentTrackRef.current = trackId;

      if (!shouldSpeak) return;

      const recordingUrl = portfolio.voiceRecordings?.[trackId];
      if (recordingUrl) {
        const el = new Audio(recordingUrl);
        el.volume = 0.9;
        audioElRef.current = el;
        el.onplay = () => {
          speakingRef.current = true;
        };
        el.onended = () => {
          speakingRef.current = false;
        };
        el.onerror = () => {
          speakingRef.current = false;
        };
        el.play().catch(() => {
          speakingRef.current = false;
        });
        return;
      }

      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const track = STORY_TRACKS[trackId];
        const utter = new SpeechSynthesisUtterance(track.fullNarration);
        utter.rate = 0.96;
        utter.pitch = 0.95;
        utter.volume = 0.88;
        utter.onstart = () => {
          speakingRef.current = true;
        };
        utter.onend = () => {
          speakingRef.current = false;
        };
        utter.onerror = () => {
          speakingRef.current = false;
        };
        window.speechSynthesis.speak(utter);
      }
    },
    [portfolio.voiceRecordings, stopSpeech]
  );

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled && !isMuted && isPlaying;
    speakTrack(currentTrackId, voiceEnabled && !isMuted && isPlaying);
  }, [currentTrackId, voiceEnabled, isMuted, isPlaying, speakTrack]);

  // Lightweight subtitle cue watcher (~5Hz check, ONLY calls setState when text changes!)
  useEffect(() => {
    if (trackStartRef.current === 0) {
      trackStartRef.current = performance.now();
    }
    const interval = window.setInterval(() => {
      const elapsedSec = (performance.now() - trackStartRef.current) / 1000;
      const track = STORY_TRACKS[currentTrackRef.current];
      const cue = track.cues.find(
        (c) => elapsedSec >= c.start && elapsedSec <= c.end
      );
      const nextText = cue ? cue.text : "";
      if (nextText !== lastSubtitleRef.current) {
        lastSubtitleRef.current = nextText;
        setActiveSubtitle(nextText);
      }
    }, 180);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeech();
      ambientCtxRef.current?.ctx.close().catch(() => {});
    };
  }, [stopSpeech]);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (!nextMuted) {
      setVoiceEnabled(true);
      setIsPlaying(true);
      void ensureAmbient(true);
    } else {
      stopSpeech();
      void ensureAmbient(false);
    }
  }, [ensureAmbient, isMuted, stopSpeech]);

  const togglePlayPause = useCallback(() => {
    const nextPlay = !isPlaying;
    setIsPlaying(nextPlay);
    if (!nextPlay) {
      stopSpeech();
    } else if (!isMuted) {
      setVoiceEnabled(true);
      speakTrack(currentTrackRef.current, true);
    }
  }, [isMuted, isPlaying, speakTrack, stopSpeech]);

  const enableAndPlayTrack = useCallback(
    (trackId: StoryTrackId) => {
      setVoiceEnabled(true);
      setIsMuted(false);
      setIsPlaying(true);
      void ensureAmbient(true);
      speakTrack(trackId, true);
    },
    [ensureAmbient, speakTrack]
  );

  const speakCustomText = useCallback(
    (text: string, forceSpeak = false) => {
      if (!forceSpeak && isMuted) return;
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      stopSpeech();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.98;
      utter.pitch = 0.96;
      utter.volume = 0.9;
      utter.onstart = () => {
        speakingRef.current = true;
      };
      utter.onend = () => {
        speakingRef.current = false;
      };
      utter.onerror = () => {
        speakingRef.current = false;
      };
      window.speechSynthesis.speak(utter);
    },
    [isMuted, stopSpeech]
  );

  return {
    voiceEnabled,
    isMuted,
    isPlaying,
    modeLabel,
    activeSubtitle,
    speakingRef,
    voiceEnabledRef,
    toggleMute,
    togglePlayPause,
    enableAndPlayTrack,
    speakCustomText,
  };
}

export function StoryVoiceHud({
  engine,
}: {
  engine: StoryVoiceEngineState;
}) {
  const barCount = 12;
  const barRefs = useRef<Array<HTMLSpanElement | null>>([]);

  // Direct DOM waveform animation without triggering React re-renders
  useEffect(() => {
    let raf = 0;
    const animate = () => {
      const now = performance.now();
      const active = !engine.isMuted && engine.isPlaying;
      const speaking = engine.speakingRef.current;

      for (let i = 0; i < barCount; i++) {
        const el = barRefs.current[i];
        if (!el) continue;
        if (!active) {
          el.style.height = "20%";
          continue;
        }
        const level = speaking ? 0.85 : 0.35;
        const wave = Math.abs(
          Math.sin(now * 0.008 + i * 0.65) * Math.cos(now * 0.0045 - i * 0.35)
        );
        const h = Math.max(20, Math.min(100, 22 + level * 78 * wave));
        el.style.height = `${h.toFixed(0)}%`;
      }
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [engine.isMuted, engine.isPlaying, engine.speakingRef]);

  return (
    <div className="inline-flex items-center gap-2 border border-white/12 bg-[#050505]/80 px-3 py-1.5 backdrop-blur-md">
      <button
        type="button"
        onClick={engine.togglePlayPause}
        aria-label={engine.isPlaying ? "Pause sequence" : "Play sequence"}
        className="text-white/75 transition-colors hover:text-white"
      >
        {engine.isPlaying ? (
          <Pause className="h-3 w-3" />
        ) : (
          <Play className="h-3 w-3" />
        )}
      </button>

      {/* Live Audio Waveform Bars */}
      <div className="flex h-3.5 items-center gap-[2px]" aria-hidden="true">
        {Array.from({ length: barCount }).map((_, idx) => (
          <span
            key={idx}
            ref={(el) => {
              barRefs.current[idx] = el;
            }}
            className="w-[1.5px] rounded-full transition-colors"
            style={{
              height: "20%",
              backgroundColor: engine.isMuted
                ? "rgba(255,255,255,0.25)"
                : "var(--theme-primary, #428BFF)",
            }}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={engine.toggleMute}
        aria-label={engine.isMuted ? "Unmute voice narration" : "Mute voice narration"}
        className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] uppercase transition-colors hover:text-white"
        style={{ color: "var(--theme-accent, #A8D8FF)" }}
      >
        {engine.isMuted ? (
          <VolumeX className="h-3.5 w-3.5 text-white/55" />
        ) : (
          <Volume2
            className="h-3.5 w-3.5"
            style={{ color: "var(--theme-primary, #428BFF)" }}
          />
        )}
        <span className="hidden sm:inline">
          {engine.isMuted ? "Voice Off" : engine.modeLabel}
        </span>
      </button>
    </div>
  );
}

export function SynchronizedSubtitleBar({ text }: { text: string }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-16 z-20 flex justify-center px-6 sm:bottom-18">
      <AnimatePresence mode="wait">
        {text && (
          <motion.div
            key={text}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl text-center"
          >
            <p
              className="inline-block bg-[#050505]/80 px-4 py-1.5 text-xs tracking-wide backdrop-blur-sm sm:text-sm"
              style={{ color: "var(--theme-accent, #A8D8FF)" }}
            >
              {text}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
