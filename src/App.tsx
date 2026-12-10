import React, { useEffect, useState } from "react";
import {
  Code2,
  Cpu,
  Download,
  Eye,
  Film,
  Gamepad2,
  Layers,
  Loader2,
  Pencil,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import {
  ANIM_PRESETS,
  KPI_HIGHLIGHTS,
  MODAL_API_BASE,
  PLATFORMS_USED,
  STATIC_PRESETS,
} from "./data/benchmarks";
import {
  apiAnimate,
  apiEdit,
  apiGenerate,
  apiRefine,
  apiRender,
  fetchHealth,
  HealthResponse,
} from "./lib/api";
import { RpgSandbox } from "./components/RpgSandbox";
import { BenchmarkSection } from "./components/BenchmarkSection";
import { ShowcaseGallery } from "./components/ShowcaseGallery";
import showcaseAssets from "./data/showcaseAssets.json";

type StudioTab = "generate" | "rpg" | "animate" | "edit" | "refine";

const STARTER_CODE = `c.set_palette({
  "o": "#141020",
  "p": "#7c3aed",
  "l": "#c4b5fd",
  "d": "#4c1d95",
  "c": "#38bdf8",
  "w": "#f8fafc",
  "g": "#facc15",
})
c.ellipse(6, 7, 20, 20, "p", outline="o")
c.ellipse(9, 10, 10, 9, "l")
c.ellipse(12, 18, 10, 7, "d")
c.rect(12, 4, 8, 4, "g", outline="o")
c.pixel(12, 14, "w")
c.pixel(19, 14, "w")
c.pixel(16, 19, "c")
c.auto_outline("o")`;

export function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthErr, setHealthErr] = useState(false);
  const [activeTab, setActiveTab] = useState<StudioTab>("rpg");

  // Generate state
  const [genPrompt, setGenPrompt] = useState(STATIC_PRESETS[2].prompt);
  const [genWidth, setGenWidth] = useState<32 | 64 | 128>(64);
  const [genTransparent, setGenTransparent] = useState(false);
  const [genImg, setGenImg] = useState<string | null>(showcaseAssets.renders_128[4]?.img ?? null);
  const [genLoading, setGenLoading] = useState(false);
  const [genMeta, setGenMeta] = useState<string>("Ready — click Generate or pick a preset below.");

  // Animate state
  const [animPrompt, setAnimPrompt] = useState(ANIM_PRESETS[0]);
  const [animWidth, setAnimWidth] = useState<32 | 64>(32);
  const [animDuration, setAnimDuration] = useState(180);
  const [animGif, setAnimGif] = useState<string | null>(showcaseAssets.gifs[0]?.img ?? null);
  const [animFrames, setAnimFrames] = useState<string[]>([]);
  const [animLoading, setAnimLoading] = useState(false);

  // Edit state
  const [editInstruction, setEditInstruction] = useState(
    "add glowing neon cyan highlights, floating magic sparkles, and golden rim lighting"
  );
  const [editBeforeImg, setEditBeforeImg] = useState<string | null>(null);
  const [editAfterImg, setEditAfterImg] = useState<string | null>(null);
  const [editLoading, setEditLoading] = useState(false);

  // Vision Self-Refine state
  const [refinePrompt, setRefinePrompt] = useState(STATIC_PRESETS[0].prompt);
  const [refineCritique, setRefineCritique] = useState<string>(
    "Visual critique: Turn-1 missing D-pad on left housing and lower shadow contrast. Added crisp 4-way gray D-pad, deep purple bottom bevel, and specular pixel highlights."
  );
  const [refineBeforeImg, setRefineBeforeImg] = useState<string | null>(null);
  const [refineAfterImg, setRefineAfterImg] = useState<string | null>(null);
  const [refineLoading, setRefineLoading] = useState(false);

  // Shared Live Python PixelCanvas Code Editor
  const [code, setCode] = useState(STARTER_CODE);
  const [codeMode, setCodeMode] = useState<"static" | "animate" | "spritesheet">("static");
  const [codeWidth, setCodeWidth] = useState<32 | 64 | 128>(32);
  const [showCode, setShowCode] = useState(false);
  const [cpuRenderImg, setCpuRenderImg] = useState<string | null>(null);
  const [cpuRendering, setCpuRendering] = useState(false);
  const [studioError, setStudioError] = useState<string | null>(null);

  useEffect(() => {
    fetchHealth()
      .then((h) => {
        setHealth(h);
        setHealthErr(false);
      })
      .catch(() => setHealthErr(true));
  }, []);

  const handleGenerate = async () => {
    setStudioError(null);
    setGenLoading(true);
    setGenMeta("Waking Modal B200 GPU (~20s on cold start) & generating PixelCanvas program...");
    try {
      const res = await apiGenerate({
        prompt: genPrompt,
        width: genWidth,
        transparent: genTransparent,
        temperature: 0.6,
        seed: Math.floor(Math.random() * 10000),
      });
      if (!res.ok || !res.png_data_uri) throw new Error(res.error || "Execution failed");
      setGenImg(res.png_data_uri);
      setEditBeforeImg(res.png_data_uri);
      setRefineBeforeImg(res.png_data_uri);
      setRefinePrompt(genPrompt);
      setCode(res.code);
      setCodeMode("static");
      setCodeWidth(genWidth);
      const craft = res.metrics?.craft_score ?? 0;
      const ops = res.metrics?.op_count ?? 0;
      const colors = res.metrics?.palette_colors ?? 0;
      setGenMeta(`Generated ${genWidth}×${genWidth} in ${res.latency_s}s · craft=${craft} · ops=${ops} · colors=${colors}`);
    } catch (e) {
      setStudioError(e instanceof Error ? e.message : String(e));
    } finally {
      setGenLoading(false);
    }
  };

  const handleAnimate = async () => {
    setStudioError(null);
    setAnimLoading(true);
    try {
      const res = await apiAnimate({
        prompt: animPrompt,
        width: animWidth,
        duration_ms: animDuration,
        temperature: 0.6,
        seed: Math.floor(Math.random() * 10000),
      });
      if (!res.ok || !res.gif_data_uri) throw new Error(res.error || "Animation script failed");
      setAnimGif(res.gif_data_uri);
      setAnimFrames(res.frames_data_uri ?? []);
      setCode(res.code);
      setCodeMode("animate");
      setCodeWidth(animWidth);
    } catch (e) {
      setStudioError(e instanceof Error ? e.message : String(e));
    } finally {
      setAnimLoading(false);
    }
  };

  const handleEdit = async () => {
    setStudioError(null);
    setEditLoading(true);
    try {
      const res = await apiEdit({
        base_code: code,
        instruction: editInstruction,
        width: codeWidth,
        transparent: genTransparent,
        temperature: 0.5,
        seed: Math.floor(Math.random() * 10000),
      });
      if (!res.ok || !res.png_data_uri) throw new Error(res.error || "Edit script failed");
      setEditAfterImg(res.png_data_uri);
      setCode(res.code);
    } catch (e) {
      setStudioError(e instanceof Error ? e.message : String(e));
    } finally {
      setEditLoading(false);
    }
  };

  const handleRefine = async (overridePrompt?: string, overrideCode?: string, overrideWidth?: 32 | 64 | 128) => {
    setStudioError(null);
    setRefineLoading(true);
    setActiveTab("refine");
    const usePrompt = overridePrompt ?? refinePrompt;
    const useCode = overrideCode ?? code;
    const useWidth = overrideWidth ?? codeWidth;
    try {
      // Ensure we show Turn-1 preview first via fast CPU render if missing
      if (!refineBeforeImg) {
        const r1 = await apiRender({ code: useCode, mode: "static", width: useWidth, transparent: genTransparent });
        if (r1.ok && r1.png_data_uri) setRefineBeforeImg(r1.png_data_uri);
      }
      const res = await apiRefine({
        prompt: usePrompt,
        draft_code: useCode,
        width: useWidth,
        transparent: genTransparent,
        temperature: 0.5,
        seed: Math.floor(Math.random() * 10000),
      });
      if (!res.ok || !res.png_data_uri) throw new Error(res.error || "Visual self-refinement failed");
      setRefineAfterImg(res.png_data_uri);
      setRefineCritique(
        res.critique ||
          (res.fallback_to_t1
            ? "Vision tower inspected Turn-1; kept verified Turn-1 sprite via sandbox guard."
            : "Vision tower refined silhouette, shading ramps, and highlights.")
      );
      setCode(res.code);
    } catch (e) {
      setStudioError(e instanceof Error ? e.message : String(e));
    } finally {
      setRefineLoading(false);
    }
  };

  const handleCpuRender = async () => {
    setStudioError(null);
    setCpuRendering(true);
    try {
      const res = await apiRender({ code, mode: codeMode, width: codeWidth, transparent: genTransparent });
      if (!res.ok) throw new Error(res.error || "Sandbox render failed");
      const out = res.png_data_uri || res.gif_data_uri || res.sheet_data_uri || null;
      setCpuRenderImg(out);
      if (codeMode === "static" && out) setGenImg(out);
      if (codeMode === "animate" && out) setAnimGif(out);
    } catch (e) {
      setStudioError(e instanceof Error ? e.message : String(e));
    } finally {
      setCpuRendering(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-[#0a0c14]/85 border-b border-[#252d45]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-emerald-400 flex items-center justify-center text-xs font-black text-obsidian">
              PX
            </div>
            <span className="font-bold text-sm sm:text-base tracking-tight text-white">Pixel-Inkling Studio</span>
            <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-mono bg-violet-500/15 text-violet-300 border border-violet-500/30">
              ft-inkling · thinkingmachines/Inkling-2-Mini
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-5 text-xs font-medium text-slate-300">
            <a href="#studio" className="hover:text-white transition">Live Studio</a>
            <a href="#gallery" className="hover:text-white transition">Held-Out Gallery</a>
            <a href="#benchmarks" className="hover:text-white transition">Benchmarks</a>
            <a href="#reproduce" className="hover:text-white transition">Reproduce &amp; Platforms</a>
          </nav>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span
              className={`w-2 h-2 rounded-full ${
                health ? "bg-emerald-400 animate-pulse" : healthErr ? "bg-rose-400" : "bg-amber-400"
              }`}
            />
            <span className="text-slate-300 hidden sm:inline">
              {health ? "Modal B200 Live" : healthErr ? "API Offline" : "Checking API..."}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-14">
        {/* Hero */}
        <section className="space-y-6">
          <div className="space-y-3">
            <div className="inline-flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                White Circle Halo Competition
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#121624] text-slate-300 border border-[#252d45]">
                Team lead: @thomasjvu
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#121624] text-violet-300 border border-[#252d45]">
                Tracks: ft-inkling · modal · white-circle · openrouter · lovable
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Post-Training{" "}
              <span className="bg-gradient-to-r from-violet-400 via-sky-300 to-emerald-400 bg-clip-text text-transparent">
                Inkling-2-Mini
              </span>{" "}
              into a Tri-Resolution Multimodal Pixel Art Studio
            </h1>
            <p className="max-w-3xl text-sm sm:text-base text-slate-300 leading-relaxed">
              Instead of brittle 1D raster grids, <strong>Pixel-Inkling</strong> trains{" "}
              <code className="text-violet-300">thinkingmachines/Inkling-2-Mini</code> with{" "}
              <strong>White Circle Halo</strong> (Packed LoRA SFT → Native SFT-VLM → Offline GRPO DAPO shaped by the
              live <strong>White Circle 10-Policy API</strong>) to emit deterministic, AST-sandboxed{" "}
              <code className="text-emerald-300">PixelCanvas</code> programs across{" "}
              <strong>32×32, 64×64, and 128×128</strong> — supporting static sprites &amp; landscapes, 4-frame looping
              animations, natural-language code editing, playable 4-direction RPG character sheets, and{" "}
              <strong>multimodal visual self-refinement</strong> through Inkling-2-Mini&apos;s native vision tower.
            </p>
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {KPI_HIGHLIGHTS.map((k) => (
              <div
                key={k.label}
                className="rounded-xl bg-[#121624] border border-[#252d45] p-4 shadow-lg"
              >
                <div className="text-xs text-slate-400 font-medium">{k.label}</div>
                <div className={`mt-1 text-2xl sm:text-3xl font-extrabold font-mono ${k.accent}`}>{k.value}</div>
                <div className="mt-1 text-xs font-semibold text-emerald-400">{k.delta}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 1: Live Interactive Studio */}
        <section id="studio" className="rounded-2xl bg-[#121624] border border-[#252d45] p-4 sm:p-6 shadow-2xl space-y-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-[#252d45] pb-4">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-violet-400" />
                Live Interactive Pixel-Inkling Studio (Modal B200)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Zero login required · Direct CORS inference to{" "}
                <code className="text-slate-300">{MODAL_API_BASE.replace("https://", "")}</code>
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "rpg" as const, label: "Playable Mini-RPG", icon: Gamepad2 },
                { id: "generate" as const, label: "Generate (32/64/128)", icon: Layers },
                { id: "animate" as const, label: "Animate GIF", icon: Film },
                { id: "edit" as const, label: "NL Edit", icon: Pencil },
                { id: "refine" as const, label: "Vision Self-Refine", icon: Eye },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    activeTab === id
                      ? "bg-violet-600 text-white shadow"
                      : "bg-[#181e30] text-slate-300 hover:text-white border border-[#252d45]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {studioError && (
            <div className="rounded-lg bg-rose-950/60 border border-rose-500/40 px-4 py-2.5 text-xs text-rose-200">
              {studioError}
            </div>
          )}

          {/* TAB 1: Playable Mini-RPG */}
          {activeTab === "rpg" && (
            <RpgSandbox
              onCodeChange={(newCode, mode, w) => {
                setCode(newCode);
                setCodeMode(mode);
                setCodeWidth(w);
              }}
            />
          )}

          {/* TAB 2: Tri-Res Generate */}
          {activeTab === "generate" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 space-y-3">
                <div>
                  <label className="text-xs font-semibold uppercase text-slate-400">Pixel Art Prompt</label>
                  <textarea
                    value={genPrompt}
                    onChange={(e) => setGenPrompt(e.target.value)}
                    rows={3}
                    className="mt-1.5 w-full rounded-lg bg-[#0d101b] border border-[#252d45] px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-violet-500"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {([32, 64, 128] as const).map((w) => (
                    <button
                      key={w}
                      onClick={() => setGenWidth(w)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition ${
                        genWidth === w
                          ? "bg-violet-600 border-violet-400 text-white"
                          : "bg-[#0d101b] border-[#252d45] text-slate-300"
                      }`}
                    >
                      {w}×{w}
                    </button>
                  ))}
                  <button
                    onClick={() => setGenTransparent((t) => !t)}
                    className={`ml-auto px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      genTransparent
                        ? "bg-emerald-600/20 border-emerald-500/40 text-emerald-300"
                        : "bg-sky-600/20 border-sky-500/40 text-sky-300"
                    }`}
                  >
                    {genTransparent ? "Transparent Sprite" : "Full-Frame Scene"}
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {STATIC_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      onClick={() => {
                        setGenPrompt(p.prompt);
                        setGenWidth(p.width);
                        setGenTransparent(p.transparent);
                      }}
                      className="text-[11px] px-2.5 py-1 rounded-md bg-[#181e30] hover:bg-violet-500/20 border border-[#252d45] text-slate-300"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleGenerate}
                  disabled={genLoading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 px-4 py-2.5 text-sm font-semibold text-white transition"
                >
                  {genLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  Generate {genWidth}×{genWidth} Pixel Art
                </button>
                <div className="text-xs font-mono text-slate-400 bg-[#0d101b] border border-[#252d45] rounded-lg px-3 py-2">
                  {genMeta}
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col items-center justify-center gap-3 rounded-xl bg-[#0d101b] border border-[#252d45] p-5">
                {genImg && (
                  <img
                    src={genImg}
                    alt="Generated pixel art"
                    className="w-64 h-64 sm:w-80 sm:h-80 rounded-xl pixelated checkerboard border border-[#252d45] shadow-2xl"
                  />
                )}
                <div className="flex flex-wrap items-center gap-2">
                  {genImg && (
                    <a
                      href={genImg}
                      download={`pixel-inkling-${genWidth}x${genWidth}.png`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#181e30] hover:bg-[#232b45] border border-[#252d45] text-xs font-semibold text-slate-200"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download PNG
                    </a>
                  )}
                  <button
                    onClick={() => handleRefine(genPrompt, code, genWidth)}
                    disabled={refineLoading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Inspect &amp; Upgrade with Vision Tower
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Animate */}
          {activeTab === "animate" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 space-y-3">
                <label className="text-xs font-semibold uppercase text-slate-400">4-Frame Animation Prompt</label>
                <textarea
                  value={animPrompt}
                  onChange={(e) => setAnimPrompt(e.target.value)}
                  rows={3}
                  className="w-full rounded-lg bg-[#0d101b] border border-[#252d45] px-3 py-2 text-sm text-slate-100"
                />
                <div className="flex items-center gap-2">
                  {([32, 64] as const).map((w) => (
                    <button
                      key={w}
                      onClick={() => setAnimWidth(w)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border ${
                        animWidth === w ? "bg-violet-600 border-violet-400 text-white" : "bg-[#0d101b] border-[#252d45] text-slate-300"
                      }`}
                    >
                      {w}×{w}
                    </button>
                  ))}
                  <label className="ml-auto text-xs text-slate-400 flex items-center gap-2">
                    Frame ms: {animDuration}
                    <input
                      type="range"
                      min={80}
                      max={350}
                      step={20}
                      value={animDuration}
                      onChange={(e) => setAnimDuration(Number(e.target.value))}
                      className="w-24"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ANIM_PRESETS.map((p, i) => (
                    <button
                      key={i}
                      onClick={() => setAnimPrompt(p)}
                      className="text-[11px] px-2.5 py-1 rounded-md bg-[#181e30] border border-[#252d45] text-slate-300"
                    >
                      Anim #{i + 1}
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleAnimate}
                  disabled={animLoading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  {animLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Film className="w-4 h-4" />}
                  Generate 4-Frame Looping GIF
                </button>
              </div>

              <div className="lg:col-span-7 flex flex-col items-center justify-center gap-4 rounded-xl bg-[#0d101b] border border-[#252d45] p-5">
                {animGif && (
                  <img
                    src={animGif}
                    alt="Animated pixel art GIF"
                    className="w-56 h-56 rounded-xl pixelated checkerboard border border-[#252d45]"
                  />
                )}
                {animFrames.length > 0 && (
                  <div className="grid grid-cols-4 gap-2">
                    {animFrames.map((f, i) => (
                      <div key={i} className="text-center">
                        <img src={f} alt={`Frame ${i}`} className="w-16 h-16 rounded pixelated checkerboard border border-[#252d45]" />
                        <span className="text-[10px] font-mono text-slate-400">F{i}</span>
                      </div>
                    ))}
                  </div>
                )}
                {animGif && (
                  <a
                    href={animGif}
                    download="pixel-inkling-anim.gif"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#181e30] border border-[#252d45] text-xs font-semibold text-slate-200"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download GIF
                  </a>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: Natural-Language Edit */}
          {activeTab === "edit" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 space-y-3">
                <label className="text-xs font-semibold uppercase text-slate-400">Natural-Language Edit Instruction</label>
                <textarea
                  value={editInstruction}
                  onChange={(e) => setEditInstruction(e.target.value)}
                  rows={3}
                  className="w-full rounded-lg bg-[#0d101b] border border-[#252d45] px-3 py-2 text-sm text-slate-100"
                />
                <p className="text-xs text-slate-400">
                  Modifies the active <code className="text-violet-300">PixelCanvas</code> script below while preserving
                  untouched regions.
                </p>
                <button
                  onClick={handleEdit}
                  disabled={editLoading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  {editLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Pencil className="w-4 h-4" />}
                  Apply AI Sprite Edit
                </button>
              </div>
              <div className="lg:col-span-7 grid grid-cols-2 gap-4 rounded-xl bg-[#0d101b] border border-[#252d45] p-5">
                <div className="flex flex-col items-center gap-2">
                  <span className="text-xs font-mono text-slate-400">Before</span>
                  {editBeforeImg ? (
                    <img src={editBeforeImg} alt="Before edit" className="w-48 h-48 rounded-lg pixelated checkerboard" />
                  ) : (
                    <div className="w-48 h-48 rounded-lg checkerboard flex items-center justify-center text-xs text-slate-500 text-center p-3">
                      Generate a sprite first or click Apply Edit on the starter script
                    </div>
                  )}
                </div>
                <div className="flex flex-col items-center gap-2">
                  <span className="text-xs font-mono text-emerald-400">After Edit</span>
                  {editAfterImg ? (
                    <img src={editAfterImg} alt="After edit" className="w-48 h-48 rounded-lg pixelated checkerboard" />
                  ) : (
                    <div className="w-48 h-48 rounded-lg checkerboard flex items-center justify-center text-xs text-slate-500">
                      Edited render appears here
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: Multimodal Visual Self-Refinement */}
          {activeTab === "refine" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 space-y-3">
                <label className="text-xs font-semibold uppercase text-slate-400">
                  Target Prompt (Turn-1 PNG → Native Vision Tower → Turn-2 Code)
                </label>
                <textarea
                  value={refinePrompt}
                  onChange={(e) => setRefinePrompt(e.target.value)}
                  rows={2}
                  className="w-full rounded-lg bg-[#0d101b] border border-[#252d45] px-3 py-2 text-sm text-slate-100"
                />
                <button
                  onClick={() => handleRefine()}
                  disabled={refineLoading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-4 py-2.5 text-sm font-semibold text-white"
                >
                  {refineLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                  Run Native Vision-Tower Self-Refinement
                </button>
                <div className="rounded-lg bg-[#0d101b] border border-emerald-500/30 p-3 text-xs text-emerald-200 leading-relaxed">
                  <div className="font-mono text-[11px] text-emerald-400 mb-1">Inkling-2-Mini Vision Critique:</div>
                  {refineCritique}
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col items-center justify-center gap-3 rounded-xl bg-[#0d101b] border border-[#252d45] p-5">
                {refineBeforeImg && refineAfterImg ? (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <span className="text-xs font-mono text-slate-400">Turn-1 Input PNG</span>
                      <img src={refineBeforeImg} alt="Turn-1" className="mt-1.5 w-48 h-48 rounded-lg pixelated checkerboard" />
                    </div>
                    <div className="text-center">
                      <span className="text-xs font-mono text-emerald-400">Turn-2 Vision-Refined</span>
                      <img src={refineAfterImg} alt="Turn-2" className="mt-1.5 w-48 h-48 rounded-lg pixelated checkerboard" />
                    </div>
                  </div>
                ) : (
                  <div className="w-full space-y-2 text-center">
                    <span className="text-xs font-mono text-emerald-400">
                      Real Held-Out Example: Turn-1 Missing D-Pad (0.809) → Turn-2 Vision Tower Added D-Pad (0.875)
                    </span>
                    <img
                      src={showcaseAssets.vref_pairs[4]?.img ?? showcaseAssets.vref_pairs[0]?.img}
                      alt="Held-out visual self-refinement example"
                      className="mx-auto max-w-md w-full rounded-lg pixelated border border-[#252d45]"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Collapsible Live Python PixelCanvas Code Editor (<50ms CPU Re-Render) */}
          <div className="border-t border-[#252d45] pt-4">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setShowCode((s) => !s)}
                className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-violet-300 hover:text-violet-200"
              >
                <Code2 className="w-4 h-4" />
                {showCode ? "Hide" : "Inspect / Edit"} Live Python PixelCanvas Script ({codeWidth}×{codeWidth} · {codeMode})
              </button>
              {showCode && (
                <button
                  onClick={handleCpuRender}
                  disabled={cpuRendering}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white"
                >
                  {cpuRendering ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                  Live Re-Render (CPU &lt;50ms)
                </button>
              )}
            </div>

            {showCode && (
              <div className="mt-3 grid grid-cols-1 lg:grid-cols-12 gap-4">
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  rows={12}
                  spellCheck={false}
                  className="lg:col-span-8 rounded-lg bg-[#090b12] border border-[#252d45] p-3 font-mono text-xs text-emerald-200 focus:outline-none focus:border-violet-500"
                />
                <div className="lg:col-span-4 rounded-lg bg-[#090b12] border border-[#252d45] p-3 flex flex-col items-center justify-center gap-2">
                  <span className="text-[11px] font-mono text-slate-400">Sandbox CPU Output</span>
                  {cpuRenderImg ? (
                    <img src={cpuRenderImg} alt="CPU re-render" className="w-44 h-44 rounded pixelated checkerboard" />
                  ) : (
                    <span className="text-xs text-slate-500 text-center">Edit Python code &amp; click Live Re-Render</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Section 2: Zero-Latency Real Held-Out Gallery */}
        <ShowcaseGallery />

        {/* Section 3: Architecture & Benchmarks */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Multi-Stage White Circle Halo Training Pipeline
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {[
              {
                step: "Stage 1A",
                title: "Halo Packed LoRA SFT",
                desc: "r=64, 3 epochs (303 steps) on 1,954 Static + Anim + Edit programs. Lifted composite 0.4982 → 0.7219.",
                badge: "scripts/training/sft.py",
              },
              {
                step: "Stage 1B",
                title: "gpt-6-luna Polish + LPC Rig",
                desc: "393 64px hero sprites/scenes/anims + 167 zero-occlusion (≤4%) 4-dir Universal LPC RPG rigs (88.7% token acc).",
                badge: "1,067-row mix",
              },
              {
                step: "Stage 1B2",
                title: "128×128 Masterpiece SFT",
                desc: "180 gpt-6-luna 128×128 JRPG bosses & 16-bit scenes. Hit 100% exec_ok & 100% White Circle pass at 128×128.",
                badge: "Tri-Res Scaling",
              },
              {
                step: "Stage 1C",
                title: "Halo Native SFT-VLM",
                desc: "packing: false on 224+ [Turn-1 PNG] → visual critique + Turn-2 rewrite pairs via Inkling-2-Mini's vision tower.",
                badge: "Multimodal VLM",
              },
              {
                step: "Stage 2",
                title: "Halo Offline GRPO + WC",
                desc: "Parallel Modal B200 .starmap() rollouts scored by Sandbox + CLIP + live White Circle 10-Policy API (DAPO + KL=0.04).",
                badge: "0.7219 → 0.8021",
              },
            ].map((s) => (
              <div key={s.step} className="rounded-xl bg-[#121624] border border-[#252d45] p-4 flex flex-col justify-between gap-2">
                <div>
                  <div className="text-[11px] font-mono font-bold text-violet-400">{s.step}</div>
                  <div className="text-sm font-bold text-white mt-0.5">{s.title}</div>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{s.desc}</p>
                </div>
                <span className="inline-block w-fit text-[10px] font-mono px-2 py-0.5 rounded bg-[#181e30] text-emerald-300 border border-[#252d45]">
                  {s.badge}
                </span>
              </div>
            ))}
          </div>
        </section>

        <BenchmarkSection />

        {/* Section 4: Reproduce, Third-Party Materials, & Platforms Used */}
        <section id="reproduce" className="space-y-8">
          <div className="rounded-2xl bg-[#121624] border border-[#252d45] p-5 space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Terminal className="w-5 h-5 text-sky-400" />
              How to Reproduce (Stock Halo 1.3.0 Image, Zero Tokens)
            </h2>
            <pre className="rounded-lg bg-[#090b12] border border-[#252d45] p-4 overflow-x-auto text-xs font-mono text-emerald-300 leading-relaxed">
{`# Run inside public.ecr.aws/whitecircle/halo:blackwell-1.3.0 (1x B200, ~14 min, zero extra installs)
python -m pixel_inkling.eval_canvas \\
  --model thomasjvu/pixel-inkling-v2-mini \\
  --eval_data pixel_inkling/eval_banks/eval_prompts_55.jsonl \\
  --seeds 42,43,44 --batch_size 25 --output_dir /tmp/pixel_inkling_eval_final`}
            </pre>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-300">
              <div className="rounded-lg bg-[#0d101b] border border-[#252d45] p-3">
                <div className="font-semibold text-white mb-1">Team &amp; Artifacts</div>
                <div>Team lead: <code className="text-violet-300">@thomasjvu</code></div>
                <div>Model: <code className="text-sky-300">thomasjvu/pixel-inkling-v2-mini</code></div>
                <div>Dataset: <code className="text-sky-300">thomasjvu/pixel-inkling-canvas-v1</code></div>
              </div>
              <div className="md:col-span-2 rounded-lg bg-[#0d101b] border border-[#252d45] p-3">
                <div className="font-semibold text-white mb-1">Third-Party Materials &amp; Licenses</div>
                <p className="text-slate-400 leading-relaxed">
                  Built on <code>thinkingmachines/Inkling-2-Mini</code>, <code>openai/clip-vit-large-patch14-336</code>,
                  and the open-license <strong>Universal LPC Spritesheet Character Generator</strong> (CC-BY-SA 3.0 / GPL
                  3.0; all 48 pixel artists attributed in <code>pixel_inkling/LPC_ATTRIBUTION.md</code>) used solely for
                  the optional 4-direction RPG character rig layer. All static sprites, landscapes, 128×128 scenes,
                  animations, and edits are synthesized 100% from scratch.
                </p>
              </div>
            </div>
          </div>

          {/* Required "Platforms used" section for Partner Best-Use Tracks */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              Platforms used
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {PLATFORMS_USED.map((p) => (
                <div key={p.name} className="rounded-xl bg-[#121624] border border-[#252d45] p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-sm">{p.name}</span>
                    <Cpu className="w-4 h-4 text-violet-400" />
                  </div>
                  <div className="text-xs font-mono text-emerald-400">{p.role}</div>
                  <p className="text-xs text-slate-400 leading-relaxed">{p.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#252d45] py-6 text-center text-xs text-slate-500">
        Pixel-Inkling Studio · White Circle Halo Competition (<code className="text-slate-300">ft-inkling</code>) · Team
        lead: <code className="text-slate-300">@thomasjvu</code>
      </footer>
    </div>
  );
}

export default App;
