"use client";

import { useRef, useState } from "react";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [phone, setPhone] = useState("919825000000");
  const [theme, setTheme] = useState("modern");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");
  const [copied, setCopied] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const handleVoiceInput = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechCtor) {
      setError("Is browser mein voice typing support nahi hai. Chrome use karein.");
      return;
    }

    setError("");
    const recognition = new SpeechCtor();
    recognition.lang = "hi-IN";
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const spoken = event.results[0]?.[0]?.transcript || "";
      if (spoken) {
        setPrompt((prev) => (prev ? `${prev} ${spoken}` : spoken));
      }
    };

    recognition.onerror = () => {
      setError("Mic access ya voice recognition mein problem aayi.");
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError("");
    setCopied(false);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, phone, theme }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Code generate nahi ho paya");
        return;
      }

      setCode(data.code || "");
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!code) return;
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!code) return;
    const blob = new Blob([code], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-website.html";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-bold">
            Ankleshwar AI App & Website Builder
          </h1>
          <p className="text-slate-400 text-sm">
            Apne mobile se bolkar ya likhkar 10 second mein apni website banayein.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-900 p-4 rounded-xl border border-slate-800">
          <div className="md:col-span-3">
            <label className="block text-xs text-slate-400 mb-1">Business Prompt</label>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Jaise: Ankleshwar mein meri cake shop hai, WhatsApp order aur menu ke saath website banao..."
              className="w-full rounded-lg bg-slate-950 border border-slate-700 p-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">WhatsApp Number (with 91)</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Theme Preset</label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            >
              <option value="modern">Modern Clean</option>
              <option value="warm-bakery">Warm Bakery / Cafe</option>
              <option value="industrial-bold">Industrial Bold (GIDC)</option>
            </select>
          </div>

          <div className="flex items-end gap-2">
            <button
              type="button"
              onClick={handleVoiceInput}
              className={`rounded-lg px-3 py-2.5 text-sm font-medium border transition ${
                listening
                  ? "bg-amber-500/20 border-amber-400 text-amber-200"
                  : "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-100"
              }`}
            >
              {listening ? "Sun raha hai..." : "Bolkar Likhein"}
            </button>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading}
              className="flex-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold py-2.5 px-4 transition"
            >
              {loading ? "Ban raha hai..." : "Website Banayein"}
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-lg bg-red-950/60 border border-red-700 text-red-200 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {code && (
          <div className="space-y-3 bg-slate-900 p-4 rounded-xl border border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setViewMode("desktop")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                    viewMode === "desktop" ? "bg-slate-100 text-slate-950" : "bg-slate-800 text-slate-300"
                  }`}
                >
                  Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("mobile")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                    viewMode === "mobile" ? "bg-slate-100 text-slate-950" : "bg-slate-800 text-slate-300"
                  }`}
                >
                  Mobile
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 hover:bg-slate-700"
                >
                  {copied ? "Copied" : "Copy HTML"}
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="px-3 py-1.5 rounded-lg text-xs bg-emerald-600 hover:bg-emerald-500 text-white"
                >
                  Download HTML
                </button>
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-lg overflow-x-auto">
              <iframe
                title="Generated Website Preview"
                srcDoc={code}
                className={`h-[600px] bg-white rounded-md border border-slate-800 transition-all ${
                  viewMode === "mobile" ? "w-[390px] mx-auto block" : "w-full"
                }`}
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
