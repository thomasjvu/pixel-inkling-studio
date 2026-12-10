import { MODAL_API_BASE } from "../data/benchmarks";

export interface HealthResponse {
  status: string;
  model: string;
  resolutions: number[];
  modes: string[];
}

export interface GenerateResponse {
  ok: boolean;
  error?: string;
  code: string;
  png_data_uri?: string | null;
  png_native_data_uri?: string | null;
  latency_s: number;
  metrics?: Record<string, number>;
}

export interface AnimateResponse {
  ok: boolean;
  error?: string;
  code: string;
  gif_data_uri?: string | null;
  frames_data_uri?: string[];
  latency_s: number;
  metrics?: Record<string, number>;
}

export interface EditResponse {
  ok: boolean;
  edit_verified?: boolean;
  error?: string;
  code: string;
  png_data_uri?: string | null;
  latency_s: number;
  metrics?: Record<string, number>;
}

export interface RefineResponse {
  ok: boolean;
  t2_ok?: boolean;
  fallback_to_t1?: boolean;
  error?: string;
  critique?: string;
  code: string;
  png_data_uri?: string | null;
  latency_s: number;
  metrics?: {
    t1_craft: number;
    t2_craft: number;
    t1_ops: number;
    t2_ops: number;
  };
}

export interface SpritesheetResponse {
  ok: boolean;
  error?: string;
  code: string;
  sheet_data_uri?: string | null;
  frames_by_dir?: Record<string, string[]>;
  gifs_by_dir?: Record<string, string>;
  latency_s: number;
  metrics?: Record<string, number>;
}

export interface RenderResponse {
  ok: boolean;
  error?: string;
  png_data_uri?: string | null;
  gif_data_uri?: string | null;
  sheet_data_uri?: string | null;
  frames_by_dir?: Record<string, string[]>;
}

async function postJson<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${MODAL_API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`HTTP ${res.status}: ${txt.slice(0, 240)}`);
  }
  return (await res.json()) as T;
}

export async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetch(`${MODAL_API_BASE}/health`);
  if (!res.ok) throw new Error(`Health check failed (${res.status})`);
  return (await res.json()) as HealthResponse;
}

export const apiGenerate = (payload: {
  prompt: string;
  width: 32 | 64 | 128;
  transparent: boolean;
  temperature?: number;
  seed?: number;
}) => postJson<GenerateResponse>("/generate", payload);

export const apiAnimate = (payload: {
  prompt: string;
  width: 32 | 64;
  temperature?: number;
  seed?: number;
  duration_ms?: number;
}) => postJson<AnimateResponse>("/animate", payload);

export const apiEdit = (payload: {
  base_code: string;
  instruction: string;
  width: 32 | 64 | 128;
  transparent: boolean;
  temperature?: number;
  seed?: number;
}) => postJson<EditResponse>("/edit", payload);

export const apiRefine = (payload: {
  prompt: string;
  draft_code: string;
  width: 32 | 64 | 128;
  transparent: boolean;
  temperature?: number;
  seed?: number;
}) => postJson<RefineResponse>("/refine", payload);

export const apiSpritesheet = (payload: {
  prompt: string;
  width?: number;
  temperature?: number;
  seed?: number;
}) => postJson<SpritesheetResponse>("/spritesheet", payload);

export const apiRender = (payload: {
  code: string;
  mode: "static" | "animate" | "spritesheet";
  width: 32 | 64 | 128;
  transparent?: boolean;
}) => postJson<RenderResponse>("/render", payload);
