"use client";

import { useState, useCallback, useEffect, useRef } from "react";

interface PlaybookSection {
  title: string;
  description: string;
  prompt: string;
}

interface PlaybookResult {
  businessSummary: string;
  sections: PlaybookSection[];
}

const STEP_LABELS = [
  "Scraping website...",
  "Analyzing business...",
  "Building AI playbook...",
  "Finalizing prompts...",
];

const SECTION_ICONS = [
  // Gap Mapping
  <svg key="gap" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>,
  // Time Protection
  <svg key="time" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>,
  // Speed Plays
  <svg key="speed" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>,
  // Documentation
  <svg key="docs" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>,
];

const SECTION_COLORS = [
  { border: "border-blue-500/30", bg: "bg-blue-500/10", text: "text-blue-400", badge: "bg-blue-500/20 text-blue-300" },
  { border: "border-emerald-500/30", bg: "bg-emerald-500/10", text: "text-emerald-400", badge: "bg-emerald-500/20 text-emerald-300" },
  { border: "border-amber-500/30", bg: "bg-amber-500/10", text: "text-amber-400", badge: "bg-amber-500/20 text-amber-300" },
  { border: "border-purple-500/30", bg: "bg-purple-500/10", text: "text-purple-400", badge: "bg-purple-500/20 text-purple-300" },
];

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [text]);

  return (
    <button
      onClick={handleCopy}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer ${
        copied
          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
          : "bg-white/5 text-slate-400 border border-white/10 hover:bg-white/10 hover:text-slate-200"
      }`}
    >
      {copied ? (
        <>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
            <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
          </svg>
          Copied!
        </>
      ) : (
        <>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
            <path d="M7 3.5A1.5 1.5 0 018.5 2h3.879a1.5 1.5 0 011.06.44l3.122 3.12A1.5 1.5 0 0117 6.622V12.5a1.5 1.5 0 01-1.5 1.5h-1v-3.379a3 3 0 00-.879-2.121L10.5 5.379A3 3 0 008.379 4.5H7v-1z" />
            <path d="M4.5 6A1.5 1.5 0 003 7.5v9A1.5 1.5 0 004.5 18h7a1.5 1.5 0 001.5-1.5v-5.879a1.5 1.5 0 00-.44-1.06L9.44 6.439A1.5 1.5 0 008.378 6H4.5z" />
          </svg>
          Copy Prompt
        </>
      )}
    </button>
  );
}

function SectionCard({
  section,
  index,
}: {
  section: PlaybookSection;
  index: number;
}) {
  const [expanded, setExpanded] = useState(index === 0);
  const colors = SECTION_COLORS[index];

  return (
    <div
      className={`animate-fade-in-up border ${colors.border} rounded-2xl bg-card/50 backdrop-blur-sm overflow-hidden transition-all duration-300`}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-4 p-5 text-left cursor-pointer hover:bg-white/[0.02] transition-colors"
      >
        <div className={`flex-shrink-0 p-2.5 rounded-xl ${colors.bg} ${colors.text}`}>
          {SECTION_ICONS[index]}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 mb-1">
            <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${colors.badge}`}>
              Step {index + 1}
            </span>
            <h3 className="font-semibold text-white text-base">
              {section.title}
            </h3>
          </div>
          <p className="text-sm text-muted line-clamp-1">{section.description}</p>
        </div>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className={`w-5 h-5 text-muted flex-shrink-0 transition-transform duration-200 ${
            expanded ? "rotate-180" : ""
          }`}
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {expanded && (
        <div className="px-5 pb-5 border-t border-white/5">
          <div className="flex justify-end pt-3 pb-2">
            <CopyButton text={section.prompt} />
          </div>
          <div className="relative">
            <pre className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300 bg-black/30 border border-white/5 rounded-xl p-4 font-mono max-h-96 overflow-y-auto">
              {section.prompt}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

function LoadingState({ step }: { step: number }) {
  return (
    <div className="w-full max-w-xl mx-auto py-20">
      <div className="flex flex-col items-center gap-8">
        {/* Animated orb */}
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 rounded-full bg-accent/20 animate-ping" />
          <div className="absolute inset-2 rounded-full bg-accent/30 animate-pulse" />
          <div className="absolute inset-4 rounded-full bg-accent/50 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-white animate-spin" style={{ animationDuration: "3s" }}>
              <path d="M12 2a10 10 0 0 1 10 10" />
              <path d="M12 6a6 6 0 0 1 6 6" />
              <path d="M12 10a2 2 0 0 1 2 2" />
            </svg>
          </div>
        </div>

        {/* Step indicators */}
        <div className="flex flex-col gap-3 w-full max-w-xs">
          {STEP_LABELS.map((label, i) => (
            <div key={label} className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full flex-shrink-0 transition-all duration-500 ${
                i < step ? "bg-emerald-400 scale-100" : i === step ? "bg-accent animate-pulse-dot scale-125" : "bg-slate-700 scale-100"
              }`} />
              <span className={`text-sm transition-colors duration-300 ${
                i < step ? "text-emerald-400" : i === step ? "text-white font-medium" : "text-slate-600"
              }`}>
                {label}
              </span>
              {i < step && (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 text-emerald-400 ml-auto">
                  <path fillRule="evenodd" d="M12.416 3.376a.75.75 0 01.208 1.04l-5 7.5a.75.75 0 01-1.154.114l-3-3a.75.75 0 011.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 011.04-.207z" clipRule="evenodd" />
                </svg>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function InstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<Event | null>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowBanner(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", () => {
      setInstalled(true);
      setShowBanner(false);
    });
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = useCallback(async () => {
    if (!deferredPrompt) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (deferredPrompt as any).prompt();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (deferredPrompt as any).userChoice;
    setDeferredPrompt(null);
    setShowBanner(false);
  }, [deferredPrompt]);

  if (!showBanner || installed) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-80 z-50 animate-fade-in-up">
      <div className="bg-card border border-card-border rounded-2xl p-4 shadow-2xl shadow-black/50 backdrop-blur-xl">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center flex-shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-accent">
              <path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.235a.75.75 0 10-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.129V2.75z" />
              <path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white">Install App</p>
            <p className="text-xs text-muted mt-0.5">Add to home screen for a native experience</p>
          </div>
          <button
            onClick={() => setShowBanner(false)}
            className="text-slate-500 hover:text-white transition-colors cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
        </div>
        <button
          onClick={handleInstall}
          className="mt-3 w-full h-9 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium transition-all cursor-pointer"
        >
          Install
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<PlaybookResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const swRegistered = useRef(false);

  // Register service worker
  useEffect(() => {
    if (swRegistered.current) return;
    swRegistered.current = true;
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!url.trim() || loading) return;

      setLoading(true);
      setError(null);
      setResult(null);
      setLoadingStep(0);

      // Simulate step progress while API works
      const stepTimer = setInterval(() => {
        setLoadingStep((s) => (s < STEP_LABELS.length - 1 ? s + 1 : s));
      }, 3000);

      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: url.trim() }),
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Something went wrong");
        }

        setLoadingStep(STEP_LABELS.length);
        // Brief pause so user sees "complete" state
        await new Promise((r) => setTimeout(r, 500));
        setResult(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An unexpected error occurred");
      } finally {
        clearInterval(stepTimer);
        setLoading(false);
      }
    },
    [url, loading]
  );

  const handleReset = useCallback(() => {
    setResult(null);
    setError(null);
    setUrl("");
    setLoadingStep(0);
  }, []);

  return (
    <div className="flex flex-col flex-1">
      {/* Header */}
      <header className="border-b border-white/5 bg-card/30 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-accent/20 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-accent">
                <path d="M15.98 1.804a1 1 0 00-1.96 0l-.24 1.192a1 1 0 01-.784.785l-1.192.238a1 1 0 000 1.962l1.192.238a1 1 0 01.785.785l.238 1.192a1 1 0 001.962 0l.238-1.192a1 1 0 01.785-.785l1.192-.238a1 1 0 000-1.962l-1.192-.238a1 1 0 01-.785-.785l-.238-1.192zM6.949 5.684a1 1 0 00-1.898 0l-.683 2.051a1 1 0 01-.633.633l-2.051.683a1 1 0 000 1.898l2.051.684a1 1 0 01.633.632l.683 2.051a1 1 0 001.898 0l.683-2.051a1 1 0 01.633-.633l2.051-.683a1 1 0 000-1.898l-2.051-.683a1 1 0 01-.633-.633L6.95 5.684zM13.949 13.684a1 1 0 00-1.898 0l-.184.551a1 1 0 01-.632.633l-.551.183a1 1 0 000 1.898l.551.183a1 1 0 01.633.633l.183.551a1 1 0 001.898 0l.184-.551a1 1 0 01.632-.633l.551-.183a1 1 0 000-1.898l-.551-.184a1 1 0 01-.633-.632l-.183-.551z" />
              </svg>
            </div>
            <span className="font-semibold text-sm text-white">AI Department Planner</span>
          </div>
          {result && (
            <button
              onClick={handleReset}
              className="text-xs text-muted hover:text-white transition-colors cursor-pointer"
            >
              Start over
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {/* Hero + Input */}
        {!result && !loading && (
          <section className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-16 sm:py-24">
            <div className="max-w-2xl mx-auto text-center animate-fade-in-up">
              {/* Decorative glow */}
              <div className="relative inline-block mb-8">
                <div className="absolute -inset-4 bg-accent/10 rounded-full blur-2xl" />
                <div className="relative inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-medium">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
                    <path d="M15.98 1.804a1 1 0 00-1.96 0l-.24 1.192a1 1 0 01-.784.785l-1.192.238a1 1 0 000 1.962l1.192.238a1 1 0 01.785.785l.238 1.192a1 1 0 001.962 0l.238-1.192a1 1 0 01.785-.785l1.192-.238a1 1 0 000-1.962l-1.192-.238a1 1 0 01-.785-.785l-.238-1.192z" />
                  </svg>
                  Powered by AI Analysis
                </div>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.1] mb-5">
                Replace a{" "}
                <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                  $2M Team
                </span>
                <br />
                with a{" "}
                <span className="bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
                  $500/mo
                </span>{" "}
                AI Stack
              </h1>

              <p className="text-lg sm:text-xl text-muted max-w-lg mx-auto mb-10 leading-relaxed">
                Enter your business URL. Get a personalized AI department
                playbook in 60 seconds.
              </p>

              {/* URL Input Form */}
              <form
                onSubmit={handleSubmit}
                className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto"
              >
                <div className="flex-1 relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4.5 h-4.5">
                      <path d="M12.232 4.232a2.5 2.5 0 013.536 3.536l-1.225 1.224a.75.75 0 001.061 1.06l1.224-1.224a4 4 0 00-5.656-5.656l-3 3a4 4 0 00.225 5.865.75.75 0 00.977-1.138 2.5 2.5 0 01-.142-3.667l3-3z" />
                      <path d="M11.603 7.963a.75.75 0 00-.977 1.138 2.5 2.5 0 01.142 3.667l-3 3a2.5 2.5 0 01-3.536-3.536l1.225-1.224a.75.75 0 00-1.061-1.06l-1.224 1.224a4 4 0 105.656 5.656l3-3a4 4 0 00-.225-5.865z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="yourcompany.com"
                    className="w-full h-12 pl-10 pr-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50 transition-all"
                    autoFocus
                  />
                </div>
                <button
                  type="submit"
                  disabled={!url.trim()}
                  className="h-12 px-6 rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium text-sm transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                    <path d="M15.98 1.804a1 1 0 00-1.96 0l-.24 1.192a1 1 0 01-.784.785l-1.192.238a1 1 0 000 1.962l1.192.238a1 1 0 01.785.785l.238 1.192a1 1 0 001.962 0l.238-1.192a1 1 0 01.785-.785l1.192-.238a1 1 0 000-1.962l-1.192-.238a1 1 0 01-.785-.785l-.238-1.192zM6.949 5.684a1 1 0 00-1.898 0l-.683 2.051a1 1 0 01-.633.633l-2.051.683a1 1 0 000 1.898l2.051.684a1 1 0 01.633.632l.683 2.051a1 1 0 001.898 0l.683-2.051a1 1 0 01.633-.633l2.051-.683a1 1 0 000-1.898l-2.051-.683a1 1 0 01-.633-.633L6.95 5.684z" />
                  </svg>
                  Generate Playbook
                </button>
              </form>

              {/* Error message */}
              {error && (
                <div className="mt-6 animate-fade-in-up flex items-center gap-2 justify-center text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 max-w-lg mx-auto">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 flex-shrink-0">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                  </svg>
                  {error}
                </div>
              )}
            </div>

            {/* Feature pills */}
            <div className="flex flex-wrap justify-center gap-3 mt-16 max-w-lg mx-auto">
              {["Gap Mapping", "Time Protection", "Speed Plays", "AI Playbook"].map(
                (feature, i) => (
                  <span
                    key={feature}
                    className={`text-xs px-3 py-1.5 rounded-full border ${SECTION_COLORS[i].badge} ${SECTION_COLORS[i].border}`}
                  >
                    {feature}
                  </span>
                )
              )}
            </div>
          </section>
        )}

        {/* Loading State */}
        {loading && <LoadingState step={loadingStep} />}

        {/* Results */}
        {result && (
          <section className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14">
            {/* Business summary */}
            <div className="mb-8 animate-fade-in-up">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 text-emerald-400">
                    <path fillRule="evenodd" d="M12.416 3.376a.75.75 0 01.208 1.04l-5 7.5a.75.75 0 01-1.154.114l-3-3a.75.75 0 011.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 011.04-.207z" clipRule="evenodd" />
                  </svg>
                </div>
                <h2 className="text-sm font-semibold text-emerald-400 uppercase tracking-wide">
                  Business Analysis Complete
                </h2>
              </div>
              <div className="bg-card/50 border border-card-border rounded-xl p-4">
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {result.businessSummary}
                </p>
              </div>
            </div>

            {/* Section header */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-1">
                Your AI Department Playbook
              </h2>
              <p className="text-sm text-muted">
                4 personalized prompt sets based on Jodie Cook&apos;s framework.
                Copy any prompt and paste it into ChatGPT, Claude, or your
                preferred AI.
              </p>
            </div>

            {/* Section cards */}
            <div className="flex flex-col gap-4">
              {result.sections.map((section, i) => (
                <SectionCard key={section.title} section={section} index={i} />
              ))}
            </div>

            {/* Copy all */}
            <div className="mt-8 flex justify-center">
              <CopyButton
                text={result.sections.map((s, i) => `--- STEP ${i + 1}: ${s.title.toUpperCase()} ---\n\n${s.prompt}`).join("\n\n\n")}
              />
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-6 text-center">
        <p className="text-xs text-slate-500">
          Inspired by{" "}
          <a
            href="https://www.forbes.com/sites/jodiecook/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-400 hover:text-white transition-colors underline underline-offset-2"
          >
            Jodie Cook&apos;s Forbes framework
          </a>
        </p>
      </footer>

      {/* PWA Install Banner */}
      <InstallBanner />
    </div>
  );
}
