#!/usr/bin/env node
// Interactive menu for the `skills` command. No dependencies.
// The bash script `skills` does the real work (links, git exclude, checks);
// this file only asks questions and then calls it.

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const LIB = process.env.SKILLS_HOME || path.join(os.homedir(), "agent-skills");
const CLI = path.join(path.dirname(fileURLToPath(import.meta.url)), "skills");
const out = process.stdout;

// ---------- colours ----------
const c = (code) => (s) => `\x1b[${code}m${s}\x1b[0m`;
const bold = c(1), dim = c(2), cyan = c(36), green = c(32), red = c(31), yellow = c(33);

// ---------- data ----------
function git(...args) {
  const r = spawnSync("git", args, { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : null;
}
function project() {
  const common = git("rev-parse", "--path-format=absolute", "--git-common-dir");
  if (!common) return null;
  return path.basename(common.replace(/\/\.git$/, ""));
}
function library() {
  if (!fs.existsSync(LIB)) return [];
  return fs.readdirSync(LIB, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(LIB, d.name, "SKILL.md")))
    .map((d) => {
      const text = fs.readFileSync(path.join(LIB, d.name, "SKILL.md"), "utf8");
      const desc = (text.match(/^description:\s*(.*)$/m) || [, ""])[1].trim();
      return { name: d.name, desc };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}
function selected() {
  const r = spawnSync(CLI, ["selected"], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.split("\n").map((s) => s.trim()).filter(Boolean) : [];
}

// ---------- terminal helpers ----------
let drawn = 0;
function draw(lines) {
  if (drawn) out.write(`\x1b[${drawn}A`);
  out.write("\x1b[0J" + lines.join("\n") + "\n");
  drawn = lines.length;
}
function fit(s, width) {
  return s.length > width ? s.slice(0, Math.max(0, width - 1)) + "…" : s;
}
function keys(handler) {
  return new Promise((resolve) => {
    readline.emitKeypressEvents(process.stdin);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    out.write("\x1b[?25l"); // hide cursor
    const onKey = (str, key = {}) => {
      if (key.ctrl && key.name === "c") { cleanup(); out.write("\n"); process.exit(130); }
      const done = handler(key.name || str, str);
      if (done !== undefined) { cleanup(); resolve(done); }
    };
    const cleanup = () => {
      process.stdin.off("keypress", onKey);
      process.stdin.setRawMode(false);
      process.stdin.pause();
      out.write("\x1b[?25h");
      drawn = 0;
    };
    process.stdin.on("keypress", onKey);
  });
}

// ---------- prompts ----------
// Single choice. Returns the chosen value, or null on Esc/q.
async function choose(question, options) {
  let i = 0;
  const render = () => draw([
    `${cyan("?")} ${bold(question)} ${dim("(↑↓ move, enter select)")}`,
    ...options.map((o, k) => (k === i ? cyan(`❯ ${o.label}`) : `  ${o.label}`) + (o.hint ? dim(`  ${o.hint}`) : "")),
  ]);
  render();
  const v = await keys((k) => {
    if (k === "up" || k === "k") i = (i - 1 + options.length) % options.length;
    else if (k === "down" || k === "j") i = (i + 1) % options.length;
    else if (k === "return" || k === "enter") return options[i].value;
    else if (k === "escape" || k === "q") return null;
    render();
  });
  draw([`${green("✔")} ${bold(question)} ${dim(v === null ? "cancelled" : options.find((o) => o.value === v).label)}`]);
  drawn = 0;
  return v;
}

// Multiple choice. Returns the array of chosen names, or null on Esc/q.
async function pick(question, items, preset) {
  const on = new Set(preset);
  let i = 0, top = 0;
  const width = (out.columns || 100) - 4;
  const room = Math.max(5, (out.rows || 24) - 6);
  const render = () => {
    if (i < top) top = i;
    if (i >= top + room) top = i - room + 1;
    const nameW = Math.min(28, Math.max(...items.map((t) => t.name.length)) + 2);
    const rows = items.slice(top, top + room).map((t, k) => {
      const at = top + k === i;
      const box = on.has(t.name) ? green("◉") : dim("◯");
      const name = t.name.padEnd(nameW);
      const line = `${at ? cyan("❯") : " "} ${box} ${at ? cyan(name) : name}`;
      return line + dim(fit(t.desc, Math.max(10, width - nameW - 6)));
    });
    draw([
      `${cyan("?")} ${bold(question)}`,
      dim("  ↑↓ move · space select · a all · n none · enter confirm · esc cancel"),
      ...rows,
      items.length > room ? dim(`  ${top + 1}-${Math.min(top + room, items.length)} of ${items.length}`) : dim(`  ${on.size} selected`),
    ]);
  };
  render();
  const v = await keys((k, str) => {
    if (k === "up" || k === "k") i = (i - 1 + items.length) % items.length;
    else if (k === "down" || k === "j") i = (i + 1) % items.length;
    else if (k === "space" || str === " ") { const n = items[i].name; on.has(n) ? on.delete(n) : on.add(n); }
    else if (k === "a") items.forEach((t) => on.add(t.name));
    else if (k === "n") on.clear();
    else if (k === "return" || k === "enter") return items.map((t) => t.name).filter((n) => on.has(n));
    else if (k === "escape" || k === "q") return null;
    render();
  });
  draw([`${green("✔")} ${bold(question)} ${dim(v === null ? "cancelled" : v.length ? v.join(", ") : "none")}`]);
  drawn = 0;
  return v;
}

// Yes/no. Enter takes the default.
async function confirm(question, yes = true) {
  out.write(`${cyan("?")} ${bold(question)} ${dim(yes ? "(Y/n)" : "(y/N)")} `);
  const v = await keys((k) => {
    if (k === "y") return true;
    if (k === "n" || k === "escape") return false;
    if (k === "return" || k === "enter") return yes;
  });
  out.write((v ? green("yes") : red("no")) + "\n");
  return v;
}

// One line of text.
function ask(question, { hint = "", check = () => null } = {}) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: out });
    const go = () => rl.question(`${cyan("?")} ${bold(question)} ${hint ? dim(hint + " ") : ""}`, (a) => {
      const err = check(a.trim());
      if (err) { out.write(red(`  ${err}\n`)); return go(); }
      rl.close();
      resolve(a.trim());
    });
    rl.on("SIGINT", () => { out.write("\n"); process.exit(130); });
    go();
  });
}

