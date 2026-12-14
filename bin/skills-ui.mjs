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
// This folder as the `skills` command sees it: { name, root, main, git, blocked }.
let PINFO = null;
function project() {
  const r = spawnSync(CLI, ["info"], { encoding: "utf8" });
  if (r.status !== 0) return null;
  PINFO = Object.fromEntries(r.stdout.split("\n").filter(Boolean).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
  PINFO.git = PINFO.git === "1";
  return PINFO.blocked ? null : PINFO.name;
}
const isHere = (list) => list.path && PINFO && list.path === PINFO.main;
// The description from SKILL.md frontmatter, including folded (>, |) and quoted forms.
function readDesc(text) {
  const m = text.match(/^description:[ \t]*(.*(?:\n[ \t]+.*)*)$/m);
  let desc = m ? m[1].replace(/\n[ \t]+/g, " ").replace(/^[>|][-+]?\s*/, "").trim() : "";
  if (/^".*"$/.test(desc)) { try { desc = JSON.parse(desc); } catch {} }
  else if (/^'.*'$/.test(desc)) desc = desc.slice(1, -1).replace(/''/g, "'");
  return desc || "(no description)";
}
function library() {
  if (!fs.existsSync(LIB)) return [];
  return fs.readdirSync(LIB, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(LIB, d.name, "SKILL.md")))
    .map((d) => ({ name: d.name, desc: readDesc(fs.readFileSync(path.join(LIB, d.name, "SKILL.md"), "utf8")) }))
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
      const done = handler(key.name || str, str, key);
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

// One line of text. Returns the text, or null when the person presses Esc (go back).
async function ask(question, { hint = "", check = () => null, initial = "" } = {}) {
  let value = initial, err = null;
  const render = () => {
    const room = Math.max(20, (out.columns || 100) - 9);
    const shown = [...value].length > room ? "…" + [...value].slice(-(room - 1)).join("") : value;
    draw([
      Q(question) + (hint ? "  " + ink.dim(hint) : ""),
      `${RAIL}  ${ink.accent("›")} ${shown}${ink.accent("▏")}`,
      err ? `${RAIL}  ${ink.bad("✖ " + err)}` : RAIL,
      keyhints([["enter", "confirm"], ["esc", "back"], ["ctrl+u", "clear"]]),
    ]);
  };
  render();
  const v = await keys((k, str, key) => {
    if (k === "escape") return null;
    if (k === "return" || k === "enter") {
      err = check(value.trim());
      if (!err) return value.trim();
    } else if (k === "backspace") value = [...value].slice(0, -1).join("");
    else if (key.ctrl && k === "u") value = "";
    else if (key.ctrl && k === "w") value = value.replace(/\S+\s*$/, "");
    else if (str && !key.ctrl && !key.meta && str >= " " && k !== "tab") { value += str; err = null; }
    render();
  });
  settle([DONE(question, v === null ? "back" : v || "—")]);
  return v;
}

// ---------- screens ----------
function header(proj) {
  const items = library();
  const used = proj ? selected().length : 0;
  const stats = [
    proj ? `${ink.dim("project")} ${bold(ink.accent2(proj))}${PINFO.git ? "" : ink.dim(" (folder, not git)")}`
      : PINFO && PINFO.blocked ? ink.dim(`${PINFO.main.replace(os.homedir(), "~")} is ${PINFO.blocked.split(":")[0]}, not a project`)
      : ink.dim("not a project"),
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
    out.write(`${RAIL}  ${ink.dim(`Linked for Claude Code and for Codex, Cursor & co. ${PINFO.git ? "Nothing added to git." : "Not a git project, so nothing can commit them."}`)}\n`);
    if (!PINFO.git) out.write(`${RAIL}  ${ink.dim("If you run git init here later, choose Re-link once to hide them from git.")}\n`);
    out.write(`${RAIL}  ${ink.dim("Start a new agent session to load them.")}\n`);
  }
}

// ---------- creating skills ----------
const AGENTS = [
  { cmd: "claude", label: "Claude Code" },
  { cmd: "codex", label: "Codex" },
  { cmd: "gemini", label: "Gemini CLI" },
];
const installed = (cmd) => spawnSync("sh", ["-c", `command -v ${cmd}`], { stdio: "ignore" }).status === 0;
const skillNames = () => new Set(library().map((t) => t.name));

async function createSkill(proj) {
  const agents = AGENTS.filter((a) => installed(a.cmd));
  const v = await choose("How do you want to create it?", [
    { icon: "✦", label: "With an AI agent", value: "agent",
      hint: agents.length ? `${agents.map((a) => a.label).join(" or ")}: describe it, or give a link` : "no agent CLI found" },
    { icon: "⇣", label: "Import from GitHub", value: "import", hint: "copy skills that already exist in a repo" },
    { icon: "✎", label: "Blank template", value: "blank", hint: "write it yourself" },
    { icon: "←", label: "Back", value: "back" },
  ]);
  if (v === "agent") return createWithAgent(proj, agents);
  if (v === "import") return importFromGitHub(proj, agents);
  if (v === "blank") return createBlank(proj);
}

// After skills appear in the library: check them, save history, offer to use them here.
async function welcome(names, proj, how) {
  if (!names.length) { out.write(`${RAIL}  ${ink.dim("No new skill was added to the library.")}\n`); return; }
  for (const n of names) {
    const t = library().find((s) => s.name === n);
    const problems = [];
    if (!t || t.desc === "(no description)") problems.push("no description");
    const head = fs.readFileSync(path.join(LIB, n, "SKILL.md"), "utf8").match(/^name:\s*(.*)$/m);
    if (!head || head[1].trim().replace(/^["']|["']$/g, "") !== n) problems.push("name: in SKILL.md differs from the folder");
    out.write(`${ink.ok("✔")}  ${bold("New skill")} ${ink.accent2(n)}\n`);
    if (t) wrap(t.desc, Math.min(COLS() - 8, 76), 3).forEach((l) => out.write(`${RAIL}  ${ink.soft(l)}\n`));
    problems.forEach((p) => out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft(p)} ${ink.dim("· fix it in Manage my library")}\n`));
  }
  saveHistory(`${names.join(", ")}: ${how}`);
  if (proj && (await confirm(`Use ${names.length > 1 ? "them" : names[0]} in ${proj} now?`))) {
    run(["add", ...names]);
    out.write(`${ink.ok("✔")}  ${ink.soft(`Active in ${proj}`)} ${ink.dim("· start a new agent session to load it")}\n`);
  }
}

async function createWithAgent(proj, agents, request = null) {
  if (!agents.length) {
    out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft("No agent CLI found (claude, codex or gemini). Install one, or use Blank template.")}\n`);
    return;
  }
  let agent = agents[0];
  if (agents.length > 1) {
    const c = await choose("Which agent?", [...agents.map((a) => ({ icon: "›", label: a.label, value: a.cmd })), { icon: "←", label: "Back", value: "back" }]);
    if (c === null || c === "back") return;
    agent = agents.find((a) => a.cmd === c);
  }
  if (request === null) {
    out.write(`${RAIL}\n`);
    request = await ask("What skill do you want?", { hint: "describe it, or paste a GitHub/web link · enter to explain inside the agent" });
    if (request === null) return;
  }
  const prompt = [
    `Create a new skill in this library (${LIB}).`,
    `First read skill-writer/SKILL.md and follow it.`,
    "",
    request ? `What I want: ${request}` : "Ask me what skill I want.",
  ].join("\n");
  out.write(`\n${ink.accent("✦")}  ${bold(`Opening ${agent.label}`)} ${ink.dim("in ~/agent-skills")}\n`);
  out.write(`${RAIL}  ${ink.dim("Talk to it like normal. When the skill is written, exit the agent")} ${ink.dim(agent.cmd === "claude" ? "(/exit, or Ctrl+C twice)" : "(/quit, or Ctrl+C)")}\n`);
  out.write(`${RAIL}  ${ink.dim("to come back here; new skills are checked and saved.")}\n\n`);
  const before = skillNames();
  spawnSync(agent.cmd, [prompt], { cwd: LIB, stdio: "inherit" });
  const created = [...skillNames()].filter((n) => !before.has(n));
  out.write(`\n${ink.accent("✦")}  ${bold(`Back from ${agent.label}`)}\n`);
  const changed = spawnSync("git", ["-C", LIB, "status", "--porcelain"], { encoding: "utf8" }).stdout
    .split("\n").filter(Boolean).map((l) => l.slice(3).split("/")[0]).filter((d) => d && !created.includes(d) && skillNames().has(d));
  if ([...new Set(changed)].length) out.write(`${RAIL}  ${ink.dim(`Also changed: ${[...new Set(changed)].join(", ")}`)}\n`);
  await welcome(created, proj, `written with ${agent.label}`);
}

function parseGitHub(link) {
  const m = link.trim().match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:\/(?:tree|blob)\/([^/]+)(?:\/(.*?))?)?\/?$/);
  if (!m) return null;
  return { owner: m[1], repo: m[2], branch: m[3] || null, sub: (m[4] || "").replace(/\/SKILL\.md$/, "") };
}

function findSkills(root) {
  const found = [];
  const walk = (dir, depth) => {
    if (depth > 6) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name === ".git" || e.name === "node_modules") continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p, depth + 1);
      else if (e.name === "SKILL.md") found.push(dir);
    }
  };
  walk(root, 0);
  return found.map((dir) => {
    const text = fs.readFileSync(path.join(dir, "SKILL.md"), "utf8");
    const name = ((text.match(/^name:\s*(.*)$/m) || [])[1] || path.basename(dir)).trim().replace(/^["']|["']$/g, "");
    const desc = readDesc(text);
    const files = fs.readdirSync(dir, { recursive: true }).filter((f) => !String(f).startsWith(".") && fs.statSync(path.join(dir, f)).isFile());
    const scripts = files.filter((f) => /\.(sh|bash|zsh|py|js|mjs|cjs|ts|rb|pl|ps1|exe|bin)$/i.test(f) || /(^|\/)scripts\//.test(f));
    return { dir, name, desc: `${desc}${scripts.length ? `  [${scripts.length} script${scripts.length > 1 ? "s" : ""}]` : ""}`, scripts };
  });
}

async function importFromGitHub(proj, agents) {
  out.write(`${RAIL}\n`);
  const link = await ask("GitHub link", { hint: "a repo, or a folder in it: github.com/owner/repo/tree/main/skills/x",
    check: (a) => (parseGitHub(a) ? null : "That does not look like a GitHub link, e.g. https://github.com/owner/repo") });
  if (link === null) return;
  const gh = parseGitHub(link);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "skills-import-"));
  try {
    out.write(`${RAIL}  ${ink.dim(`Downloading ${gh.owner}/${gh.repo}…`)}\n`);
    const args = ["clone", "--depth", "1", "--quiet", ...(gh.branch ? ["--branch", gh.branch] : []), `https://github.com/${gh.owner}/${gh.repo}.git`, path.join(tmp, "repo")];
    const r = spawnSync("git", args, { encoding: "utf8", env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });
    if (r.status !== 0) {
      out.write(`${RAIL}  ${ink.bad("✖")} ${ink.soft("Could not download it (private, misspelled, or no network).")}\n`);
      return;
    }
    const root = path.join(tmp, "repo", gh.sub);
    const found = fs.existsSync(root) ? findSkills(root) : [];
    if (!found.length) {
      out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft("No SKILL.md in it, so there is nothing to copy as it is.")}\n`);
      if (agents.length && (await confirm("Ask an AI agent to turn it into a skill instead?"))) {
        return createWithAgent(proj, agents, `Make a skill from ${link}. Read the repository first.`);
      }
      return;
    }
    const chosen = await pick(`Which skills from ${gh.owner}/${gh.repo}?`, found.map((f, i) => ({ ...f, name: f.name, key: i })), found.length === 1 ? [found[0].name] : []);
    if (!chosen || !chosen.length) return;
    const commit = spawnSync("git", ["-C", path.join(tmp, "repo"), "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).stdout.trim();
    const added = [];
    for (const n of chosen) {
      const f = found.find((x) => x.name === n);
      let target = NAME_OK.test(n) ? n : n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      if (fs.existsSync(path.join(LIB, target))) {
        out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft(`${target} already exists in your library.`)}\n`);
        target = await ask(`New name for ${n}`, { initial: `${target}-2`, hint: "or keep typing; enter to confirm",
          check: (a) => (!NAME_OK.test(a) ? "Lowercase letters, digits and hyphens only." : fs.existsSync(path.join(LIB, a)) ? `${a} already exists.` : null) });
        if (target === null) continue;
      }
      fs.cpSync(f.dir, path.join(LIB, target), { recursive: true, filter: (s) => !s.split(path.sep).includes(".git") });
      if (target !== n) setFrontmatter(path.join(LIB, target, "SKILL.md"), "name", target);
      fs.writeFileSync(path.join(LIB, target, "SOURCE.md"),
        `Imported from https://github.com/${gh.owner}/${gh.repo}${gh.sub ? `/tree/${gh.branch || "HEAD"}/${path.relative(path.join(tmp, "repo"), f.dir)}` : ""} at commit ${commit} on ${new Date().toISOString().slice(0, 10)}.\n`);
      if (f.scripts.length) {
        out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft(`${target} contains scripts an agent may run: ${f.scripts.slice(0, 4).join(", ")}${f.scripts.length > 4 ? "…" : ""}`)}\n`);
        out.write(`${RAIL}    ${ink.dim("Read them before using it (Manage my library → Show in Finder).")}\n`);
      }
      added.push(target);
    }
    await welcome(added, proj, `imported from ${gh.owner}/${gh.repo}@${commit}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

