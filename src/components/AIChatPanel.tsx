"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, KeyRound, MessageSquare, Sparkles, Volume2, X } from "lucide-react";
import type { PortfolioConfig } from "@/data/portfolio";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED_QUESTIONS = [
  "Who is Chinmay?",
  "What does he develop?",
  "Which Java technologies does he use?",
  "What projects has he built?",
  "How can he be contacted?",
];

const GEMINI_KEY_STORAGE = "chinmay_gemini_free_key_v1";

export function AIChatPanel({
  open,
  onClose,
  portfolio,
  onSpeakReply,
}: {
  open: boolean;
  onClose: () => void;
  portfolio: PortfolioConfig;
  onSpeakReply?: (text: string, forceSpeak?: boolean) => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "I am CORTEX — Chinmay Agrawal's neural AI assistant, grounded strictly in his verified engineering profile. Ask about his Java & DSA focus, projects, Cloud/AI badges, or how to connect.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [providerMode, setProviderMode] = useState<string>("grounded-local");
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [geminiKey, setGeminiKey] = useState(() =>
    typeof window !== "undefined"
      ? window.localStorage.getItem(GEMINI_KEY_STORAGE) || ""
      : ""
  );
  const scrollRef = useRef<HTMLDivElement>(null);
  const msgSeqRef = useRef(0);

  const nextId = (prefix: string) => {
    msgSeqRef.current += 1;
    return `${prefix}-${msgSeqRef.current}`;
  };

  const saveGeminiKey = (val: string) => {
    setGeminiKey(val);
    try {
      if (val.trim()) window.localStorage.setItem(GEMINI_KEY_STORAGE, val.trim());
      else window.localStorage.removeItem(GEMINI_KEY_STORAGE);
    } catch {
      // Ignore storage errors
    }
  };

  const sendQuestion = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: nextId("u"),
      role: "user",
      content: trimmed,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    setTimeout(() => {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }, 30);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (geminiKey.trim()) {
        headers["x-gemini-key"] = geminiKey.trim();
      }

      const res = await fetch("/api/chat", {
        method: "POST",
        headers,
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          portfolio,
        }),
      });
      const data = (await res.json()) as { reply?: string; provider?: string };
      if (data.provider) setProviderMode(data.provider);
      const replyText =
        data.reply ||
        "I could not retrieve a response right now. Feel free to explore the constellation nodes directly.";
      setMessages((prev) => [
        ...prev,
        {
          id: nextId("a"),
          role: "assistant",
          content: replyText,
        },
      ]);
      if (autoSpeak) {
        onSpeakReply?.(replyText, true);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId("a"),
          role: "assistant",
          content:
            "Connection interrupted. Please try again or reach out via LinkedIn or GitHub.",
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => {
        scrollRef.current?.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: "smooth",
        });
      }, 40);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Talk to CORTEX AI"
          className="fixed right-4 bottom-20 left-4 z-40 flex h-[min(74vh,560px)] flex-col border border-white/15 bg-[#050505]/94 p-5 backdrop-blur-2xl sm:right-8 sm:bottom-20 sm:left-auto sm:w-[430px]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor: "var(--theme-primary, #428BFF)",
                  boxShadow: "0 0 10px var(--theme-primary, #428BFF)",
                }}
              />
              <div>
                <div
                  className="font-mono text-[10px] tracking-[0.24em] uppercase"
                  style={{ color: "var(--theme-accent, #A8D8FF)" }}
                >
                  {"CORTEX // CHINMAY AI"}
                </div>
                <div className="text-[11px] text-white/55">
                  {providerMode === "grounded-local"
                    ? "Grounded Verified Mode"
                    : `Live (${providerMode})`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoSpeak((v) => !v)}
                title={autoSpeak ? "Auto-speak replies on" : "Auto-speak replies off"}
                className={`border px-2 py-1 font-mono text-[9px] uppercase transition-colors ${
                  autoSpeak
                    ? "border-white/30 text-white"
                    : "border-white/10 text-white/40"
                }`}
              >
                <Volume2 className="h-3 w-3" />
              </button>

              <button
                type="button"
                onClick={() => setShowKeyInput((v) => !v)}
                title="Connect Gemini Free API Key"
                className="border border-white/10 p-1 text-white/55 transition-colors hover:border-white/40 hover:text-white"
              >
                <KeyRound className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close AI conversation"
                className="p-1.5 text-white/50 transition-colors hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Optional Gemini Free API Key Config */}
          {showKeyInput && (
            <div className="mt-2.5 border border-white/12 bg-white/[0.03] p-2.5 text-[11px]">
              <div className="mb-1 flex items-center justify-between text-white/75">
                <span>Gemini Free API Key (gemini-3.5-flash-lite)</span>
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline opacity-75 hover:opacity-100"
                >
                  Get Free Key ↗
                </a>
              </div>
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => saveGeminiKey(e.target.value)}
                placeholder="Paste AIza... key (stored locally in browser)"
                className="w-full border border-white/15 bg-black px-2.5 py-1.5 text-xs text-white outline-none focus:border-white/45"
              />
            </div>
          )}

          {/* Messages */}
          <div ref={scrollRef} className="my-4 flex-1 space-y-4 overflow-y-auto pr-1">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div className="mb-1 flex items-center gap-2">
                  <span className="font-mono text-[9px] tracking-[0.2em] text-white/40 uppercase">
                    {m.role === "user" ? "Visitor" : "CORTEX AI"}
                  </span>
                  {m.role === "assistant" && (
                    <button
                      type="button"
                      onClick={() => onSpeakReply?.(m.content, true)}
                      aria-label="Speak response"
                      className="text-white/40 transition-colors hover:text-white"
                    >
                      <Volume2 className="h-2.5 w-2.5" />
                    </button>
                  )}
                </div>
                <p
                  className={`max-w-[90%] text-xs leading-relaxed sm:text-sm ${
                    m.role === "user"
                      ? "border-r-2 border-[#428BFF] pr-3 text-right text-white"
                      : "border-l border-white/20 pl-3 text-[#A8D8FF]/90"
                  }`}
                >
                  {m.content}
                </p>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#428BFF]">
                <Sparkles className="h-3 w-3 animate-spin" />
                <span>THINKING...</span>
              </div>
            )}
          </div>

          {/* Quick suggested questions */}
          <div className="mb-3 flex flex-wrap gap-1.5">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => void sendQuestion(q)}
                className="border border-white/12 bg-white/[0.03] px-2.5 py-1 text-[10px] text-white/70 transition-colors hover:border-[#428BFF]/60 hover:text-white"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuestion(input);
            }}
            className="flex items-center gap-2 border-t border-white/10 pt-3"
          >
            <MessageSquare
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: "var(--theme-primary, #428BFF)" }}
            />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Chinmay..."
              className="flex-1 bg-transparent text-xs text-white placeholder-white/35 outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-7 w-7 items-center justify-center border border-white/20 text-white transition-colors hover:bg-white/10 disabled:opacity-35"
              style={{ borderColor: "var(--theme-primary, #428BFF)" }}
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </form>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
