#!/usr/bin/env node
import { readFile } from "node:fs/promises";

const file = process.argv[2];
if (!file || file === "--help" || file === "-h") {
  console.log("Usage: node scripts/compare-benchmark.mjs <benchmark.json>");
  process.exit(file ? 0 : 2);
}

const metrics = [
  ["input_tokens", "Input tokens"],
  ["output_tokens", "Output tokens"],
  ["tool_calls", "Tool calls"],
  ["duration_seconds", "Duration (seconds)"],
  ["cost_usd", "Cost (USD)"],
];

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function reduction(control, treatment) {
  if (control === 0) return null;
  return ((control - treatment) / control) * 100;
}

const data = JSON.parse(await readFile(file, "utf8"));
if (!Array.isArray(data.runs)) {
  throw new Error('Invalid input: expected a top-level "runs" array.');
}

const arms = {
  control: data.runs.filter((run) => run.arm === "control"),
  codegraph: data.runs.filter((run) => run.arm === "codegraph"),
};

for (const arm of Object.keys(arms)) {
  if (arms[arm].length === 0) {
    throw new Error(`Missing runs for arm: ${arm}`);
  }
}

console.log("AI Optimization Mentor — A/B benchmark");
if (data.metadata) {
  console.log(`Model: ${data.metadata.model ?? "not specified"}`);
  console.log(`Commit: ${data.metadata.repository_commit ?? "not specified"}`);
  console.log(`Token source: ${data.metadata.token_source ?? "not specified"}`);
}
console.log(`Samples: control=${arms.control.length}, codegraph=${arms.codegraph.length}`);
console.log("\nMetric                         Control       CodeGraph     Reduction");

for (const [key, label] of metrics) {
  const values = {};
  let valid = true;
  for (const arm of Object.keys(arms)) {
    const samples = arms[arm].map((run) => run[key]);
    if (samples.some((value) => typeof value !== "number" || !Number.isFinite(value) || value < 0)) {
      valid = false;
      break;
    }
    values[arm] = median(samples);
  }
  if (!valid) {
    console.log(`${label.padEnd(30)} not measured   not measured   n/a`);
    continue;
  }
  const pct = reduction(values.control, values.codegraph);
  const format = (value) => key === "cost_usd" ? `$${value.toFixed(4)}` : value.toFixed(1);
  console.log(
    `${label.padEnd(30)} ${format(values.control).padStart(10)}   ${format(values.codegraph).padStart(10)}   ${pct === null ? "n/a" : `${pct.toFixed(1)}%`}`
  );
}

const correctness = Object.fromEntries(
  Object.entries(arms).map(([arm, runs]) => [
    arm,
    runs.filter((run) => run.correctness === true).length,
  ])
);
console.log("\nCorrect runs (explicit correctness=true):");
console.log(`  control:   ${correctness.control}/${arms.control.length}`);
console.log(`  codegraph: ${correctness.codegraph}/${arms.codegraph.length}`);
console.log("\nPositive reduction means lower measured usage in the CodeGraph arm.");
console.log("Compare answer correctness and sample conditions before drawing conclusions.");
