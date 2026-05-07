"use client";

import { useState, useCallback, useRef } from "react";
import {
  BookOpen,
  Crosshair,
  FileText,
  Sparkles,
  Upload,
  Key,
  ShieldCheck,
  Camera,
  SlidersHorizontal,
  CircleAlert,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Zap,
  Eye,
} from "lucide-react";
import {
  CRITERIA,
  GRADES,
  RESTORATION_LABELS,
  calculateGrade,
  getSubmitRecommendation,
  OPENAI_GRADING_PROMPT,
  FEES,
  type RestorationLevel,
} from "./grading-data";

type Mode = "manual" | "ai";

interface AIResult {
  scores: Record<string, number>;
  restoration: RestorationLevel;
  overallGrade: number;
  confidence: string;
  notes: string;
}

const CRITERION_ICONS: Record<string, React.ReactNode> = {
  cover: <BookOpen size={20} />,
  spine: <Eye size={20} />,
  corners: <Sparkles size={20} />,
  centering: <Crosshair size={20} />,
  pages: <FileText size={20} />,
};

function LoadingDots() {
  return (
    <span className="inline-flex gap-1.5 items-center">
      <span className="loading-dot w-2 h-2 rounded-full bg-[var(--color-coral)] inline-block" />
      <span className="loading-dot w-2 h-2 rounded-full bg-[var(--color-coral)] inline-block" />
      <span className="loading-dot w-2 h-2 rounded-full bg-[var(--color-coral)] inline-block" />
    </span>
  );
}

function GradeRing({ grade, color }: { grade: number; color: string }) {
  return (
    <div
      className="relative flex items-center justify-center w-[130px] h-[130px] rounded-full border-[3px] border-[var(--color-ink)]"
      style={{ backgroundColor: color + "20", boxShadow: `4px 4px 0 var(--color-ink)` }}
    >
      <span className="font-display font-extrabold text-5xl" style={{ color }}>
        {grade.toFixed(1)}
      </span>
    </div>
  );
}

function VerdictBadge({ verdict }: { verdict: "submit" | "maybe" | "skip" }) {
  if (verdict === "submit") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 border-[var(--color-ink)] bg-[var(--color-grass)] text-sm font-semibold">
        <CheckCircle2 size={16} /> Submit it
      </span>
    );
  }
  if (verdict === "maybe") {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 border-[var(--color-ink)] bg-[var(--color-mustard)] text-sm font-semibold">
        <CircleAlert size={16} /> Depends on the book
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 border-[var(--color-ink)] bg-[var(--color-coral)] text-white text-sm font-semibold">
      <XCircle size={16} /> Sell raw
    </span>
  );
}

