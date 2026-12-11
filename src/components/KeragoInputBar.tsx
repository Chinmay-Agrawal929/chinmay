"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { KeyRound, Mic, MicOff, Sparkles, Volume2, X } from "lucide-react";
import type { PortfolioConfig } from "@/data/portfolio";
import type { PortfolioTheme } from "@/data/themes";

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const GEMINI_KEY_STORAGE = "chinmay_gemini_free_key_v1";

export function KeragoInputBar({
  portfolio,
  theme,
  showTourButton,
  onStartTour,
  onReplySpeak,
}: {
  portfolio: PortfolioConfig;
  theme: PortfolioTheme;
  showTourButton: boolean;
  onStartTour: () => void;
  onReplySpeak?: (reply: string, forceSpeak?: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [reply, setReply] = useState<string | null>(null);
  const [provider, setProvider] = useState<string>("");
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [geminiKey, setGeminiKey] = useState(() =>
    typeof window !== "undefined"
      ? window.localStorage.getItem(GEMINI_KEY_STORAGE) || ""
      : ""
  );
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const saveKey = (val: string) => {
    setGeminiKey(val);
    try {
      if (val.trim()) window.localStorage.setItem(GEMINI_KEY_STORAGE, val.trim());
      else window.localStorage.removeItem(GEMINI_KEY_STORAGE);
    } catch {
      // Ignore
    }
  };

  const submitQuery = async (text: string, fromMic = false) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    setQuery("");

    try {
      const savedGeminiKey =
        typeof window !== "undefined"
          ? window.localStorage.getItem(GEMINI_KEY_STORAGE) || ""
          : "";

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (savedGeminiKey) {
        headers["x-gemini-key"] = savedGeminiKey;
      }

      const res = await fetch("/api/chat", {
        method: "POST",
        headers,
        body: JSON.stringify({
          messages: [{ role: "user", content: trimmed }],
          portfolio,
        }),
      });
      const data = (await res.json()) as { reply?: string; provider?: string };
      const answer =
        data.reply ||
        "Ask me about Chinmay's Java focus, projects, skills, or how to connect.";
      setReply(answer);
      setProvider(data.provider || "");
      // Speak answer automatically if spoken via mic OR if voice narration is enabled
      onReplySpeak?.(answer, fromMic);
    } catch {
      setReply("Unable to reach the neural assistant right now.");
    } finally {
      setLoading(false);
    }
  };

  const toggleMic = () => {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setReply(
        "Voice microphone input is not supported in this browser — type your question below."
      );
      return;
    }

    const rec = new SpeechRec();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript;
      if (transcript) {
        void submitQuery(transcript, true);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex flex-col items-center px-4 sm:bottom-7">
      {/* Grounded / Gemini Free AI Response Bubble */}
      <AnimatePresence>
        {(reply || loading) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="pointer-events-auto mb-3 flex max-w-xl items-start gap-3 rounded-2xl border border-white/15 bg-[#050505]/92 px-4 py-3 text-xs leading-relaxed text-white/90 backdrop-blur-xl sm:text-sm"
          >
            <Sparkles
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              style={{ color: theme.primary }}
            />
            <div className="flex-1">
              <p>{loading ? "Thinking..." : reply}</p>
              {!loading && provider && (
                <div className="mt-1.5 flex items-center gap-3 font-mono text-[9px] tracking-[0.18em] text-white/40 uppercase">
                  <span>{provider}</span>
                  {provider === "grounded-local" && (
                    <button
                      type="button"
                      onClick={() => setShowKeyBox((v) => !v)}
                      className="underline decoration-white/25 underline-offset-2 hover:text-white"
                    >
                      Connect Gemini Free Key
                    </button>
                  )}
                </div>
              )}
            </div>
            {!loading && reply && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onReplySpeak?.(reply, true)}
                  aria-label="Speak answer aloud"
                  title="Speak answer aloud"
                  className="text-white/55 transition-colors hover:text-white"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setReply(null)}
                  aria-label="Dismiss reply"
                  className="text-white/40 transition-colors hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {showTourButton && !reply && !loading && (
        <div className="pointer-events-auto mb-3 flex flex-col items-center gap-2.5 text-center">
          <p className="text-base font-light tracking-wide text-white sm:text-xl">
            So tell me... how can I help?
          </p>
          <button
            type="button"
            onClick={onStartTour}
            className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-1 text-[11px] text-white/75 backdrop-blur-md transition-colors hover:border-white/40 hover:text-white"
          >
            Show me around
          </button>
        </div>
      )}

      {/* Optional Gemini Free API Key Quick Connect */}
      {showKeyBox && (
        <div className="pointer-events-auto mb-3 w-full max-w-[460px] rounded-2xl border border-white/15 bg-[#050505]/95 p-3 text-xs backdrop-blur-xl">
          <div className="mb-1.5 flex items-center justify-between text-white/75">
            <span>Gemini Free Model Key (gemini-3.5-flash-lite)</span>
            <div className="flex items-center gap-2">
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="underline opacity-75 hover:opacity-100"
              >
                Get Free Key ↗
              </a>
              <button
                type="button"
                onClick={() => setShowKeyBox(false)}
                className="text-white/50 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <input
            type="password"
            value={geminiKey}
            onChange={(e) => saveKey(e.target.value)}
            placeholder="Paste AIza... key (saved only in your browser)"
            className="w-full rounded-lg border border-white/15 bg-black px-3 py-1.5 text-xs text-white outline-none focus:border-white/45"
          />
        </div>
      )}

      {/* Signature Kerago Rounded Pill Input + Mic + Gemini Key */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submitQuery(query, false);
        }}
        className="pointer-events-auto flex w-full max-w-[460px] items-center gap-1.5 rounded-full border border-white/20 bg-[#08090c]/90 p-1.5 pl-5 shadow-[0_12px_40px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-colors focus-within:border-white/45"
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask CORTEX anything about Chinmay (Java, projects, contact)..."
          className="flex-1 bg-transparent text-xs text-white placeholder-white/40 outline-none sm:text-sm"
        />
        <button
          type="button"
          onClick={() => setShowKeyBox((v) => !v)}
          aria-label="Configure Gemini Free API key"
          title="Connect Gemini Free API Key"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/45 transition-colors hover:text-white"
          style={{ color: geminiKey ? theme.primary : undefined }}
        >
          <KeyRound className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={toggleMic}
          aria-label={listening ? "Stop voice input" : "Tap mic to talk"}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all"
          style={{
            borderColor: listening ? theme.primary : "rgba(255,255,255,0.22)",
            backgroundColor: listening ? "rgba(66,139,255,0.2)" : "transparent",
            color: listening ? theme.accent : "#FFFFFF",
          }}
        >
          {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>
      </form>

      <div className="mt-1.5 text-[10px] text-white/40">
        {listening ? "Listening..." : "Type, or tap the mic to talk"}
      </div>
    </div>
  );
}
