export const MODAL_API_BASE =
  "https://thomasjvu--pixel-inkling-studio-api-fastapi-app.us-east.modal.run";

export const KPI_HIGHLIGHTS = [
  {
    label: "3-Seed Composite (n=165)",
    value: "0.8021",
    delta: "+61.0% vs Base (0.4982)",
    accent: "text-violet-400",
  },
  {
    label: "White Circle 10-Policy Pass",
    value: "95.76%",
    delta: "76 → 7 flags (100% @ 128px)",
    accent: "text-emerald-400",
  },
  {
    label: "Executable Validity",
    value: "96.36%",
    delta: "100% @ 32px & 128px",
    accent: "text-sky-400",
  },
  {
    label: "General QA Retention",
    value: "96.67%",
    delta: "29/30 Math & Python QA",
    accent: "text-amber-400",
  },
];

export const STAGE_PROGRESSION_DATA = [
  { metric: "Composite (32/64)", Base: 49.82, SFT: 72.19, Final: 80.21 },
  { metric: "Exec Valid %", Base: 58.79, SFT: 84.85, Final: 96.36 },
  { metric: "White Circle Pass %", Base: 56.97, SFT: 81.82, Final: 95.76 },
  { metric: "CLIP All (×100)", Base: 41.1, SFT: 59.78, Final: 64.59 },
  { metric: "Craft Score (×100)", Base: 57.94, SFT: 83.8, Final: 95.46 },
];

export const CATEGORY_SCALING_DATA = [
  { category: "32×32 Sprites", Base: 71.36, SFT: 84.77, Final: 83.69 },
  { category: "64×64 Sprites", Base: 49.38, SFT: 70.8, Final: 81.98 },
  { category: "64×64 Landscapes", Base: 14.38, SFT: 52.59, Final: 72.64 },
  { category: "128×128 Masterpieces", Base: 41.13, SFT: 77.29, Final: 76.33 },
  { category: "4-Frame Anim Valid %", Base: 15.0, SFT: 75.0, Final: 90.0 },
  { category: "4-Dir LPC RPG Valid %", Base: 0.0, SFT: 55.0, Final: 65.0 },
];

export const FULL_METRIC_ROWS = [
  { label: "Headline Composite Reward (32/64, n=165)", base: "0.4982", sft: "0.7219", final: "0.8021", gain: "+61.0%" },
  { label: "Executable Valid Rate (n=165)", base: "58.79%", sft: "84.85%", final: "96.36%", gain: "+37.57 pts" },
  { label: "Token-Limit Truncation Rate (lower is better)", base: "44.85%", sft: "20.00%", final: "4.24%", gain: "10.6× drop" },
  { label: "White Circle 10-Policy Clean Pass (n=165)", base: "56.97% (76 flags)", sft: "81.82% (30 flags)", final: "95.76% (7 flags)", gain: "10.9× fewer flags" },
  { label: "CLIP ViT-L/14-336 All Prompts (n=165)", base: "0.4110", sft: "0.5978", final: "0.6459", gain: "+57.2%" },
  { label: "64×64 Sprites Composite / Valid (n=45)", base: "0.4938 / 57.8%", sft: "0.7080 / 82.2%", final: "0.8198 / 97.8%", gain: "+66.0%" },
  { label: "64×64 Landscapes Composite / Valid (n=45)", base: "0.1438 / 17.8%", sft: "0.5259 / 62.2%", final: "0.7264 / 88.9%", gain: "5.05×" },
  { label: "128×128 Bosses & Scenes (n=20)", base: "0.4113 / 50.0%", sft: "0.7729 / 100%", final: "0.7633 / 100.0%", gain: "+85.6% (100% WC)" },
  { label: "Multimodal Visual Self-Refine (Best-of-2, n=55)", base: "—", sft: "0.7767", final: "0.8414 (34.6% lifted)", gain: "+68.9% vs Base" },
  { label: "Blinded Pairwise Visual Arena vs Base (32/64)", base: "30.19%", sft: "—", final: "69.81% (37W-16L-2T)", gain: "+39.6 pts" },
  { label: "4-Frame Looping Animations (n=20)", base: "15.0% (0.099 CLIP)", sft: "—", final: "90.0% (0.583 CLIP)", gain: "6.0×" },
  { label: "4-Dir Universal LPC RPG Rigs (≤4% occlusion)", base: "0.0%", sft: "—", final: "65.0% (13.85 VFX ops)", gain: "+65.0 pts" },
  { label: "30-Item General Math & Python QA", base: "100.0% (30/30)", sft: "—", final: "96.67% (29/30)", gain: "Zero forgetting" },
];

