#!/usr/bin/env node
// Interactive menu for the `skills` command. No dependencies.
// The bash script `skills` does the real work (links, git exclude, checks);
// this file only asks questions, then calls it and shows the result.

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const LIB = process.env.SKILLS_HOME || path.join(os.homedir(), "agent-skills");
const CLI = path.join(path.dirname(fileURLToPath(import.meta.url)), "skills");
const out = process.stdout;
const COLS = () => Math.min(out.columns || 100, 110);

// ---------- style (256 colours: works in macOS Terminal, iTerm, VS Code) ----------
const fg = (n) => (s) => `\x1b[38;5;${n}m${s}\x1b[39m`;
const bg = (n) => (s) => `\x1b[48;5;${n}m${s}\x1b[49m`;
const bold = (s) => `\x1b[1m${s}\x1b[22m`;
const ink = {
  accent: fg(141), accent2: fg(117), soft: fg(250), dim: fg(242), faint: fg(238),
  ok: fg(114), bad: fg(210), warn: fg(221), key: (s) => bg(236)(fg(252)(` ${s} `)),
};
const GRAD = [99, 105, 111, 117, 123, 159];
const gradient = (s) => [...s].map((ch, i) => fg(GRAD[Math.floor((i / Math.max(1, s.length - 1)) * (GRAD.length - 1))])(ch)).join("");
const strip = (s) => s.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, "");
const vlen = (s) => [...strip(s)].length;
const pad = (s, w) => s + " ".repeat(Math.max(0, w - vlen(s)));
const fit = (s, w) => ([...s].length > w ? [...s].slice(0, Math.max(0, w - 1)).join("") + "…" : s);
const wrap = (s, w, max) => {
  const words = s.split(/\s+/), lines = [];
  let cur = "";
  for (const word of words) {
    if ((cur + " " + word).trim().length > w) { lines.push(cur); cur = word; } else cur = (cur + " " + word).trim();
  }
  if (cur) lines.push(cur);
  if (lines.length > max) { lines.length = max; lines[max - 1] = fit(lines[max - 1] + " …", w); }
  return lines;
};
const keyhints = (pairs) => "  " + pairs.map(([k, v]) => `${ink.key(k)} ${ink.dim(v)}`).join("  ");

function box(lines, { color = ink.faint, width = Math.min(COLS() - 2, 76), title = "" } = {}) {
  const inner = width - 4;
  const top = title
    ? color("╭─ ") + title + " " + color("─".repeat(Math.max(0, width - 5 - vlen(title))) + "╮")
    : color("╭" + "─".repeat(width - 2) + "╮");
  return [top, ...lines.map((l) => color("│ ") + pad(l, inner) + color(" │")), color("╰" + "─".repeat(width - 2) + "╯")];
}

