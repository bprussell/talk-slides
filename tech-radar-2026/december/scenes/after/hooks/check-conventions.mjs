// Claude Code PostToolUse hook: runs the ast-grep rules in rules/ on the file
// the agent just edited. If a rule matches, it prints the findings to stderr
// and exits with code 2, which sends the message back to the agent so it can
// fix its own code.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const checkedExtensions = new Set([".ts", ".mts", ".cts"]);

const input = JSON.parse(readFileSync(0, "utf8"));
const filePath = input.tool_input?.file_path;
if (!filePath || !checkedExtensions.has(extname(filePath)) || !existsSync(filePath)) process.exit(0);

const binary = join(projectDir, "node_modules", "@ast-grep", "cli", process.platform === "win32" ? "ast-grep.exe" : "ast-grep");
const target = relative(projectDir, resolve(projectDir, filePath)).replaceAll("\\", "/");

const result = spawnSync(binary, ["scan", "--json=compact", target], { cwd: projectDir, encoding: "utf8" });
if (result.error || !result.stdout) {
  process.stderr.write(`ast-grep hook could not run: ${result.error?.message ?? result.stderr}\n`);
  process.exit(0); // don't block the agent because the checker itself broke
}

const findings = JSON.parse(result.stdout).filter((f) => f.severity === "error");
if (findings.length === 0) process.exit(0);

const lines = [`Team convention check failed in ${target} (${findings.length} finding${findings.length === 1 ? "" : "s"}):`, ""];
const notes = new Map();
for (const f of findings) {
  lines.push(`  ${target}:${f.range.start.line + 1}  [${f.ruleId}] ${f.message}`);
  lines.push(`    > ${f.lines.trim().split("\n")[0]}`);
  if (f.note) notes.set(f.ruleId, f.note.trim());
}
for (const [ruleId, note] of notes) lines.push("", `${ruleId}:`, ...note.split("\n").map((l) => `  ${l}`));
lines.push("", "Fix these and re-check before continuing.");

process.stderr.write(lines.join("\n") + "\n");
process.exit(2);