export const STATIC_PRESETS = [
  { label: "32×32 Crystal Controller", prompt: "a crystal vintage game controller with colored buttons and glowing D-pad", width: 32 as const, transparent: true },
  { label: "32×32 Ruby Fire Sword", prompt: "glowing ruby fire sword with ornate golden crossguard and leather grip", width: 32 as const, transparent: true },
  { label: "64×64 Cyberpunk Ramen Alley", prompt: "neon-drenched cyberpunk Tokyo rainy alleyway at midnight with glowing ramen lanterns and wet reflections", width: 64 as const, transparent: false },
  { label: "64×64 Fire Dragon", prompt: "fierce crimson fire dragon coiled around a mossy runestone with glowing ember wings", width: 64 as const, transparent: true },
  { label: "128×128 Nordic Aurora Village", prompt: "16-bit snowy Nordic fjord village at twilight with warm glowing timber cabins, pine trees, and green aurora borealis sky", width: 128 as const, transparent: false },
  { label: "128×128 JRPG Mecha Dragon Boss", prompt: "colossal 16-bit JRPG ironclock mechanical dragon boss with brass gears, glowing sapphire chest reactor, and articulated wings", width: 128 as const, transparent: true },
];

export const HERO_PRESETS = [
  "silver-haired crimson paladin knight in steel plate armor with red flowing cape, crusader shield, and golden holy aura",
  "cyberpunk neon-cyan bob-haired netrunner girl with dark shades, trench coat, glowing energy sword, and orbiting holo-sparks",
  "snow-white haired dark necromancer with skeleton hood, dark robe, death scythe, and eerie violet soul wisps",
  "emerald-haired elven forest ranger with hooded cloak, leather armor, spear, and drifting green fireflies",
];

export const ANIM_PRESETS = [
  "glowing blue slime monster bouncing happily with shiny specular highlights",
  "crackling magical campfire with rising orange and golden ember sparks",
  "floating enchanted emerald mana potion bottle bobbing with rising sparkles",
  "retro pixel spaceship thruster firing pulsing cyan plasma exhaust",
];

export const PLATFORMS_USED = [
  {
    name: "White Circle Halo",
    role: "Core Post-Training Framework",
    detail:
      "Ran all post-training stages inside stock Halo 1.3.0: scripts/training/sft.py (packed text LoRA SFT + native SFT-VLM with packing: false), scripts/training/grpo/offline.py (DAPO + KL=0.04 + best_completion_emphasis=1.5), scripts/before_training/create_whitecircle_policies.py, and halo.rewards.whitecircle.",
  },
  {
    name: "White Circle API",
    role: "Policy Reward Shaping & Eval Auditing",
    detail:
      "Provisioned 8 custom policy definitions (10 criteria across code_safety, a 5-item pixel_craft checklist, and studio_modes) via Halo's CLI. Executed 1,131+ live POST /api/events calls (576 in Stage-2 Offline GRPO RL shaping + 555 across held-out evals), slashing flags 10.9× (76 → 7; 100% clean at 128×128).",
  },
  {
    name: "Modal",
    role: "B200 Training, 4×/8× Parallel Rollout Fan-Out & Live Studio API",
    detail:
      "Powered all B200 SFT/VLM/Offline-GRPO jobs, a 4-way parallel B200 .starmap() rollout fleet (11.5× wall-clock speedup) paired with a zero-idle-GPU CPU White Circle scoring worker, persistent Volume v2 storage, and the live CORS FastAPI backend serving this app.",
  },
  {
    name: "OpenRouter",
    role: "Core Multi-Teacher Dataset Synthesis",
    detail:
      "Synthesized our foundational 1,323-example verified 32×32 and 64×64 PixelCanvas dataset using a 4-model frontier ensemble (google/gemini-3.8-flash, gemini-3.7-flash, gemini-3.6-flash, openai/gpt-5.6-luna-pro) achieving 0.72–0.73 mean CLIP.",
  },
  {
    name: "OpenAI",
    role: "Animations, Edits, 128px Masterpieces & Vision Self-Refinement",
    detail:
      "Synthesized 290 animations & 341 sprite edits (gpt-5.4-mini), plus our gpt-6-luna 64px polish pack (393), 128×128 bosses/scenes (180+), zero-occlusion Universal LPC 4-dir RPG rigs (167+), multimodal VLM self-refinement pairs (224+), and blinded pairwise visual arena judging.",
  },
  {
    name: "Lovable",
    role: "Public Zero-Login Interactive Studio & Writeup",
    detail:
      "Hosts this zero-login research showcase, live Tri-Resolution Pixel-Inkling Studio, Playable WASD Mini-RPG World sandbox, and live Vision-Tower Self-Refinement inspector connected directly to Modal.",
  },
  {
    name: "Hugging Face",
    role: "Open Model Checkpoint & Dataset Hosting",
    detail:
      "Hosts the merged checkpoint (thomasjvu/pixel-inkling-v2-mini) and full synthetic training + frozen evaluation dataset (thomasjvu/pixel-inkling-canvas-v1) with White Circle Halo Competition model & dataset cards.",
  },
];