// ---------- actions ----------
async function chooseForProject(proj) {
  const items = library();
  if (!items.length) {
    out.write(yellow(`  Your library ${LIB} has no skills yet. Create one first.\n`));
    return;
  }
  const before = selected();
  const after = await pick(`Which skills should ${bold(proj)} use?`, items, before);
  if (after === null) return;
  const added = after.filter((n) => !before.includes(n));
  const removed = before.filter((n) => !after.includes(n));
  if (!added.length && !removed.length) { out.write(dim("  No change.\n")); return; }
  out.write("\n");
  added.forEach((n) => out.write(green(`  + ${n}\n`)));
  removed.forEach((n) => out.write(red(`  - ${n}\n`)));
  out.write("\n");
  if (!(await confirm("Apply these changes?"))) return;
  const r = spawnSync(CLI, ["set", ...after], { stdio: "inherit" });
  if (r.status === 0) out.write(green("✔ Done.") + dim(" Nothing was added to git; start a new agent session to load them.\n"));
}

async function createSkill(proj) {
  out.write(dim("  A skill is a folder with a SKILL.md. Tip: start the name with my- so it never clashes with a team's skill.\n"));
  const name = await ask("Skill name:", {
    hint: "(e.g. my-code-review)",
    check: (a) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a) ? "Use lowercase letters, digits and hyphens, like my-code-review."
      : fs.existsSync(path.join(LIB, a)) ? `${a} already exists in the library.` : null,
  });
  const desc = await ask("When should an agent use it?", {
    hint: "(one sentence; this is all an agent sees until it needs the skill)",
    check: (a) => a.length < 10 ? "Write a full sentence, e.g. \"Use this whenever you review a pull request.\"" : null,
  });
  const dir = path.join(LIB, name);
  fs.mkdirSync(dir, { recursive: true });
  const title = name.replace(/^my-/, "").replace(/-/g, " ");
  fs.writeFileSync(path.join(dir, "SKILL.md"),
`---
name: ${name}
description: ${desc}
---

# ${title[0].toUpperCase() + title.slice(1)}

<!-- Write the instructions here: the steps, the rules, and what "done" looks like.
     Keep this file short. Put long material in references/ next to it and say
     when to read it, e.g. "Read references/checklist.md before approving." -->
`);
  const file = path.join(dir, "SKILL.md");
  out.write(green(`✔ Created ${file}\n`));
  if (proj && (await confirm(`Use ${name} in ${proj} now?`))) {
    spawnSync(CLI, ["add", name], { stdio: "inherit" });
  }
  if (await confirm("Open SKILL.md in your editor to write the instructions?")) {
    const editor = process.env.VISUAL || process.env.EDITOR;
    if (editor) spawnSync(editor, [file], { stdio: "inherit" });
    else spawnSync("open", ["-t", file]);
  }
}

function showLibrary(proj) {
  const items = library();
  const on = proj ? new Set(selected()) : new Set();
  out.write(dim(`  Library: ${LIB}\n`));
  if (!items.length) out.write(dim("  (empty)\n"));
  const w = (out.columns || 100) - 34;
  for (const t of items) {
    out.write(`  ${on.has(t.name) ? green("◉") : dim("◯")} ${t.name.padEnd(28)}${dim(fit(t.desc, w))}\n`);
  }
  if (proj) out.write(dim(`  ◉ = used in ${proj}\n`));
}

// ---------- main ----------
async function main() {
  const proj = project();
  out.write(`\n${bold("agent-skills")} ${dim("·")} ${proj ? `project ${cyan(proj)}` : dim("not inside a git project")}\n\n`);
  for (;;) {
    const options = [
      proj && { label: "Choose skills for this project", value: "choose" },
      { label: "Create a new skill", value: "create" },
      { label: "Show my skill library", value: "show" },
      proj && { label: "Re-link this project", value: "sync", hint: "after a clone, new worktree or new machine" },
      { label: "Exit", value: "exit" },
    ].filter(Boolean);
    const v = await choose("What do you want to do?", options);
    if (v === null || v === "exit") break;
    if (v === "choose") await chooseForProject(proj);
    if (v === "create") await createSkill(proj);
    if (v === "show") showLibrary(proj);
    if (v === "sync") spawnSync(CLI, ["sync"], { stdio: "inherit" });
    out.write("\n");
  }
}

main().catch((e) => { out.write("\x1b[?25h"); console.error(e); process.exit(1); });
