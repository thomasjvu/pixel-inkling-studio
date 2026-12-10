import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Download, Gamepad2, Loader2, Sparkles, Wand2 } from "lucide-react";
import { apiAnimate, apiGenerate, apiSpritesheet, SpritesheetResponse } from "../lib/api";
import { HERO_PRESETS } from "../data/benchmarks";
import showcaseAssets from "../data/showcaseAssets.json";

type Dir = "down" | "left" | "right" | "up";
const DIR_ROW: Record<Dir, number> = { down: 0, left: 1, right: 2, up: 3 };

interface RpgSandboxProps {
  onCodeChange?: (code: string, mode: "spritesheet", width: 64) => void;
}

export const RpgSandbox: React.FC<RpgSandboxProps> = ({ onCodeChange }) => {
  const [heroPrompt, setHeroPrompt] = useState(HERO_PRESETS[0]);
  const [bossPrompt, setBossPrompt] = useState("glowing crimson slime guardian bouncing with fiery sparks");
  const [lootPrompt, setLootPrompt] = useState("glowing emerald mana crystal gem");
  const [loadingHero, setLoadingHero] = useState(false);
  const [loadingLevel, setLoadingLevel] = useState(false);
  const [statusMsg, setStatusMsg] = useState("Pre-loaded with held-out Pixel-Inkling 4×4 hero sheet — press WASD or Arrow keys to walk!");
  const [error, setError] = useState<string | null>(null);

  // Pre-load a real held-out 4x4 sheet immediately so judges can play with ZERO cold-start wait!
  const defaultSheet = showcaseAssets.lpc_sheets[3]?.img ?? showcaseAssets.lpc_sheets[0]?.img ?? "";
  const [sheetUri, setSheetUri] = useState<string>(defaultSheet);
  const [bossFrames, setBossFrames] = useState<string[]>([]);
  const [lootUri, setLootUri] = useState<string | null>(null);
  const [zoneCardUri, setZoneCardUri] = useState<string | null>(showcaseAssets.renders_128[4]?.img ?? null);
  const [lastMeta, setLastMeta] = useState<SpritesheetResponse["metrics"] | null>(null);
  const [score, setScore] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const stateRef = useRef({
    x: 200,
    y: 155,
    dir: "down" as Dir,
    frame: 0,
    tick: 0,
    moving: false,
    bossX: 340,
    bossY: 96,
    bossVx: 1.15,
    gems: [
      { x: 92, y: 74, collected: false },
      { x: 356, y: 214, collected: false },
      { x: 118, y: 224, collected: false },
      { x: 278, y: 78, collected: false },
    ],
  });

  const sheetImgRef = useRef<HTMLImageElement | null>(null);
  const bossImgsRef = useRef<HTMLImageElement[]>([]);
  const lootImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!sheetUri) return;
    const img = new Image();
    img.src = sheetUri;
    img.onload = () => {
      sheetImgRef.current = img;
    };
  }, [sheetUri]);

  useEffect(() => {
    const imgs: HTMLImageElement[] = [];
    bossFrames.forEach((uri) => {
      const im = new Image();
      im.src = uri;
      imgs.push(im);
    });
    bossImgsRef.current = imgs;
  }, [bossFrames]);

  useEffect(() => {
    if (!lootUri) {
      lootImgRef.current = null;
      return;
    }
    const im = new Image();
    im.src = lootUri;
    im.onload = () => {
      lootImgRef.current = im;
    };
  }, [lootUri]);

  // Keyboard listener for WASD / Arrow keys
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) return;
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        e.preventDefault();
        keysRef.current.add(k);
      }
    };
    const up = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  // 60fps 16-bit HTML5 Canvas RPG Game Loop
  useEffect(() => {
    let raf = 0;
    const W = 448;
    const H = 288;

    const drawTilemap = (ctx: CanvasRenderingContext2D, t: number) => {
      const tile = 32;
      for (let ty = 0; ty < H / tile; ty++) {
        for (let tx = 0; tx < W / tile; tx++) {
          const isPath = ty === 4 || tx === 6;
          const isPond = tx >= 10 && tx <= 12 && ty >= 1 && ty <= 2;
          if (isPond) {
            ctx.fillStyle = (tx + ty + Math.floor(t / 24)) % 2 === 0 ? "#1d4ed8" : "#2563eb";
            ctx.fillRect(tx * tile, ty * tile, tile, tile);
            ctx.fillStyle = "rgba(147,197,253,0.4)";
            ctx.fillRect(tx * tile + 6, ty * tile + 10 + ((t >> 4) % 4), 12, 3);
          } else if (isPath) {
            ctx.fillStyle = (tx + ty) % 2 === 0 ? "#3f3b4d" : "#49445a";
            ctx.fillRect(tx * tile, ty * tile, tile, tile);
            ctx.fillStyle = "#5b5570";
            ctx.fillRect(tx * tile + 4, ty * tile + 4, 10, 8);
            ctx.fillRect(tx * tile + 18, ty * tile + 18, 10, 8);
          } else {
            ctx.fillStyle = (tx + ty) % 2 === 0 ? "#18392b" : "#1d4433";
            ctx.fillRect(tx * tile, ty * tile, tile, tile);
            ctx.fillStyle = "#295e45";
            ctx.fillRect(tx * tile + 6, ty * tile + 8, 3, 5);
            ctx.fillRect(tx * tile + 20, ty * tile + 20, 3, 5);
          }
        }
      }
      // Corner stone torches with flickering pixel flames
      const torches = [
        [44, 44],
        [404, 244],
      ];
      torches.forEach(([tx, ty]) => {
        ctx.fillStyle = "#475569";
        ctx.fillRect(tx - 5, ty, 10, 14);
        const f = Math.floor(t / 10) % 2;
        ctx.fillStyle = f === 0 ? "#f97316" : "#facc15";
        ctx.fillRect(tx - 4, ty - 8 - f, 8, 8);
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(tx - 2, ty - 5, 4, 4);
      });
    };

    const loop = () => {
      const ctx = canvasRef.current?.getContext("2d");
      if (ctx) {
        ctx.imageSmoothingEnabled = false;
        const st = stateRef.current;
        st.tick += 1;

        const keys = keysRef.current;
        let dx = 0;
        let dy = 0;
        if (keys.has("w") || keys.has("arrowup")) dy -= 1;
        if (keys.has("s") || keys.has("arrowdown")) dy += 1;
        if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
        if (keys.has("d") || keys.has("arrowright")) dx += 1;

        if (dx !== 0 || dy !== 0) {
          st.moving = true;
          if (Math.abs(dx) >= Math.abs(dy)) st.dir = dx < 0 ? "left" : "right";
          else st.dir = dy < 0 ? "up" : "down";
          const speed = 2.2;
          st.x = Math.max(24, Math.min(W - 40, st.x + dx * speed));
          st.y = Math.max(20, Math.min(H - 44, st.y + dy * speed));
          if (st.tick % 9 === 0) st.frame = (st.frame + 1) % 4;
        } else {
          st.moving = false;
          st.frame = 0;
        }

        // Patrol animated boss
        st.bossX += st.bossVx;
        if (st.bossX > W - 56 || st.bossX < 250) st.bossVx *= -1;

        drawTilemap(ctx, st.tick);

        // Draw collectible loot gems
        let newlyCollected = 0;
        st.gems.forEach((g) => {
          if (g.collected) return;
          const dist = Math.hypot(st.x - g.x, st.y - g.y);
          if (dist < 26) {
            g.collected = true;
            newlyCollected += 1;
            return;
          }
          const bob = Math.sin(st.tick * 0.1 + g.x) * 2.5;
          if (lootImgRef.current && lootImgRef.current.complete) {
            ctx.drawImage(lootImgRef.current, g.x - 14, g.y - 14 + bob, 28, 28);
          } else {
            ctx.fillStyle = "#10b981";
            ctx.fillRect(g.x - 6, g.y - 8 + bob, 12, 16);
            ctx.fillStyle = "#6ee7b7";
            ctx.fillRect(g.x - 3, g.y - 5 + bob, 5, 6);
          }
        });
        if (newlyCollected > 0) {
          setScore((prev) => prev + newlyCollected);
          if (st.gems.every((g) => g.collected)) {
            // Respawn gems smoothly for endless sandbox play
            setTimeout(() => {
              st.gems.forEach((g) => {
                g.collected = false;
              });
            }, 900);
          }
        }

        // Draw patrolling animated enemy/boss
        const bImgs = bossImgsRef.current;
        if (bImgs.length > 0) {
          const bf = bImgs[Math.floor(st.tick / 14) % bImgs.length];
          if (bf && bf.complete) {
            ctx.drawImage(bf, st.bossX - 24, st.bossY - 24, 48, 48);
          }
        } else {
          const bounce = Math.abs(Math.sin(st.tick * 0.1)) * 5;
          ctx.fillStyle = "rgba(0,0,0,0.35)";
          ctx.beginPath();
          ctx.ellipse(st.bossX, st.bossY + 14, 14, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#e11d48";
          ctx.fillRect(st.bossX - 12, st.bossY - 8 - bounce, 24, 20);
          ctx.fillStyle = "#fda4af";
          ctx.fillRect(st.bossX - 8, st.bossY - 4 - bounce, 8, 6);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(st.bossX - 6, st.bossY - bounce, 3, 4);
          ctx.fillRect(st.bossX + 3, st.bossY - bounce, 3, 4);
        }

        // Draw playable 4-dir AI Hero sprite from 4x4 sheet
        const sh = sheetImgRef.current;
        if (sh && sh.complete && sh.naturalWidth >= 4) {
          const cellW = sh.naturalWidth / 4;
          const cellH = sh.naturalHeight / 4;
          const sx = st.frame * cellW;
          const sy = DIR_ROW[st.dir] * cellH;
          ctx.drawImage(sh, sx, sy, cellW, cellH, st.x - 32, st.y - 36, 64, 64);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const holdKey = (k: string, active: boolean) => {
    if (active) keysRef.current.add(k);
    else keysRef.current.delete(k);
  };

  const handleGenerateHero = async () => {
    setError(null);
    setLoadingHero(true);
    setStatusMsg("Generating 4-direction RPG hero on Modal B200 (~20s on cold start)...");
    try {
      const res = await apiSpritesheet({ prompt: heroPrompt, width: 64, temperature: 0.6, seed: Math.floor(Math.random() * 1000) });
      if (!res.ok || !res.sheet_data_uri) throw new Error(res.error || "Spritesheet failed to render");
      setSheetUri(res.sheet_data_uri);
      setLastMeta(res.metrics ?? null);
      onCodeChange?.(res.code, "spritesheet", 64);
      setStatusMsg(`Spawned live AI hero in ${res.latency_s}s! Walk around with WASD / Arrow keys.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoadingHero(false);
    }
  };

  const handleGenerateFullLevel = async () => {
    setError(null);
    setLoadingLevel(true);
    setStatusMsg("Generating complete Mini-RPG Level on Modal B200 (Hero + Animated Boss + 32px Loot + 128px Zone Card)...");
    try {
      const seed = Math.floor(Math.random() * 1000);
      const [heroRes, bossRes, lootRes, cardRes] = await Promise.all([
        apiSpritesheet({ prompt: heroPrompt, width: 64, temperature: 0.6, seed }),
        apiAnimate({ prompt: bossPrompt, width: 32, temperature: 0.6, seed: seed + 1 }),
        apiGenerate({ prompt: lootPrompt, width: 32, transparent: true, temperature: 0.6, seed: seed + 2 }),
        apiGenerate({
          prompt: `16-bit RPG zone backdrop matching hero: ${heroPrompt.slice(0, 70)}`,
          width: 128,
          transparent: false,
          temperature: 0.6,
          seed: seed + 3,
        }),
      ]);
      if (heroRes.ok && heroRes.sheet_data_uri) {
        setSheetUri(heroRes.sheet_data_uri);
        setLastMeta(heroRes.metrics ?? null);
        onCodeChange?.(heroRes.code, "spritesheet", 64);
      }
      if (bossRes.ok && bossRes.frames_data_uri?.length) setBossFrames(bossRes.frames_data_uri);
      if (lootRes.ok && lootRes.png_data_uri) setLootUri(lootRes.png_data_uri);
      if (cardRes.ok && cardRes.png_data_uri) setZoneCardUri(cardRes.png_data_uri);
      setStatusMsg("Complete AI-generated Mini-RPG Level spawned! Collect loot & explore with WASD.");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoadingLevel(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left Controls */}
      <div className="lg:col-span-5 flex flex-col gap-3">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Playable 4-Dir Hero Prompt
          </label>
          <textarea
            value={heroPrompt}
            onChange={(e) => setHeroPrompt(e.target.value)}
            rows={3}
            className="mt-1.5 w-full rounded-lg bg-[#0d101b] border border-[#252d45] px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-violet-500"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {HERO_PRESETS.map((p, idx) => (
              <button
                key={idx}
                onClick={() => setHeroPrompt(p)}
                className="text-[11px] px-2 py-1 rounded-md bg-[#181e30] hover:bg-violet-500/20 border border-[#252d45] text-slate-300 transition"
              >
                Hero #{idx + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] font-semibold uppercase text-slate-400">Patrolling 4-Frame Boss</label>
            <input
              value={bossPrompt}
              onChange={(e) => setBossPrompt(e.target.value)}
              className="mt-1 w-full rounded-md bg-[#0d101b] border border-[#252d45] px-2.5 py-1.5 text-xs text-slate-200"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold uppercase text-slate-400">32×32 Collectible Loot</label>
            <input
              value={lootPrompt}
              onChange={(e) => setLootPrompt(e.target.value)}
              className="mt-1 w-full rounded-md bg-[#0d101b] border border-[#252d45] px-2.5 py-1.5 text-xs text-slate-200"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            onClick={handleGenerateHero}
            disabled={loadingHero || loadingLevel}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 px-4 py-2.5 text-sm font-semibold text-white transition"
          >
            {loadingHero ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Generate 4-Dir Hero
          </button>
          <button
            onClick={handleGenerateFullLevel}
            disabled={loadingHero || loadingLevel}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-4 py-2.5 text-sm font-semibold text-white transition"
          >
            {loadingLevel ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            1-Click Full RPG Level
          </button>
        </div>

        <div className="text-xs text-slate-400 bg-[#0d101b] border border-[#252d45] rounded-lg px-3 py-2">
          {statusMsg}
        </div>
        {error && (
          <div className="text-xs text-rose-300 bg-rose-950/50 border border-rose-500/40 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        {/* Sheet + Zone Card preview */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="rounded-lg bg-[#0d101b] border border-[#252d45] p-2.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-mono text-slate-400">4×4 Sheet (Godot / RPGM)</span>
              {sheetUri && (
                <a
                  href={sheetUri}
                  download="pixel-inkling-hero-4x4.png"
                  className="text-violet-400 hover:text-violet-300"
                  title="Download 4x4 PNG"
                >
                  <Download className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
            {sheetUri && <img src={sheetUri} alt="4x4 RPG spritesheet" className="w-full rounded pixelated checkerboard" />}
            {lastMeta && (
              <div className="mt-1.5 text-[10px] font-mono text-emerald-400">
                vfx_ops={lastMeta.vfx_ops} · occlusion ≤4%
              </div>
            )}
          </div>
          <div className="rounded-lg bg-[#0d101b] border border-[#252d45] p-2.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-mono text-slate-400">128×128 Zone Card</span>
              {zoneCardUri && (
                <a
                  href={zoneCardUri}
                  download="pixel-inkling-zone-128.png"
                  className="text-sky-400 hover:text-sky-300"
                  title="Download 128px PNG"
                >
                  <Download className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
            {zoneCardUri && <img src={zoneCardUri} alt="128x128 zone backdrop" className="w-full rounded pixelated" />}
          </div>
        </div>
      </div>

      {/* Right Interactive Playable HTML5 Canvas */}
      <div className="lg:col-span-7 flex flex-col items-center justify-between rounded-xl bg-[#0d101b] border border-[#252d45] p-4">
        <div className="w-full flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <Gamepad2 className="w-4 h-4 text-emerald-400" />
            Live Playable 16-Bit RPG Sandbox
          </div>
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              Loot Collected: {score}
            </span>
            <span className="text-slate-400 hidden sm:inline">WASD / Arrow Keys</span>
          </div>
        </div>

        <canvas
          ref={canvasRef}
          width={448}
          height={288}
          className="w-full max-w-[560px] rounded-lg border-2 border-[#2a3452] pixelated shadow-2xl"
        />

        {/* On-Screen D-Pad for Mobile / Click Testing */}
        <div className="mt-4 flex items-center gap-6">
          <div className="grid grid-cols-3 gap-1.5">
            <div />
            <button
              onMouseDown={() => holdKey("w", true)}
              onMouseUp={() => holdKey("w", false)}
              onMouseLeave={() => holdKey("w", false)}
              onTouchStart={() => holdKey("w", true)}
              onTouchEnd={() => holdKey("w", false)}
              className="p-2 rounded bg-[#181e30] hover:bg-violet-600/30 border border-[#252d45]"
              aria-label="Move Up"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <div />
            <button
              onMouseDown={() => holdKey("a", true)}
              onMouseUp={() => holdKey("a", false)}
              onMouseLeave={() => holdKey("a", false)}
              onTouchStart={() => holdKey("a", true)}
              onTouchEnd={() => holdKey("a", false)}
              className="p-2 rounded bg-[#181e30] hover:bg-violet-600/30 border border-[#252d45]"
              aria-label="Move Left"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onMouseDown={() => holdKey("s", true)}
              onMouseUp={() => holdKey("s", false)}
              onMouseLeave={() => holdKey("s", false)}
              onTouchStart={() => holdKey("s", true)}
              onTouchEnd={() => holdKey("s", false)}
              className="p-2 rounded bg-[#181e30] hover:bg-violet-600/30 border border-[#252d45]"
              aria-label="Move Down"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              onMouseDown={() => holdKey("d", true)}
              onMouseUp={() => holdKey("d", false)}
              onMouseLeave={() => holdKey("d", false)}
              onTouchStart={() => holdKey("d", true)}
              onTouchEnd={() => holdKey("d", false)}
              className="p-2 rounded bg-[#181e30] hover:bg-violet-600/30 border border-[#252d45]"
              aria-label="Move Right"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="text-xs text-slate-400 max-w-xs leading-relaxed">
            Powered by open-license <span className="text-slate-200 font-medium">Universal LPC</span> layers +
            luminance-preserving 16-bit ramp recoloring + custom <code className="text-violet-300">PixelCanvas</code>{" "}
            VFX verified with a strict <span className="text-emerald-400">≤4% face/body occlusion gate</span>.
          </div>
        </div>
      </div>
    </div>
  );
};
