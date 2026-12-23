import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const dir = mkdtempSync(join(tmpdir(), "ai-mentor-benchmark-"));
try {
  const input = {
    metadata: { model: "synthetic-test", token_source: "synthetic" },
    runs: [
      { arm: "control", input_tokens: 100, output_tokens: 20, tool_calls: 10, duration_seconds: 50, cost_usd: 0.1, correctness: true },
      { arm: "control", input_tokens: 120, output_tokens: 22, tool_calls: 12, duration_seconds: 60, cost_usd: 0.12, correctness: true },
      { arm: "control", input_tokens: 110, output_tokens: 21, tool_calls: 11, duration_seconds: 55, cost_usd: 0.11, correctness: true },
      { arm: "codegraph", input_tokens: 50, output_tokens: 16, tool_calls: 4, duration_seconds: 30, cost_usd: 0.05, correctness: true },
      { arm: "codegraph", input_tokens: 60, output_tokens: 18, tool_calls: 5, duration_seconds: 35, cost_usd: 0.06, correctness: true },
      { arm: "codegraph", input_tokens: 55, output_tokens: 17, tool_calls: 4, duration_seconds: 32, cost_usd: 0.055, correctness: true }
    ]
  };
  const file = join(dir, "benchmark.json");
  writeFileSync(file, JSON.stringify(input));
  const result = spawnSync(process.execPath, ["scripts/compare-benchmark.mjs", file], {
    cwd: process.cwd(), encoding: "utf8"
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /50\.0%/);
  assert.match(result.stdout, /60\.0%/);
  assert.match(result.stdout, /control:\s+3\/3/);
  assert.match(result.stdout, /codegraph:\s+3\/3/);
  console.log("Benchmark comparison self-test passed.");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