export default function Home() {
  const [mode, setMode] = useState<Mode>("manual");
  const [scores, setScores] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    for (const c of CRITERIA) initial[c.id] = 7;
    return initial;
  });
  const [restoration, setRestoration] = useState<RestorationLevel>("none");
  const [showReference, setShowReference] = useState(false);

  // AI mode state
  const [apiKey, setApiKey] = useState("");
  const [apiKeyVisible, setApiKeyVisible] = useState(false);
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AIResult | null>(null);
  const [aiError, setAiError] = useState("");
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Load key from localStorage on mount
  const [keyLoaded, setKeyLoaded] = useState(false);
  if (!keyLoaded && typeof window !== "undefined") {
    const saved = localStorage.getItem("covergrail_openai_key");
    if (saved) setApiKey(saved);
    setKeyLoaded(true);
  }

  const saveApiKey = (key: string) => {
    setApiKey(key);
    if (typeof window !== "undefined") {
      if (key) localStorage.setItem("covergrail_openai_key", key);
      else localStorage.removeItem("covergrail_openai_key");
    }
  };

  const result = calculateGrade(scores, restoration);
  const recommendation = getSubmitRecommendation(result.grade);

  const aiGradeResult = aiResult
    ? calculateGrade(aiResult.scores, aiResult.restoration)
    : null;
  const aiRecommendation = aiGradeResult
    ? getSubmitRecommendation(aiGradeResult.grade)
    : null;

  const handleSlider = (id: string, val: number) => {
    setScores((prev) => ({ ...prev, [id]: val }));
  };

  const handlePhotoUpload = useCallback(
    (slot: string, file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotos((prev) => ({ ...prev, [slot]: e.target?.result as string }));
      };
      reader.readAsDataURL(file);
    },
    []
  );

  const handleDrop = (slot: string) => (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) handlePhotoUpload(slot, file);
  };

  const handleFileInput = (slot: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handlePhotoUpload(slot, file);
  };

  const runAIScan = async () => {
    if (!apiKey) {
      setAiError("Please enter your OpenAI API key first.");
      return;
    }
    const photoSlots = Object.keys(photos);
    if (photoSlots.length === 0) {
      setAiError("Please upload at least the front cover photo.");
      return;
    }

    setAiLoading(true);
    setAiError("");
    setAiResult(null);

    try {
      const imageContent = Object.entries(photos).map(([slot, dataUrl]) => ({
        type: "image_url" as const,
        image_url: { url: dataUrl, detail: "high" as const },
      }));

      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o",
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: OPENAI_GRADING_PROMPT },
                ...imageContent,
              ],
            },
          ],
          max_tokens: 1000,
          temperature: 0.3,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(
          errData?.error?.message ?? `API error: ${response.status}`
        );
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content ?? "";
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("Could not parse grading response.");

      const parsed: AIResult = JSON.parse(jsonMatch[0]);
      setAiResult(parsed);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Unknown error occurred");
    } finally {
      setAiLoading(false);
    }
  };

  const getLevelLabel = (criterionId: string, score: number): string => {
    const criterion = CRITERIA.find((c) => c.id === criterionId);
    if (!criterion) return "";
    const level = criterion.levels.find((l) => score >= l.min && score <= l.max);
    return level?.label ?? "";
  };

  const getLevelDetail = (criterionId: string, score: number): string => {
    const criterion = CRITERIA.find((c) => c.id === criterionId);
    if (!criterion) return "";
    const level = criterion.levels.find((l) => score >= l.min && score <= l.max);
    return level?.detail ?? "";
  };

  const photoSlots = [
    { id: "front", label: "Front Cover", required: true },
    { id: "back", label: "Back Cover", required: false },
    { id: "spine", label: "Spine", required: false },
  ];

  return (
    <div className="min-h-screen pb-20">
      {/* Hero */}
      <header className="max-w-3xl mx-auto px-4 pt-12 pb-8 text-center">
        <div className="inline-block mb-4">
          <span className="font-hand text-lg text-[var(--color-ink-soft)]">
            &#x2190; stop guessing
          </span>
        </div>
        <h1 className="font-display font-extrabold text-5xl sm:text-6xl mb-4 leading-tight">
          Cover<span className="highlight">Grail</span>
        </h1>
        <p className="text-lg text-[var(--color-ink-soft)] max-w-xl mx-auto mb-6">
          Know your comic&rsquo;s grade before you pay ${FEES.cgcStandard} to
          find out. Rate it yourself or let AI scan it.
        </p>

        {/* Mode Tabs */}
        <div className="inline-flex gap-3">
          <button
            onClick={() => setMode("manual")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-[var(--color-ink)] font-semibold text-sm transition-all ${
              mode === "manual"
                ? "bg-[var(--color-coral)] text-white shadow-[2px_2px_0_var(--color-ink)] translate-x-[2px] translate-y-[2px]"
                : "bg-[var(--color-paper)] text-[var(--color-ink)] shadow-[4px_4px_0_var(--color-ink)] hover:shadow-[2px_2px_0_var(--color-ink)] hover:translate-x-[2px] hover:translate-y-[2px]"
            }`}
          >
            <SlidersHorizontal size={16} /> Manual Score
          </button>
          <button
            onClick={() => setMode("ai")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-[var(--color-ink)] font-semibold text-sm transition-all ${
              mode === "ai"
                ? "bg-[var(--color-coral)] text-white shadow-[2px_2px_0_var(--color-ink)] translate-x-[2px] translate-y-[2px]"
                : "bg-[var(--color-paper)] text-[var(--color-ink)] shadow-[4px_4px_0_var(--color-ink)] hover:shadow-[2px_2px_0_var(--color-ink)] hover:translate-x-[2px] hover:translate-y-[2px]"
            }`}
          >
            <Camera size={16} /> AI Scan
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4">
        {/* ── MANUAL MODE ── */}
        {mode === "manual" && (
          <div className="animate-in space-y-6">
            {/* Criteria Sliders */}
            {CRITERIA.map((criterion) => (
              <div key={criterion.id} className="card-static p-5">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[var(--color-coral)]">
                    {CRITERION_ICONS[criterion.id]}
                  </span>
                  <h3 className="font-display font-bold text-lg">
                    {criterion.name}
                  </h3>
                  <span className="ml-auto font-display font-bold text-2xl">
                    {scores[criterion.id].toFixed(1)}
                  </span>
                </div>
                <p className="text-sm text-[var(--color-ink-soft)] mb-3">
                  {criterion.description}
                </p>
                <input
                  type="range"
                  min="0.5"
                  max="10"
                  step="0.5"
                  value={scores[criterion.id]}
                  onChange={(e) =>
                    handleSlider(criterion.id, parseFloat(e.target.value))
                  }
                  className="w-full mb-2"
                />
                <div className="flex justify-between text-xs text-[var(--color-ink-soft)]">
                  <span>0.5</span>
                  <span className="font-semibold text-[var(--color-ink)]">
                    {getLevelLabel(criterion.id, scores[criterion.id])}
                  </span>
                  <span>10.0</span>
                </div>
                <p className="text-xs text-[var(--color-ink-soft)] mt-1.5 italic">
                  {getLevelDetail(criterion.id, scores[criterion.id])}
                </p>
              </div>
            ))}

            {/* Restoration */}
            <div className="card-static p-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-[var(--color-coral)]">
                  <ShieldCheck size={20} />
                </span>
                <h3 className="font-display font-bold text-lg">Restoration</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  Object.entries(RESTORATION_LABELS) as [
                    RestorationLevel,
                    (typeof RESTORATION_LABELS)[RestorationLevel]
                  ][]
                ).map(([key, info]) => (
                  <button
                    key={key}
                    onClick={() => setRestoration(key)}
                    className={`p-3 rounded-xl border-2 border-[var(--color-ink)] text-left transition-all ${
                      restoration === key
                        ? "bg-[var(--color-mustard)] shadow-[2px_2px_0_var(--color-ink)] translate-x-[2px] translate-y-[2px]"
                        : "bg-[var(--color-paper)] shadow-[4px_4px_0_var(--color-ink)] hover:shadow-[2px_2px_0_var(--color-ink)] hover:translate-x-[2px] hover:translate-y-[2px]"
                    }`}
                  >
                    <span className="font-semibold text-sm block">
                      {info.label}
                    </span>
                    <span className="text-xs text-[var(--color-ink-soft)] block mt-1">
                      {info.detail}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Result Card */}
            <div className="card-static p-6 animate-in">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <GradeRing grade={result.grade} color={result.color} />
                <div className="flex-1 text-center sm:text-left">
                  <h2 className="font-display font-extrabold text-3xl mb-1">
                    {result.label}
                  </h2>
                  <p className="text-[var(--color-ink-soft)] mb-3">
                    Confidence: {result.confidence}
                    {restoration !== "none" && (
                      <span className="ml-2 text-[var(--color-coral)]">
                        (Restoration detected)
                      </span>
                    )}
                  </p>
                  <VerdictBadge verdict={recommendation.verdict} />
                  <p className="text-sm text-[var(--color-ink-soft)] mt-3">
                    {recommendation.reason}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── AI SCAN MODE ── */}
        {mode === "ai" && (
          <div className="animate-in space-y-6">
            {/* API Key */}
            <div className="card-static p-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-[var(--color-coral)]">
                  <Key size={20} />
                </span>
                <h3 className="font-display font-bold text-lg">
                  OpenAI API Key
                </h3>
              </div>
              <p className="text-sm text-[var(--color-ink-soft)] mb-3">
                Your key stays in your browser only. Never sent to us. Uses
                GPT-4o vision for analysis.
              </p>
              <div className="flex gap-2">
                <input
                  type={apiKeyVisible ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => saveApiKey(e.target.value)}
                  placeholder="sk-..."
                  className="flex-1 px-4 py-2.5 rounded-xl border-2 border-[var(--color-ink)] bg-[var(--color-paper)] font-mono text-sm focus:outline-none focus:border-[var(--color-coral)]"
                />
                <button
                  onClick={() => setApiKeyVisible(!apiKeyVisible)}
                  className="btn-secondary text-sm !py-2 !px-3"
                >
                  {apiKeyVisible ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Photo Upload */}
            <div className="card-static p-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-[var(--color-coral)]">
                  <Upload size={20} />
                </span>
                <h3 className="font-display font-bold text-lg">
                  Upload Photos
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {photoSlots.map((slot) => (
                  <div key={slot.id}>
                    <label className="text-sm font-semibold block mb-2">
                      {slot.label}
                      {slot.required && (
                        <span className="text-[var(--color-coral)]"> *</span>
                      )}
                    </label>
                    <div
                      className={`drop-zone flex flex-col items-center justify-center p-4 min-h-[160px] ${
                        photos[slot.id] ? "!border-solid !border-[var(--color-grass)]" : ""
                      }`}
                      onClick={() => fileInputRefs.current[slot.id]?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={handleDrop(slot.id)}
                    >
                      {photos[slot.id] ? (
                        <img
                          src={photos[slot.id]}
                          alt={slot.label}
                          className="max-h-[140px] rounded-lg object-contain"
                        />
                      ) : (
                        <>
                          <Camera
                            size={28}
                            className="text-[var(--color-ink-soft)] mb-2"
                          />
                          <span className="text-xs text-[var(--color-ink-soft)] text-center">
                            Drop or tap
                          </span>
                        </>
                      )}
                      <input
                        ref={(el) => { fileInputRefs.current[slot.id] = el; }}
                        type="file"
                        accept="image/*"
                        onChange={handleFileInput(slot.id)}
                        className="hidden"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Analyze Button */}
            <button
              onClick={runAIScan}
              disabled={aiLoading || !apiKey || Object.keys(photos).length === 0}
              className="btn-primary w-full justify-center text-lg !py-4"
            >
              {aiLoading ? (
                <>
                  Analyzing <LoadingDots />
                </>
              ) : (
                <>
                  <Zap size={20} /> Analyze Comic
                </>
              )}
            </button>

            {aiError && (
              <div className="card-flat p-4 !bg-red-50 !border-[var(--color-coral)]">
                <p className="text-sm text-[var(--color-coral)] font-semibold">
                  {aiError}
                </p>
              </div>
            )}

            {/* AI Result */}
            {aiResult && aiGradeResult && aiRecommendation && (
              <div className="animate-in space-y-4">
                <div className="card-static p-6">
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <GradeRing
                      grade={aiGradeResult.grade}
                      color={aiGradeResult.color}
                    />
                    <div className="flex-1 text-center sm:text-left">
                      <h2 className="font-display font-extrabold text-3xl mb-1">
                        {aiGradeResult.label}
                      </h2>
                      <p className="text-[var(--color-ink-soft)] mb-3">
                        AI Confidence: {aiResult.confidence}
                        {aiResult.restoration !== "none" && (
                          <span className="ml-2 text-[var(--color-coral)]">
                            (Restoration: {aiResult.restoration})
                          </span>
                        )}
                      </p>
                      <VerdictBadge verdict={aiRecommendation.verdict} />
                      <p className="text-sm text-[var(--color-ink-soft)] mt-3">
                        {aiRecommendation.reason}
                      </p>
                    </div>
                  </div>
                </div>

                {/* AI Score Breakdown */}
                <div className="card-static p-5">
                  <h3 className="font-display font-bold text-lg mb-4">
                    Score Breakdown
                  </h3>
                  <div className="space-y-3">
                    {CRITERIA.map((c) => {
                      const s = aiResult.scores[c.id] ?? 0;
                      return (
                        <div key={c.id} className="flex items-center gap-3">
                          <span className="text-[var(--color-coral)] shrink-0">
                            {CRITERION_ICONS[c.id]}
                          </span>
                          <span className="text-sm font-semibold w-32 shrink-0">
                            {c.name}
                          </span>
                          <div className="flex-1 h-3 bg-[#e5e0d5] rounded-full border border-[var(--color-ink)] overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${(s / 10) * 100}%`,
                                backgroundColor:
                                  s >= 9
                                    ? "var(--color-grass)"
                                    : s >= 7
                                    ? "var(--color-teal)"
                                    : s >= 5
                                    ? "var(--color-mustard)"
                                    : "var(--color-coral)",
                              }}
                            />
                          </div>
                          <span className="font-display font-bold text-lg w-10 text-right">
                            {s.toFixed(1)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  {aiResult.notes && (
                    <p className="text-sm text-[var(--color-ink-soft)] mt-4 italic border-t border-[#e5e0d5] pt-3">
                      {aiResult.notes}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── GRADE REFERENCE ── */}
        <div className="mt-10">
          <button
            onClick={() => setShowReference(!showReference)}
            className="btn-secondary w-full justify-center"
          >
            <HelpCircle size={16} />
            CGC Grade Reference
            {showReference ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          {showReference && (
            <div className="mt-4 card-static p-5 animate-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {GRADES.filter((_, i) => i % 2 === 0).map((g) => (
                  <div
                    key={g.value}
                    className="flex items-center gap-3 py-1.5"
                  >
                    <span
                      className="w-12 text-center font-display font-bold text-sm py-0.5 rounded-lg border border-[var(--color-ink)]"
                      style={{ backgroundColor: g.color + "30", color: g.color }}
                    >
                      {g.value}
                    </span>
                    <span className="font-semibold text-sm">{g.label}</span>
                    <span className="text-xs text-[var(--color-ink-soft)] hidden sm:inline">
                      {g.description}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-[#e5e0d5]">
                <h4 className="font-display font-bold mb-2">
                  Should I Submit?
                </h4>
                <div className="space-y-2 text-sm">
                  <p>
                    <span className="font-semibold">CGC Standard:</span> $
                    {FEES.cgcStandard} + ~${FEES.shipping} shipping = $
                    {FEES.cgcStandard + FEES.shipping} total
                  </p>
                  <p>
                    <span className="font-semibold">CBCS Standard:</span> $
                    {FEES.cbcsStandard} + ~${FEES.shipping} shipping = $
                    {FEES.cbcsStandard + FEES.shipping} total
                  </p>
                  <p className="text-[var(--color-ink-soft)]">
                    Rule of thumb: submit if the graded value exceeds raw value
                    by at least $65 (the fee). Books grading below 7.0 rarely
                    justify the cost unless they&rsquo;re keys.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center text-xs text-[var(--color-ink-soft)] space-y-1">
          <p className="font-hand text-base">
            Built by Chager Labs &#183; Daily Build 2026-05-07
          </p>
          <p>
            This is a prediction tool, not a guarantee. CGC and CBCS are
            registered trademarks of their respective companies.
          </p>
          <p>
            CoverGrail is not affiliated with CGC, CBCS, or any grading
            service.
          </p>
        </footer>
      </main>
    </div>
  );
}
