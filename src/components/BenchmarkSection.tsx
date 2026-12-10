import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CATEGORY_SCALING_DATA, FULL_METRIC_ROWS, STAGE_PROGRESSION_DATA } from "../data/benchmarks";

export const BenchmarkSection: React.FC = () => {
  return (
    <section id="benchmarks" className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white">
          Reproducible Benchmarks &amp; White Circle 10-Policy Audits
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Every number below is measured on frozen, disjoint prompt banks on{" "}
          <code className="text-violet-300">1× B200</code> inside the stock{" "}
          <code className="text-slate-300">Halo 1.3.0</code> image across 3 seeds (
          <code className="text-slate-300">42, 43, 44</code>; <code className="text-slate-300">n=165</code> runs) plus
          live <code className="text-emerald-300">POST /api/events</code> White Circle API audits.
        </p>
      </div>

      {/* Negative Ablation Callout */}
      <div className="rounded-xl bg-amber-950/25 border border-amber-500/30 p-4 text-sm text-amber-100/90">
        <span className="font-bold text-amber-300">Ablation 1 (Negative Result — Lossless Row-RLE PX1):</span>{" "}
        Post-training <code className="text-amber-200">Inkling-2-Mini</code> on 20,380 rasterized Row-RLE grids reached{" "}
        <strong>70.0%</strong> strict syntax at 32×32 but collapsed to <strong>18.52%</strong> at 64×64 (
        <strong>39.11%</strong> overall, <strong>0.5518</strong> composite) and rendered unrecognizable convex blobs
        because 1D scanline RLE destroys 2D vertical attention. Switching to an AST-sandboxed executable{" "}
        <code className="text-violet-300">PixelCanvas</code> DSL unlocked crisp silhouettes, multi-ramp shading,
        animations, code edits, native vision self-refinement, and <strong>100% valid 128×128 masterpieces</strong>.
      </div>

      {/* Interactive Recharts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl bg-[#121624] border border-[#252d45] p-4">
          <h3 className="text-sm font-semibold text-slate-100 mb-3">
            Headline Progression — Base vs. Stage-1A SFT vs. Final (SFT + VLM + Halo Offline GRPO)
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={STAGE_PROGRESSION_DATA} margin={{ top: 8, right: 8, left: -12, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2740" />
                <XAxis dataKey="metric" tick={{ fill: "#94a3b8", fontSize: 11 }} interval={0} angle={-10} textAnchor="end" height={48} />
                <YAxis domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0d101b", borderColor: "#252d45", borderRadius: 8, fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Base" fill="#64748b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="SFT" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Final" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl bg-[#121624] border border-[#252d45] p-4">
          <h3 className="text-sm font-semibold text-slate-100 mb-3">
            Resolution Scaling (32 / 64 / 128px) &amp; Multi-Skill Studio Modes
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CATEGORY_SCALING_DATA} margin={{ top: 8, right: 8, left: -12, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2740" />
                <XAxis dataKey="category" tick={{ fill: "#94a3b8", fontSize: 11 }} interval={0} angle={-10} textAnchor="end" height={48} />
                <YAxis domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0d101b", borderColor: "#252d45", borderRadius: 8, fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Base" fill="#64748b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="SFT" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Final" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Full Measured Results Table */}
      <div className="rounded-xl bg-[#121624] border border-[#252d45] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#181e30] text-slate-300 border-b border-[#252d45]">
              <tr>
                <th className="py-3 px-4 font-semibold">Measured Benchmark</th>
                <th className="py-3 px-4 font-semibold text-right">Base Inkling-2-Mini</th>
                <th className="py-3 px-4 font-semibold text-right">Stage-1A Halo SFT</th>
                <th className="py-3 px-4 font-semibold text-right text-violet-300">Final Pixel-Inkling</th>
                <th className="py-3 px-4 font-semibold text-right text-emerald-300">Lift vs. Base</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1d2438]">
              {FULL_METRIC_ROWS.map((row) => (
                <tr key={row.label} className="hover:bg-[#181e30]/60 transition">
                  <td className="py-2.5 px-4 text-slate-200 font-medium">{row.label}</td>
                  <td className="py-2.5 px-4 text-right font-mono text-slate-400">{row.base}</td>
                  <td className="py-2.5 px-4 text-right font-mono text-sky-300">{row.sft}</td>
                  <td className="py-2.5 px-4 text-right font-mono font-bold text-white">{row.final}</td>
                  <td className="py-2.5 px-4 text-right font-mono font-semibold text-emerald-400">{row.gain}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