async function createBlank(proj) {
  out.write(`${RAIL}  ${ink.dim("A skill is a folder with a SKILL.md. Name it after the job it does, like")} ${ink.accent2("code-review")}${ink.dim(".")}\n${RAIL}\n`);
  const name = await ask("Skill name", {
    hint: "e.g. code-review",
    check: (a) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a) ? "Lowercase letters, digits and hyphens only, like code-review."
      : fs.existsSync(path.join(LIB, a)) ? `${a} already exists in the library.` : null,
  });
  if (name === null) return;
  out.write(`${RAIL}\n`);
  const desc = await ask("When should an agent use it?", {
    hint: "one sentence: all an agent sees until it needs the skill",
    check: (a) => a.length < 10 ? "Write a full sentence, e.g. \"Use this whenever you review a pull request.\"" : null,
  });
  if (desc === null) return;
  const dir = path.join(LIB, name), file = path.join(dir, "SKILL.md");
  fs.mkdirSync(dir, { recursive: true });
  const title = name.replace(/-/g, " ");
  fs.writeFileSync(file,
`---
name: ${name}
description: ${yamlValue(desc)}
---

# ${title[0].toUpperCase() + title.slice(1)}

<!-- Write the instructions here: the steps, the rules, and what "done" looks like.
     Keep this file short. Put long material in references/ next to it and say
     when to read it, e.g. "Read references/checklist.md before approving." -->
`);
  saveHistory(`${name}: created`);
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

