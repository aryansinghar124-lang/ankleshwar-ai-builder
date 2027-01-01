"use client";

import { useRef, useState } from "react";
import Link from "next/link";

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
    if (!prompt.trim() || loading) return;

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

      if (!data.code) {
        setError("AI ne empty website response diya. Dobara try karein.");
        return;
      }

      setCode(data.code);
    } catch {
      setError("Network error. Internet connection check karein.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Copy nahi ho paya. Browser clipboard permission check karein.");
    }
  };

  const handleDownload = () => {
    if (!code) return;

    const blob = new Blob([code], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = "my-website.html";
    document.body.appendChild(a);
    a.click();
    a.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <main className="builder-shell">
      <header className="topbar">
        <Link href="/" className="brand">
          <span className="brand-mark">A</span>
          <span className="brand-copy">
            <strong>ANKLESHWAR AI</strong>
            <small>WEBSITE BUILDER</small>
          </span>
        </Link>

        <div className="topbar-right">
          <span className="online-status">
            <span className="status-dot" />
            AI BUILDER ACTIVE
          </span>
        </div>
      </header>

      <section className="hero-section">
        <div className="hero-content">
          <div className="eyebrow">
            <span>✦</span> YOUR BUSINESS, POWERED BY AI
          </div>

          <h1>
            Build your website.
            <span>Bring your ideas to life.</span>
          </h1>

          <p>
            Apne business ka idea likhein ya bolkar batayein.
            AI aapke liye professional website generate karega.
          </p>
        </div>
      </section>

      <section className="workspace">
        <div className="builder-card">
          <div className="section-heading">
            <div>
              <span className="step-label">STEP 01</span>
              <h2>Describe your website</h2>
              <p>Apne business ke baare mein detail mein batayein.</p>
            </div>
            <span className="sparkle-icon">✧</span>
          </div>

          <div className="form-field">
            <label htmlFor="business-prompt">Business prompt</label>

            <textarea
              id="business-prompt"
              rows={5}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Example: Ankleshwar mein meri coaching classes hain. Mujhe courses, fees, admission form aur WhatsApp contact ke saath professional website chahiye..."
            />

            <div className="field-footer">
              <span>Describe your business and requirements</span>
              <span>{prompt.length} characters</span>
            </div>
          </div>

          <div className="voice-row">
            <button
              type="button"
              onClick={handleVoiceInput}
              className={`voice-button ${listening ? "is-listening" : ""}`}
              aria-pressed={listening}
            >
              <span className="button-icon">{listening ? "◉" : "🎙"}</span>
              {listening ? "Listening..." : "Bolkar Likhein"}
            </button>
            <span className="voice-hint">
              {listening ? "Hindi voice recognition active" : "Hindi voice typing available"}
            </span>
          </div>

          <div className="form-divider" />

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="whatsapp-number">WhatsApp number</label>
              <input
                id="whatsapp-number"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="91XXXXXXXXXX"
              />
              <span className="input-hint">Include country code 91</span>
            </div>

            <div className="form-field">
              <label htmlFor="theme-preset">Website theme</label>
              <select
                id="theme-preset"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
              >
                <option value="modern">Modern Clean</option>
                <option value="warm-bakery">Warm Bakery / Cafe</option>
                <option value="industrial-bold">Industrial Bold (GIDC)</option>
              </select>
              <span className="input-hint">Choose your visual style</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="generate-button"
          >
            {loading ? (
              <>
                <span className="loading-spinner" />
                Creating your website...
              </>
            ) : (
              <>
                Generate My Website <span>✦</span>
              </>
            )}
          </button>

          {error && (
            <div className="error-message" role="alert">
              <span>!</span> {error}
            </div>
          )}

          <p className="privacy-note">
            ✦ Your idea is sent securely to the AI generation API.
          </p>
        </div>

        <aside className="info-card">
          <div className="info-icon">✧</div>
          <span className="step-label">YOUR AI WORKSPACE</span>
          <h3>From idea to website.</h3>
          <p>
            Create a professional online presence for your business without
            writing website code manually.
          </p>

          <div className="feature-list">
            <div><span>01</span> Describe your business</div>
            <div><span>02</span> Generate with AI</div>
            <div><span>03</span> Preview your website</div>
            <div><span>04</span> Download your HTML</div>
          </div>

          <div className="info-bottom">
            <span className="status-dot" />
            Ready for your next idea
          </div>
        </aside>
      </section>

      {code && (
        <section className="preview-section">
          <div className="preview-heading">
            <div>
              <span className="step-label">STEP 02</span>
              <h2>Your website preview</h2>
              <p>Your generated website is ready to explore.</p>
            </div>

            <div className="preview-actions">
              <button
                type="button"
                onClick={handleCopy}
                className="secondary-button"
              >
                {copied ? "✓ Copied" : "Copy HTML"}
              </button>

              <button
                type="button"
                onClick={handleDownload}
                className="download-button"
              >
                ↓ Download HTML
              </button>
            </div>
          </div>

          <div className="preview-toolbar">
            <div className="preview-tabs">
              <button
                type="button"
                onClick={() => setViewMode("desktop")}
                className={viewMode === "desktop" ? "active" : ""}
              >
                ▣ Desktop
              </button>

              <button
                type="button"
                onClick={() => setViewMode("mobile")}
                className={viewMode === "mobile" ? "active" : ""}
              >
                ▯ Mobile
              </button>
            </div>

            <span className="preview-ready">
              <span className="status-dot" /> Preview ready
            </span>
          </div>

          <div className="preview-stage">
            <iframe
              title="Generated Website Preview"
              srcDoc={code}
              sandbox="allow-scripts allow-forms allow-popups"
              className={`website-frame ${viewMode === "mobile" ? "mobile-frame" : ""}`}
            />
          </div>
        </section>
      )}

      <footer className="builder-footer">
        <span>ANKLESHWAR AI BUILDER</span>
        <span>Built for ideas. Designed for business. ✦</span>
      </footer>
    </main>
  );
}
