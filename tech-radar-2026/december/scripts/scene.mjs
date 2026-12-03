// Set up the app/ folder for a demo scene and discard any code the agent wrote.
//
//   node scripts/scene.mjs before   bloated CLAUDE.md, no rules, no hook
//   node scripts/scene.mjs after    trimmed CLAUDE.md + ast-grep rule + hook
//
// Presenter material (this script, scenes/, docs/, RUNBOOK.md) stays outside app/
// so the agent can't read the answer while it explores the codebase.

import { execSync } from "node:child_process";
import { cpSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const app = join(root, "app");
const scene = process.argv[2];
if (scene !== "before" && scene !== "after") {
  console.error("Usage: node scripts/scene.mjs <before|after>");
  process.exit(1);
}

// Reset code the agent may have changed or added. This restores app/src from git,
// so it only works once app/src is committed.
const tracked = execSync("git ls-files src", { cwd: app, encoding: "utf8" }).trim();
if (!tracked) {
  console.error("app/src isn't committed to git yet, so there's nothing to reset it to.");
  console.error('Commit first:  git add . && git commit -m "Add demo"');
  process.exit(1);
}
execSync("git checkout -- src && git clean -fdq src", { cwd: app, stdio: "inherit" });

// Remove everything a previous scene copied in.
for (const path of ["CLAUDE.md", ".claude", "rules", "sgconfig.yml"]) {
  rmSync(join(app, path), { recursive: true, force: true });
}

const from = join(root, "scenes", scene);
cpSync(join(from, "CLAUDE.md"), join(app, "CLAUDE.md"));

if (scene === "after") {
  cpSync(join(from, "rules"), join(app, "rules"), { recursive: true });
  cpSync(join(from, "sgconfig.yml"), join(app, "sgconfig.yml"));
  cpSync(join(from, "settings.json"), join(app, ".claude", "settings.json"));
  cpSync(join(from, "hooks"), join(app, ".claude", "hooks"), { recursive: true });
}

console.log(
  scene === "after"
    ? 'Scene "after": trimmed CLAUDE.md, ast-grep rule, and hook are in app/.'
    : 'Scene "before": bloated CLAUDE.md in app/, no rules or hook.',
);
console.log("Start a NEW Claude Code session in app/ so it picks up the change.");