// ---------- library management ----------
const NAME_OK = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const yamlValue = (s) => (/^[\s\-?:,\[\]{}#&*!|>'"%@`]|: | #/.test(s) ? JSON.stringify(s) : s);
const PROJ_DIR = path.join(LIB, "projects");

// Every project list: { file, proj, path, names }.
function projectLists() {
  if (!fs.existsSync(PROJ_DIR)) return [];
  return fs.readdirSync(PROJ_DIR).filter((f) => f.endsWith(".txt")).map((f) => {
    const text = fs.readFileSync(path.join(PROJ_DIR, f), "utf8");
    const p = (text.match(/^# path: (.*)$/m) || [])[1] || null;
    const names = text.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
    return { file: path.join(PROJ_DIR, f), proj: f.replace(/\.txt$/, ""), path: p, names, text };
  });
}
const usedBy = (name) => projectLists().filter((l) => l.names.includes(name));

// Rewrite a project's list with the names changed by fn, then re-link that project.
function updateProject(list, fn) {
  const kept = list.text.split("\n").filter((l) => l.trim().startsWith("#"));
  const names = fn(list.names);
  fs.writeFileSync(list.file, [...kept, ...names].join("\n") + "\n");
  if (list.path && fs.existsSync(list.path)) {
    spawnSync(CLI, ["sync"], { cwd: list.path, encoding: "utf8" });
    return true;
  }
  return false;
}

// Keep a history of the library, so a deleted or changed skill can be brought back.
function saveHistory(message) {
  if (!fs.existsSync(path.join(LIB, ".git"))) return;
  spawnSync("git", ["-C", LIB, "add", "-A"]);
  spawnSync("git", ["-C", LIB, "-c", "commit.gpgsign=false", "commit", "-q", "-m", message]);
}

function openFile(file) {
  const editor = process.env.VISUAL || process.env.EDITOR;
  if (editor) spawnSync(editor, [file], { stdio: "inherit", shell: false });
  else spawnSync("open", ["-t", file]);
}

function setFrontmatter(file, key, value) {
  const text = fs.readFileSync(file, "utf8");
  const re = new RegExp(`^${key}:.*(\\n[ \\t]+.*)*$`, "m");
  fs.writeFileSync(file, re.test(text) ? text.replace(re, `${key}: ${yamlValue(value)}`) : text);
}

async function manageLibrary(proj) {
  for (;;) {
    const items = library();
    const uses = Object.fromEntries(items.map((t) => [t.name, usedBy(t.name).length]));
    const v = await choose(`Your library ${ink.dim(`· ${items.length} skills · pick one to manage`)}`, [
      { icon: "✚", label: "Create a new skill", value: "\0create", hint: "with an AI agent, from GitHub, or blank" },
      ...items.map((t) => ({
        icon: uses[t.name] ? "■" : "□",
        label: t.name,
        value: t.name,
        hint: `${uses[t.name] ? `in ${uses[t.name]} project${uses[t.name] > 1 ? "s" : ""} · ` : ""}${fit(t.desc, 46)}`,
      })),
      { icon: "←", label: "Back", value: "back" },
    ]);
    if (v === null || v === "back") return;
    if (v === "\0create") { await createSkill(proj); out.write("\n"); continue; }
    await manageSkill(v, proj);
  }
}

async function manageSkill(name, proj) {
  for (;;) {
    const dir = path.join(LIB, name), file = path.join(dir, "SKILL.md");
    if (!fs.existsSync(file)) return;
    const t = library().find((s) => s.name === name);
    const lists = usedBy(name);
    const files = fs.readdirSync(dir, { recursive: true }).filter((f) => fs.statSync(path.join(dir, f)).isFile()).length;
    const width = Math.min(COLS() - 2, 76);
    out.write("\n" + box([
      ...wrap(t.desc, width - 6, 4).map((l) => ink.soft(l)),
      "",
      `${ink.dim("used in ")}${lists.length ? lists.map((l) => ink.accent2(l.proj)).join(ink.dim(", ")) : ink.dim("no project")}`,
      `${ink.dim("files   ")}${ink.soft(String(files))}${ink.dim(`   ${dir.replace(os.homedir(), "~")}`)}`,
    ], { title: bold(ink.accent2(name)), width, color: ink.accent }).join("\n") + "\n\n");

    const v = await choose(`What do you want to do with ${name}?`, [
      { icon: "✎", label: "Edit instructions", value: "edit", hint: "opens SKILL.md" },
      { icon: "✐", label: "Change description", value: "desc", hint: "when an agent should use it" },
      { icon: "⇄", label: "Rename", value: "rename", hint: "projects using it follow" },
      { icon: "⧉", label: "Duplicate", value: "dup", hint: "start a new skill from this one" },
      proj && { icon: lists.some(isHere) ? "−" : "+", label: lists.some(isHere) ? `Stop using it in ${proj}` : `Use it in ${proj}`, value: "toggle" },
      { icon: "⌕", label: "Show in Finder", value: "finder" },
      { icon: "✕", label: "Delete", value: "delete" },
      { icon: "←", label: "Back", value: "back" },
    ].filter(Boolean));
    if (v === null || v === "back") return;

    if (v === "edit") {
      openFile(file);
      out.write(`${RAIL}  ${ink.dim("Opened. Save the file when you are done; changes reach every project at once.")}\n`);
    }

    if (v === "desc") {
      const d = await ask("New description", { initial: t.desc, hint: "edit, then enter",
        check: (a) => (a.length < 10 ? "Write a full sentence saying when to use the skill." : null) });
      if (d === null) continue;
      setFrontmatter(file, "description", d);
      saveHistory(`${name}: new description`);
      out.write(`${ink.ok("✔")}  ${ink.soft("Description updated")}\n`);
    }

    if (v === "rename") {
      const n = await ask("New name", { initial: name, hint: "lowercase and hyphens",
        check: (a) => (!NAME_OK.test(a) ? "Lowercase letters, digits and hyphens only." : a === name ? "That is the current name." : fs.existsSync(path.join(LIB, a)) ? `${a} already exists.` : null) });
      if (n === null) continue;
      fs.renameSync(dir, path.join(LIB, n));
      setFrontmatter(path.join(LIB, n, "SKILL.md"), "name", n);
      const missed = lists.filter((l) => !updateProject(l, (ns) => ns.map((x) => (x === name ? n : x)))).map((l) => l.proj);
      saveHistory(`${name}: renamed to ${n}`);
      out.write(`${ink.ok("✔")}  ${ink.soft(`Renamed to ${n}`)}${lists.length ? ink.dim(` · re-linked in ${lists.length - missed.length} project(s)`) : ""}\n`);
      if (missed.length) out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft(`Run skills → Re-link inside: ${missed.join(", ")}`)}\n`);
      name = n;
    }

    if (v === "dup") {
      const n = await ask("Name of the copy", { initial: name + "-2",
        check: (a) => (!NAME_OK.test(a) ? "Lowercase letters, digits and hyphens only." : fs.existsSync(path.join(LIB, a)) ? `${a} already exists.` : null) });
      if (n === null) continue;
      fs.cpSync(dir, path.join(LIB, n), { recursive: true });
      setFrontmatter(path.join(LIB, n, "SKILL.md"), "name", n);
      saveHistory(`${n}: copied from ${name}`);
      out.write(`${ink.ok("✔")}  ${ink.soft(`Created ${n}`)}\n`);
      if (await confirm(`Manage ${n} now?`)) name = n;
    }

    if (v === "toggle") {
      run([lists.some(isHere) ? "remove" : "add", name]);
      out.write(`${ink.ok("✔")}  ${ink.soft("Done")} ${ink.dim("· start a new agent session to see the change")}\n`);
    }

    if (v === "finder") spawnSync("open", [dir]);

    if (v === "delete") {
      if (lists.length) out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft(`It is used in ${lists.map((l) => l.proj).join(", ")}; it will be removed there too.`)}\n`);
      if (!(await confirm(`Delete ${name}?`, false))) continue;
      const missed = lists.filter((l) => !updateProject(l, (ns) => ns.filter((x) => x !== name))).map((l) => l.proj);
      fs.rmSync(dir, { recursive: true, force: true });
      saveHistory(`${name}: deleted`);
      out.write(`${ink.ok("✔")}  ${ink.soft(`Deleted ${name}`)}\n`);
      out.write(`${RAIL}  ${ink.dim(`Changed your mind? It is kept in the library's history: git -C ~/agent-skills log`)}\n`);
      if (missed.length) out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft(`Run skills → Re-link inside: ${missed.join(", ")}`)}\n`);
      return;
    }
  }
}

function bye() { out.write(`\n${ink.dim("  bye")} ${ink.accent("✦")}\n\n`); }

// ---------- main ----------
async function main() {
  const proj = project();
  header(proj);
  for (;;) {
    const options = [
      proj && { icon: "◉", label: "Choose skills for this project", value: "choose" },
      { icon: "☰", label: "Manage my library", value: "manage", hint: "create, edit, rename, duplicate, delete" },
      proj && { icon: "↻", label: "Re-link this project", value: "sync", hint: "after a clone, new worktree or new machine" },
      { icon: "✕", label: "Exit", value: "exit" },
    ].filter(Boolean);
    const v = await choose("What do you want to do?", options);
    if (v === null || v === "exit") break;
    if (v === "choose") await chooseForProject(proj);
    if (v === "manage") await manageLibrary(proj);
    if (v === "sync") {
      const r = run(["sync"]);
      if (r.ok) out.write(`${ink.ok("✔")}  ${ink.soft("Re-linked")} ${ink.dim(r.summary ? r.summary.replace(/ for Claude.*/, "") : "")}\n`);
    }
    out.write("\n");
  }
  saveHistory("library: edits"); // picks up anything saved in the editor
  bye();
}

main().catch((e) => { out.write("\x1b[?25h"); console.error(e); process.exit(1); });