// ---------- data ----------
function git(...args) {
  const r = spawnSync("git", args, { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : null;
}
function project() {
  const common = git("rev-parse", "--path-format=absolute", "--git-common-dir");
  return common ? path.basename(common.replace(/\/\.git$/, "")) : null;
}
function library() {
  if (!fs.existsSync(LIB)) return [];
  return fs.readdirSync(LIB, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(LIB, d.name, "SKILL.md")))
    .map((d) => {
      const text = fs.readFileSync(path.join(LIB, d.name, "SKILL.md"), "utf8");
      const desc = (text.match(/^description:\s*(.*)$/m) || [, ""])[1].trim();
      return { name: d.name, desc: desc || "(no description)" };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}
function selected() {
  const r = spawnSync(CLI, ["selected"], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.split("\n").map((s) => s.trim()).filter(Boolean) : [];
}

// Run the bash command and show its output in this style.
function run(args) {
  const r = spawnSync(CLI, args, { encoding: "utf8" });
  const lines = (r.stdout + r.stderr).split("\n").filter(Boolean);
  let summary = null;
  for (const l of lines) {
    const t = l.trim();
    if (/^removed\s/.test(t)) continue; // shown in the change list already
    else if (/^(skipped|missing)\s/.test(t)) out.write("  " + ink.warn("▲ ") + ink.soft(t.replace(/^\w+\s+/, "")) + "\n");
    else if (/^WARNING\s/.test(t)) out.write("  " + ink.bad("✖ ") + ink.bad(t.replace(/^WARNING\s+/, "")) + "\n");
    else if (/personal skill\(s\) linked/.test(t)) summary = t;
    else out.write("  " + ink.dim(t) + "\n");
  }
  return { ok: r.status === 0, summary };
}

// ---------- terminal ----------
let drawn = 0;
function draw(lines) {
  const w = (out.columns || 100) - 1;
  lines = lines.map((l) => (vlen(l) > w ? fit(strip(l), w) : l)); // never let a line wrap
  if (drawn) out.write(`\x1b[${drawn}A`);
  out.write("\x1b[0J" + lines.join("\n") + "\n");
  drawn = lines.length;
}
function settle(lines) { draw(lines); drawn = 0; }

function keys(handler) {
  return new Promise((resolve) => {
    readline.emitKeypressEvents(process.stdin);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    out.write("\x1b[?25l");
    const onKey = (str, key = {}) => {
      if (key.ctrl && key.name === "c") { cleanup(); bye(); process.exit(130); }
      const done = handler(key.name || str, str);
      if (done !== undefined) { cleanup(); resolve(done); }
    };
    const cleanup = () => {
      process.stdin.off("keypress", onKey);
      process.stdin.setRawMode(false);
      process.stdin.pause();
      out.write("\x1b[?25h");
    };
    process.stdin.on("keypress", onKey);
  });
}

// ---------- prompts ----------
const Q = (q) => `${ink.accent("◆")}  ${bold(q)}`;
const DONE = (q, a) => `${ink.ok("◇")}  ${ink.soft(q)}  ${ink.dim("›")} ${ink.accent2(a)}`;
const RAIL = ink.faint("│");

async function choose(question, options) {
  let i = 0;
  const labelW = Math.max(...options.map((o) => vlen(o.label))) + 2;
  const render = () => draw([
    Q(question),
    RAIL,
    ...options.map((o, k) => {
      const at = k === i;
      const icon = at ? ink.accent(o.icon) : ink.dim(o.icon);
      const label = at ? bold(ink.accent2(pad(o.label, labelW))) : ink.soft(pad(o.label, labelW));
      return `${RAIL} ${at ? ink.accent("❯") : " "} ${icon}  ${label}${at && o.hint ? ink.dim(o.hint) : ""}`;
    }),
    RAIL,
    keyhints([["↑↓", "move"], ["enter", "select"], ["esc", "quit"]]),
  ]);
  render();
  const v = await keys((k) => {
    if (k === "up" || k === "k") i = (i - 1 + options.length) % options.length;
    else if (k === "down" || k === "j") i = (i + 1) % options.length;
    else if (k === "return" || k === "enter") return options[i].value;
    else if (k === "escape" || k === "q") return null;
    render();
  });
  settle([DONE(question, v === null ? "quit" : options.find((o) => o.value === v).label)]);
  return v;
}

async function pick(question, items, preset) {
  const on = new Set(preset);
  let i = 0, top = 0;
  const room = Math.max(4, (out.rows || 24) - 12);
  const nameW = Math.min(30, Math.max(...items.map((t) => t.name.length)) + 2);
  const render = () => {
    if (i < top) top = i;
    if (i >= top + room) top = i - room + 1;
    const descW = Math.max(10, COLS() - nameW - 12);
    const rows = items.slice(top, top + room).map((t, k) => {
      const at = top + k === i, sel = on.has(t.name);
      const box = sel ? ink.ok("■") : ink.dim("□");
      const name = at ? bold(ink.accent2(pad(t.name, nameW))) : sel ? ink.soft(pad(t.name, nameW)) : ink.dim(pad(t.name, nameW));
      return `${RAIL} ${at ? ink.accent("❯") : " "} ${box}  ${name}${ink.faint(fit(t.desc, descW))}`;
    });
    const cur = items[i];
    const detail = wrap(cur.desc, Math.min(COLS() - 10, 80), 2);
    const more = items.length > room ? ink.dim(`   ${top + 1}–${Math.min(top + room, items.length)} of ${items.length}`) : "";
    draw([
      Q(question),
      RAIL,
      ...rows,
      RAIL + more,
      `${RAIL}  ${ink.accent("▍")} ${bold(cur.name)}`,
      ...detail.map((d) => `${RAIL}  ${ink.accent("▍")} ${ink.soft(d)}`),
      ...(detail.length < 2 ? [`${RAIL}`] : []),
      RAIL,
      `${RAIL}  ${ink.ok(String(on.size))} ${ink.dim(`of ${items.length} selected`)}`,
      keyhints([["↑↓", "move"], ["space", "select"], ["a", "all"], ["n", "none"], ["enter", "confirm"], ["esc", "back"]]),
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
  settle([DONE(question, v === null ? "back" : v.length ? `${v.length} selected` : "none")]);
  return v;
}

async function confirm(question, yes = true) {
  let v = yes;
  const render = () => draw([
    Q(question),
    `${RAIL}  ${v ? ink.ok("● Yes") : ink.dim("○ Yes")}   ${!v ? ink.bad("● No") : ink.dim("○ No")}`,
    keyhints([["←→", "switch"], ["y", "yes"], ["n", "no"], ["enter", "confirm"]]),
  ]);
  render();
  const r = await keys((k) => {
    if (["left", "right", "tab", "h", "l"].includes(k)) v = !v;
    else if (k === "y") return true;
    else if (k === "n" || k === "escape") return false;
    else if (k === "return" || k === "enter") return v;
    render();
  });
  settle([DONE(question, r ? "yes" : "no")]);
  return r;
}

function ask(question, { hint = "", check = () => null } = {}) {
  return new Promise((resolve) => {
    out.write(Q(question) + (hint ? "  " + ink.dim(hint) : "") + "\n");
    const rl = readline.createInterface({ input: process.stdin, output: out });
    const go = () => rl.question(`${RAIL}  ${ink.accent("›")} `, (a) => {
      const err = check(a.trim());
      if (err) { out.write(`${RAIL}  ${ink.bad("✖ " + err)}\n`); return go(); }
      rl.close();
      resolve(a.trim());
    });
    rl.on("SIGINT", () => { bye(); process.exit(130); });
    go();
  });
}

// ---------- screens ----------
function header(proj) {
  const items = library();
  const used = proj ? selected().length : 0;
  const stats = [
    proj ? `${ink.dim("project")} ${bold(ink.accent2(proj))}` : ink.dim("not inside a git project"),
    `${ink.dim("library")} ${ink.soft(String(items.length))} ${ink.dim(items.length === 1 ? "skill" : "skills")}`,
    proj ? `${ink.dim("in use")} ${ink.ok(String(used))}` : "",
  ].filter(Boolean).join(ink.faint("  ·  "));
  out.write("\n" + box([
    `${bold(gradient("agent-skills"))}  ${ink.dim("your skills, any project, never committed")}`,
    stats,
  ], { color: ink.accent }).join("\n") + "\n\n");
}

async function chooseForProject(proj) {
  const items = library();
  if (!items.length) { out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft("Your library is empty. Create a skill first.")}\n`); return; }
  const before = selected();
  const after = await pick(`Which skills should ${proj} use?`, items, before);
  if (after === null) return;
  const added = after.filter((n) => !before.includes(n));
  const removed = before.filter((n) => !after.includes(n));
  if (!added.length && !removed.length) { out.write(`${RAIL}  ${ink.dim("No change.")}\n`); return; }
  out.write("\n" + box([
    ...added.map((n) => `${ink.ok("+")} ${ink.soft(n)}`),
    ...removed.map((n) => `${ink.bad("−")} ${ink.dim(n)}`),
  ], { title: bold("Changes"), width: Math.min(COLS() - 2, 52) }).map((l) => "   " + l).join("\n") + "\n\n");
  if (!(await confirm("Apply these changes?"))) return;
  const r = run(["set", ...after]);
  if (r.ok) {
    out.write(`${ink.ok("✔")}  ${bold(`${after.length} ${after.length === 1 ? "skill" : "skills"} active in ${proj}`)}\n`);
    out.write(`${RAIL}  ${ink.dim("Linked for Claude Code and for Codex, Cursor & co. Nothing added to git.")}\n`);
    out.write(`${RAIL}  ${ink.dim("Start a new agent session to load them.")}\n`);
  }
}

async function createSkill(proj) {
  out.write(`${RAIL}  ${ink.dim("A skill is a folder with a SKILL.md. Start the name with")} ${ink.accent2("my-")} ${ink.dim("so it never clashes with a team's skill.")}\n${RAIL}\n`);
  const name = await ask("Skill name", {
    hint: "e.g. my-code-review",
    check: (a) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a) ? "Lowercase letters, digits and hyphens only, like my-code-review."
      : fs.existsSync(path.join(LIB, a)) ? `${a} already exists in the library.` : null,
  });
  out.write(`${RAIL}\n`);
  const desc = await ask("When should an agent use it?", {
    hint: "one sentence: all an agent sees until it needs the skill",
    check: (a) => a.length < 10 ? "Write a full sentence, e.g. \"Use this whenever you review a pull request.\"" : null,
  });
  const dir = path.join(LIB, name), file = path.join(dir, "SKILL.md");
  fs.mkdirSync(dir, { recursive: true });
  const title = name.replace(/^my-/, "").replace(/-/g, " ");
  fs.writeFileSync(file,
`---
name: ${name}
description: ${desc}
---

# ${title[0].toUpperCase() + title.slice(1)}

<!-- Write the instructions here: the steps, the rules, and what "done" looks like.
     Keep this file short. Put long material in references/ next to it and say
     when to read it, e.g. "Read references/checklist.md before approving." -->
`);
  out.write(`\n${ink.ok("✔")}  ${bold("Created")} ${ink.accent2(name)}\n${RAIL}  ${ink.dim(file)}\n\n`);
  if (proj && (await confirm(`Use ${name} in ${proj} now?`))) {
    const r = run(["add", name]);
    if (r.ok) out.write(`${ink.ok("✔")}  ${ink.soft(`${name} is active in ${proj}`)}\n`);
  }
  if (await confirm("Open SKILL.md to write the instructions?")) {
    const editor = process.env.VISUAL || process.env.EDITOR;
    if (editor) spawnSync(editor, [file], { stdio: "inherit" });
    else spawnSync("open", ["-t", file]);
  }
}

function showLibrary(proj) {
  const items = library();
  const on = proj ? new Set(selected()) : new Set();
  const width = Math.min(COLS() - 2, 96);
  const nameW = Math.min(30, Math.max(8, ...items.map((t) => t.name.length)) + 2);
  const rows = items.length
    ? items.map((t) => `${on.has(t.name) ? ink.ok("■") : ink.dim("□")}  ${(on.has(t.name) ? ink.soft : ink.dim)(pad(t.name, nameW))}${ink.faint(fit(t.desc, width - nameW - 8))}`)
    : [ink.dim("Empty. Choose “Create a new skill” to add the first one.")];
  out.write("\n" + box([...rows, "", ink.dim(LIB) + (proj ? ink.dim(`   ■ in use in ${proj}`) : "")], { title: bold("Library") + ink.dim(` ${items.length}`), width }).join("\n") + "\n");
}

function bye() { out.write(`\n${ink.dim("  bye")} ${ink.accent("✦")}\n\n`); }

// ---------- main ----------
async function main() {
  const proj = project();
  header(proj);
  for (;;) {
    const options = [
      proj && { icon: "◉", label: "Choose skills for this project", value: "choose" },
      { icon: "✚", label: "Create a new skill", value: "create" },
      { icon: "☰", label: "Show my library", value: "show" },
      proj && { icon: "↻", label: "Re-link this project", value: "sync", hint: "after a clone, new worktree or new machine" },
      { icon: "✕", label: "Exit", value: "exit" },
    ].filter(Boolean);
    const v = await choose("What do you want to do?", options);
    if (v === null || v === "exit") break;
    if (v === "choose") await chooseForProject(proj);
    if (v === "create") await createSkill(proj);
    if (v === "show") showLibrary(proj);
    if (v === "sync") {
      const r = run(["sync"]);
      if (r.ok) out.write(`${ink.ok("✔")}  ${ink.soft("Re-linked")} ${ink.dim(r.summary ? r.summary.replace(/ for Claude.*/, "") : "")}\n`);
    }
    out.write("\n");
  }
  bye();
}

main().catch((e) => { out.write("\x1b[?25h"); console.error(e); process.exit(1); });
