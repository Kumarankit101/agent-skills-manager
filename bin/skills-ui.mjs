#!/usr/bin/env node
// Interactive menu for the `skills` command. No dependencies.
// The bash script `skills` does the real work (links, git exclude, checks);
// this file only asks questions, then calls it and shows the result.

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";
import readline from "node:readline";
import { PassThrough } from "node:stream";
import { StringDecoder } from "node:string_decoder";
import { fileURLToPath } from "node:url";

// The library is the folder above this file (<library>/bin/skills-ui.mjs).
const LIB = process.env.SKILLS_HOME || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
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
// This folder as the `skills` command sees it: { name, root, main, git, blocked, top, sub, cwd }.
let PINFO = null;
function project() {
  const r = spawnSync(CLI, ["info"], { encoding: "utf8" });
  if (r.status !== 0) return null;
  PINFO = Object.fromEntries(r.stdout.split("\n").filter(Boolean).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
  PINFO.git = PINFO.git === "1";
  PINFO.sub = PINFO.sub === "1"; // a folder inside a git repo that is its own project
  // In a subfolder of a repo that counts as the whole repo (it could be its own project).
  let here = PINFO.cwd; try { here = fs.realpathSync(PINFO.cwd); } catch {}
  PINFO.inside = PINFO.git && !PINFO.sub && PINFO.top && here !== PINFO.top ? here : null;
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
// Every skill at any depth: { name, desc, dir, group }. group is its folder in the library
// ("" at the top). Folders only organise the library; a skill is known by its own name.
// Also records every folder that is not a skill in FOLDERS.
const SKIP_TOP = new Set(["bin", "projects"]);
let FOLDERS = [];
function library() {
  const skills = [], folders = [];
  const walk = (dir, rel) => {
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (!e.isDirectory() || e.name.startsWith(".") || e.name === "node_modules" || (!rel && SKIP_TOP.has(e.name))) continue;
      const p = path.join(dir, e.name), r = rel ? `${rel}/${e.name}` : e.name;
      if (fs.existsSync(path.join(p, "SKILL.md"))) {
        skills.push({ name: e.name, dir: p, group: rel, desc: readDesc(fs.readFileSync(path.join(p, "SKILL.md"), "utf8")) });
      } else { folders.push(r); walk(p, r); }
    }
  };
  if (fs.existsSync(LIB)) walk(LIB, "");
  FOLDERS = folders.sort();
  return skills.sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name));
}
const skillDir = (name) => (library().find((s) => s.name === name) || {}).dir || null;
const taken = (name) => library().some((s) => s.name === name);
const folders = () => (library(), FOLDERS);
const where = (dir) => path.relative(LIB, path.dirname(dir)) || "top level";
// Insert a heading before each folder, for grouped lists.
function grouped(items, key = (t) => t.group) {
  const outList = [];
  let last = null;
  const anyGroup = items.some((t) => key(t));
  for (const t of items) {
    const g = key(t);
    if (anyGroup && g !== last) outList.push({ header: true, label: g ? `${g}/` : "top level" });
    last = g;
    outList.push(t);
  }
  return outList;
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
    else if (/^(skipped|missing|duplicate)\s/.test(t)) out.write("  " + ink.warn("▲ ") + ink.soft(t.replace(/^\w+\s+/, "")) + "\n");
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

// Input. Mouse reports and the terminal's answers about the cursor position are taken out of
// stdin here; everything else goes on to readline as key presses.
const input = new PassThrough();
const decoder = new StringDecoder("utf8");
let pendingIn = "", onMouse = null, cursorRow = 0;
const MOUSE_ON = "\x1b[?1000h\x1b[?1006h", MOUSE_OFF = "\x1b[?1000l\x1b[?1006l";
let mouseOn = false;
const mouse = (on) => { if (on !== mouseOn) { out.write(on ? MOUSE_ON : MOUSE_OFF); mouseOn = on; } };
process.on("exit", () => { if (mouseOn) out.write(MOUSE_OFF); });
process.stdin.on("data", (chunk) => {
  let str = pendingIn + decoder.write(chunk);
  pendingIn = "";
  const cut = str.match(/\x1b\[(<[\d;]*|\d+;\d*)$/); // a report split across two reads
  if (cut) { pendingIn = cut[0]; str = str.slice(0, -cut[0].length); }
  str = str.replace(/\x1b\[<(\d+);(\d+);(\d+)([Mm])|\x1b\[(\d+);(\d+)R/g, (all, b, x, y, kind, row) => {
    if (row) cursorRow = Number(row);
    else if (onMouse) onMouse({ button: Number(b), x: Number(x), y: Number(y), press: kind === "M" });
    return "";
  });
  if (str) input.write(str);
});
process.stdin.pause(); // listening above switched stdin on; keys() turns it on when needed
readline.emitKeypressEvents(input);
// The screen row of line `i` of what draw() last drew (1 = top of the screen), or 0 if unknown.
const rowOf = (i) => (cursorRow ? cursorRow - drawn + i : 0);
const askRow = () => out.write("\x1b[6n"); // the terminal answers with the cursor's row

// Wait for keys. With opts.mouse, mouse events come to the handler as ("wheel", dir) and
// ("click", lineIndex): the index of the line under the pointer in the last draw().
function keys(handler, opts = {}) {
  return new Promise((resolve) => {
    process.stdin.setRawMode(true);
    process.stdin.resume();
    out.write("\x1b[?25l");
    const finish = (done) => {
      if (done !== undefined) { cleanup(); resolve(done); }
      else if (opts.mouse) askRow();
    };
    const onKey = (str, key = {}) => {
      if (key.ctrl && key.name === "c") { cleanup(); bye(); process.exit(130); }
      finish(handler(key.name || str, str, key));
    };
    const cleanup = () => {
      input.off("keypress", onKey);
      onMouse = null;
      mouse(false);
      process.stdin.setRawMode(false);
      process.stdin.pause();
      out.write("\x1b[?25h");
    };
    if (opts.mouse) {
      mouse(true);
      askRow();
      onMouse = (m) => {
        if (m.button & 32) return; // movement while a button is held
        if (m.button & 64) return finish(handler("wheel", (m.button & 1) ? 1 : -1, {}));
        if (m.press && (m.button & 3) === 0 && cursorRow) return finish(handler("click", m.y - rowOf(0), {}));
      };
    }
    input.on("keypress", onKey);
  });
}

// ---------- prompts ----------
const Q = (q) => `${ink.accent("◆")}  ${bold(q)}`;
const DONE = (q, a) => `${ink.ok("◇")}  ${ink.soft(q)}  ${ink.dim("›")} ${ink.accent2(a)}`;
const RAIL = ink.faint("│");

// Move the cursor to the next selectable row (headings are skipped).
function step(list, i, dir) {
  for (let n = 0; n < list.length; n++) {
    i = (i + dir + list.length) % list.length;
    if (!list[i].header) return i;
  }
  return i;
}
const HEADING = (label) => `${RAIL}   ${ink.accent("▾")} ${ink.dim(label)}`;

async function choose(question, options) {
  let i = step(options, -1, 1), top = 0;
  const room = Math.max(6, (out.rows || 24) - 8);
  const labelW = Math.max(...options.filter((o) => !o.header).map((o) => vlen(o.label))) + 2;
  const render = () => {
    if (i < top) top = Math.max(0, i - 1);
    if (i >= top + room) top = i - room + 1;
    const more = options.length > room ? ink.dim(`   ${top + 1}–${Math.min(top + room, options.length)} of ${options.length}`) : "";
    draw([
      Q(question),
      RAIL,
      ...options.slice(top, top + room).map((o, k) => {
        if (o.header) return HEADING(o.label);
        const at = top + k === i;
        const icon = at ? ink.accent(o.icon) : ink.dim(o.icon);
        const label = at ? bold(ink.accent2(pad(o.label, labelW))) : ink.soft(pad(o.label, labelW));
        return `${RAIL} ${at ? ink.accent("❯") : " "} ${icon}  ${label}${at && o.hint ? ink.dim(o.hint) : ""}`;
      }),
      RAIL + more,
      keyhints([["↑↓/wheel", "move"], ["enter/click", "select"], ["esc", "back"]]),
    ]);
  };
  render();
  const v = await keys((k, str) => {
    if (k === "up" || k === "k" || (k === "wheel" && str < 0)) i = step(options, i, -1);
    else if (k === "down" || k === "j" || (k === "wheel" && str > 0)) i = step(options, i, 1);
    else if (k === "click") {
      const at = top + str - 2; // the list starts on the third line
      if (str >= 2 && at < Math.min(top + room, options.length) && !options[at].header) return options[at].value;
    }
    else if (k === "return" || k === "enter") return options[i].value;
    else if (k === "escape" || k === "q") return null;
    render();
  }, { mouse: true });
  settle([DONE(question, v === null ? "back" : options.find((o) => !o.header && o.value === v).label)]);
  return v;
}

// Read a skill's whole SKILL.md, scrolling. Any of esc, q, v or enter goes back.
async function view(t) {
  let text;
  try { text = fs.readFileSync(path.join(t.dir, "SKILL.md"), "utf8"); } catch { text = "(cannot read SKILL.md)"; }
  const width = Math.min(COLS() - 8, 96);
  const lines = text.split("\n").flatMap((l) => (l.trim() ? wrap(l.replace(/\t/g, "  "), width, Infinity).map((w, k) => (k ? "  " : "") + w) : [""]));
  const room = Math.max(5, (out.rows || 24) - 7);
  let top = 0;
  const last = Math.max(0, lines.length - room);
  const render = () => draw([
    `${ink.accent("◆")}  ${bold(t.name)}  ${ink.dim(path.relative(LIB, t.dir).startsWith("..") ? "SKILL.md" : `~/agent-skills/${path.relative(LIB, t.dir)}/SKILL.md`)}`,
    RAIL,
    ...lines.slice(top, top + room).map((l) => `${RAIL}  ${/^#/.test(l) ? bold(ink.accent2(l)) : l === "---" ? ink.faint(l) : ink.soft(l)}`),
    RAIL + ink.dim(`   lines ${top + 1}–${Math.min(top + room, lines.length)} of ${lines.length}`),
    keyhints([["↑↓", "scroll"], ["space", "page"], ["g/G", "top/end"], ["esc", "back"]]),
  ]);
  render();
  await keys((k, str) => {
    if (k === "wheel") top = Math.max(0, Math.min(last, top + str * 2));
    else if (k === "up" || k === "k") top = Math.max(0, top - 1);
    else if (k === "down" || k === "j") top = Math.min(last, top + 1);
    else if (k === "space" || k === "pagedown" || str === " ") top = Math.min(last, top + room - 1);
    else if (k === "pageup" || k === "b") top = Math.max(0, top - room + 1);
    else if (str === "g") top = 0;
    else if (str === "G") top = last;
    else if (["escape", "q", "v", "return", "enter", "left"].includes(k)) return true;
    render();
  }, { mouse: true });
}

// opts.status(name, selected) labels a skill another one uses: "picked", "have" or "missing".
async function pick(question, items, preset, opts = {}) {
  const on = new Set(preset);
  const real = items.filter((t) => !t.header);
  let i = step(items, -1, 1), top = 0, shown = 0;
  const nameW = Math.min(30, Math.max(...real.map((t) => t.name.length)) + 2);
  const render = () => {
    const width = Math.min(COLS() - 10, 80);
    // The whole description of the current skill. Its height is fixed (the longest one) so the list doesn't jump.
    const tall = Math.min(14, Math.max(2, ...real.map((t) => wrap(t.desc, width, Infinity).length)));
    const usesLine = opts.status && real.some((t) => t.uses && t.uses.length) ? 1 : 0;
    const room = Math.max(4, (out.rows || 24) - 10 - tall - usesLine);
    shown = Math.min(room, items.length - top);
    if (i < top) top = Math.max(0, i - 1);
    if (i >= top + room) top = i - room + 1;
    const rows = items.slice(top, top + room).map((t, k) => {
      if (t.header) return HEADING(t.label);
      const at = top + k === i, sel = on.has(t.name);
      const box = sel ? ink.ok("■") : ink.dim("□");
      const name = at ? bold(ink.accent2(pad(t.name, nameW))) : sel ? ink.soft(pad(t.name, nameW)) : ink.dim(pad(t.name, nameW));
      return `${RAIL} ${at ? ink.accent("❯") : " "} ${box}  ${name}`; // the description is shown below, for the skill under the cursor only
    });
    const cur = items[i];
    const detail = wrap(cur.desc, width, tall);
    const usesOf = (t) => {
      if (!t.uses || !t.uses.length) return `${RAIL}  ${ink.accent("▍")} ${ink.dim("uses no other skill")}`;
      const parts = t.uses.map((u) => {
        const st = opts.status(u, on);
        return st === "picked" ? `${ink.ok("✓")} ${ink.soft(u)}` : st === "have" ? `${ink.ok("✓")} ${ink.dim(u + " (have)")}` : `${ink.warn("✗")} ${ink.warn(u)}`;
      });
      return `${RAIL}  ${ink.accent("▍")} ${ink.dim("uses")} ${parts.join(ink.faint("  "))}`;
    };
    const more = items.length > room ? ink.dim(`   ${top + 1}–${Math.min(top + room, items.length)} of ${items.length}`) : "";
    draw([
      Q(question),
      RAIL,
      ...rows,
      RAIL + more,
      `${RAIL}  ${ink.accent("▍")} ${bold(cur.name)}`,
      ...detail.map((d) => `${RAIL}  ${ink.accent("▍")} ${ink.soft(d)}`),
      ...Array(tall - detail.length).fill(RAIL),
      ...(usesLine ? [usesOf(cur)] : []),
      RAIL,
      `${RAIL}  ${ink.ok(String(on.size))} ${ink.dim(`of ${real.length} selected`)}`,
      keyhints([["↑↓/wheel", "move"], ["space/click", "select"], ["v", "read SKILL.md"], ["a", "all"], ["n", "none"], ["enter", "confirm"], ["esc", "back"]]),
    ]);
  };
  let v;
  for (;;) {
    render();
    v = await keys((k, str) => {
      if (k === "up" || k === "k" || (k === "wheel" && str < 0)) i = step(items, i, -1);
      else if (k === "down" || k === "j" || (k === "wheel" && str > 0)) i = step(items, i, 1);
      else if (k === "click") {
        // A click on a skill moves to it and ticks or unticks it. The list starts on the third line.
        const at = top + str - 2;
        if (str >= 2 && str - 2 < shown && items[at] && !items[at].header) {
          i = at;
          const n = items[at].name; on.has(n) ? on.delete(n) : on.add(n);
        }
      }
      else if (k === "space" || str === " ") { const n = items[i].name; on.has(n) ? on.delete(n) : on.add(n); }
      else if (k === "v" || k === "right") { if (items[i].dir) return { view: items[i] }; }
      else if (k === "a") real.forEach((t) => on.add(t.name));
      else if (k === "n") on.clear();
      else if (k === "return" || k === "enter") return real.map((t) => t.name).filter((n) => on.has(n));
      else if (k === "escape" || k === "q") return null;
      render();
    }, { mouse: true });
    if (v && v.view) { await view(v.view); continue; }
    break;
  }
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
    proj ? `${ink.dim("project")} ${bold(ink.accent2(proj))}${!PINFO.git ? ink.dim(" (folder, not git)") : PINFO.sub ? ink.dim(` (folder in git repo ${path.basename(PINFO.top)})`) : ""}`
      : PINFO && PINFO.blocked ? ink.dim(`${PINFO.main.replace(os.homedir(), "~")} is ${PINFO.blocked.split(":")[0]}, not a project`)
      : ink.dim("not a project"),
    `${ink.dim("library")} ${ink.soft(String(items.length))} ${ink.dim(items.length === 1 ? "skill" : "skills")}`,
    proj ? `${ink.dim("in use")} ${ink.ok(String(used))}` : "",
  ].filter(Boolean).join(ink.faint("  ·  "));
  const seen = new Map();
  items.forEach((t) => seen.set(t.name, [...(seen.get(t.name) || []), t]));
  const dups = [...seen.values()].filter((l) => l.length > 1);
  out.write("\n" + box([
    `${bold(gradient("agent-skills"))}  ${ink.dim("your skills, any project, never committed")}`,
    stats,
    ...(proj && PINFO.inside ? [`${ink.warn("▲")} ${ink.soft(`You are in ${path.basename(PINFO.inside)}, a folder inside this git repo:`)}`, `  ${ink.soft("skills are linked at the repo's top folder.")}`] : []),
    ...(() => { const st = staleFlows(new Set(items.map((t) => t.name)));
      return st.length ? [`${ink.warn("▲")} ${ink.soft(`ask-skills flows name missing skills: ${st.join(", ")}`)}`, `  ${ink.dim("edit ask-skills/FLOWS.md (Manage → ask-skills → Show in Finder)")}`] : []; })(),
    ...dups.map((l) => `${ink.warn("▲")} ${ink.soft(`${l.length} skills are named ${l[0].name}:`)} ${ink.dim(l.map((t) => where(t.dir)).join(", "))}`),
  ], { color: ink.accent }).join("\n") + "\n\n");
}

async function chooseForProject(proj) {
  const items = library();
  if (!items.length) { out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft("Your library is empty. Create a skill first.")}\n`); return; }
  const before = selected();
  const names = new Set(items.map((t) => t.name));
  for (const t of items) { try { t.uses = refsOf(fs.readFileSync(path.join(t.dir, "SKILL.md"), "utf8"), names, t.name); } catch { t.uses = []; } }
  let after = await pick(`Which skills should ${proj} use?`, grouped(items), before, { status: (u, on) => (on.has(u) ? "picked" : "missing") });
  if (after === null) return;
  // Skills the chosen ones use that are not on here: offer to turn them on too.
  const direct = missingDeps(after, items, new Set(), false);
  if (direct.length) {
    const all = missingDeps(after, items, new Set());
    const deeper = all.filter((u) => !direct.includes(u));
    const w = Math.min(COLS() - 8, 84);
    const lines = after.map((n) => items.find((t) => t.name === n))
      .filter((t) => t.uses.some((u) => direct.includes(u)))
      .flatMap((t) => listLines(`${t.name} uses `, t.uses.filter((u) => direct.includes(u)), w, ink.warn));
    if (deeper.length) lines.push("", ...listLines("and those use ", deeper, w, ink.warn));
    out.write("\n" + box(lines, { title: bold(`Uses skills not on in ${proj}`), width: w + 4 }).map((l) => "   " + l).join("\n") + "\n");
    const c = await choose("Turn on the skills they use too?", [
      { icon: "+", label: `Yes, ${direct.length > 1 ? `these ${direct.length}` : direct[0]}`, value: "direct" },
      deeper.length && { icon: "+", label: `Yes, and what those use (${all.length})`, value: "all" },
      { icon: "−", label: "No, only what I picked", value: "skip" },
      { icon: "←", label: "Cancel", value: "back" },
    ].filter(Boolean));
    if (c === null || c === "back") return;
    if (c === "direct") after = [...after, ...direct];
    if (c === "all") after = [...after, ...all];
  }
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
async function welcome(names, proj, how, updated = []) {
  if (!names.length) { out.write(`${RAIL}  ${ink.dim("No new skill was added to the library.")}\n`); return; }
  for (const n of names) {
    const t = library().find((s) => s.name === n);
    const problems = [];
    if (!t || t.desc === "(no description)") problems.push("no description");
    const head = fs.readFileSync(path.join(skillDir(n), "SKILL.md"), "utf8").match(/^name:\s*(.*)$/m);
    if (!head || head[1].trim().replace(/^["']|["']$/g, "") !== n) problems.push("name: in SKILL.md differs from the folder");
    out.write(`${ink.ok("✔")}  ${bold(updated.includes(n) ? "Updated" : "New skill")} ${ink.accent2(n)} ${ink.dim(`in ${where(skillDir(n))}`)}\n`);
    if (t) wrap(t.desc, Math.min(COLS() - 8, 76), 3).forEach((l) => out.write(`${RAIL}  ${ink.soft(l)}\n`));
    problems.forEach((p) => out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft(p)} ${ink.dim("· fix it in Manage my library")}\n`));
  }
  saveHistory(`${names.join(", ")}: ${how}`);
  const inUse = proj ? selected() : [];
  const fresh = names.filter((n) => !inUse.includes(n));
  if (updated.length && proj) run(["sync"]); // an updated skill used here is re-linked as it is now
  if (proj && fresh.length && (await confirm(`Use ${fresh.length > 1 ? "them" : fresh[0]} in ${proj} now?`))) {
    run(["add", ...fresh]);
    out.write(`${ink.ok("✔")}  ${ink.soft(`Active in ${proj}`)} ${ink.dim("· start a new agent session to load it")}\n`);
  }
  const unseen = names.filter((n) => !updated.includes(n) && n !== EXPLAINER);
  if (unseen.length && installed("claude") && (await confirm(`Have Claude Code explain ${unseen.length > 1 ? `these ${unseen.length}` : unseen[0]}?`, false))) await askAgent(unseen);
}

// Open Claude Code in the library, answering with the ask-skills skill: explain the given
// skills, or (none given) ask what the user wants to know.
async function askAgent(names = []) {
  // Always Claude Code.
  const agent = AGENTS.find((a) => a.cmd === "claude");
  if (!installed(agent.cmd)) {
    out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft("Claude Code (claude) is not installed, so there is no agent to explain skills.")}\n`);
    return;
  }
  try { writeCatalog(); } catch {}
  const guide = skillDir(EXPLAINER);
  const dirs = names.map((n) => `${n} (${path.relative(LIB, skillDir(n))}/)`);
  const prompt = [
    guide ? `Read ${path.relative(LIB, guide)}/SKILL.md in this skill library (${LIB}) and follow it. Its CATALOG.md maps every skill here.`
      : `This is my skill library (${LIB}). Each skill is a folder with a SKILL.md.`,
    "Do not change any file unless I ask.",
    "",
    names.length === 1 ? `Explain the skill ${dirs[0]}: how it works, step by step, as described there. Then answer my questions about it.`
      : names.length ? `I just added these skills: ${dirs.join(", ")}. Give me a short tour: one paragraph each on what it is for and how it starts, then how they connect. Then answer my questions.`
      : "Ask me what I want to know about my skills.",
  ].join("\n");
  out.write(`\n${ink.accent("✦")}  ${bold(`Opening ${agent.label}`)} ${ink.dim("in ~/agent-skills, to explain")}\n`);
  out.write(`${RAIL}  ${ink.dim("Ask anything. Exit the agent")} ${ink.dim(agent.cmd === "claude" ? "(/exit, or Ctrl+C twice)" : "(/quit, or Ctrl+C)")} ${ink.dim("to come back here.")}\n\n`);
  spawnSync(agent.cmd, [prompt], { cwd: LIB, stdio: "inherit" });
  out.write(`\n${ink.accent("✦")}  ${bold(`Back from ${agent.label}`)}\n`);
}

// Open Claude Code in this project to choose skills with it. It follows the ask-skills
// skill, and may run only the skills command (which links, never copies) without asking.
async function addWithAgent(proj) {
  if (!installed("claude")) {
    out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft("Claude Code (claude) is not installed.")}\n`);
    return;
  }
  try { writeCatalog(); } catch {}
  out.write(`${RAIL}\n`);
  const want = await ask("What do you need skills for?", { hint: "e.g. \"add tdd and code-review\" · enter to let it look at the project and suggest" });
  if (want === null) return;
  const guide = skillDir(EXPLAINER);
  const before = selected();
  const prompt = [
    `Help me choose skills from my skill library (${LIB}) for this project (${PINFO.root}).`,
    guide ? `Read ${path.join(guide, "SKILL.md")} and follow its section "Add <skill> to this project". ${path.join(guide, "CATALOG.md")} maps every skill.`
      : `Each skill is a folder with a SKILL.md in the library.`,
    `Add skills only with ${CLI} add <names> (and ${CLI} remove <names>), run from ${PINFO.root}: it links them and keeps them out of git. Never copy a skill or make links yourself.`,
    `Ask me before adding anything. Do not change any other file.`,
    "",
    want ? `What I want: ${want}` : "Look at this project, then suggest the skills that would help, with a reason for each.",
  ].join("\n");
  out.write(`\n${ink.accent("✦")}  ${bold("Opening Claude Code")} ${ink.dim(`in ${proj}, to choose skills`)}\n`);
  out.write(`${RAIL}  ${ink.dim("It suggests, you agree, it runs skills add. Exit it (/exit, or Ctrl+C twice) to come back here.")}\n\n`);
  spawnSync("claude", [
    "--add-dir", LIB,
    "--allowedTools", `Bash(${CLI} add:*)`, `Bash(${CLI} remove:*)`, `Bash(${CLI} selected:*)`, `Bash(${CLI} list:*)`, `Read(${LIB}/**)`,
    "--", prompt,
  ], { cwd: PINFO.root, stdio: "inherit" });
  const after = selected();
  const added = after.filter((n) => !before.includes(n)), removed = before.filter((n) => !after.includes(n));
  out.write(`\n${ink.accent("✦")}  ${bold("Back from Claude Code")}\n`);
  if (!added.length && !removed.length) { out.write(`${RAIL}  ${ink.dim("No skills changed in this project.")}\n`); return; }
  out.write(box([
    ...added.map((n) => `${ink.ok("+")} ${ink.soft(n)}`),
    ...removed.map((n) => `${ink.bad("−")} ${ink.dim(n)}`),
  ], { title: bold(`Changed in ${proj}`), width: Math.min(COLS() - 2, 52) }).map((l) => "   " + l).join("\n") + "\n");
  out.write(`${RAIL}  ${ink.dim("Linked, not copied, and kept out of git. Start a new agent session to load them.")}\n`);
  saveHistory(`${proj}: skills chosen with Claude Code`);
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
  const existing = folders();
  const prompt = [
    `Create a new skill in this library (${LIB}).`,
    `First read skill-writer/SKILL.md and follow it.`,
    `Put the skill in the folder of this library where it fits best. Existing folders: ${existing.length ? existing.join(", ") : "none yet"}.`,
    `Use the top level if none fits; make a new folder only if it is a clear category for this and future skills. Tell me which folder you chose and why.`,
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
  const paths = spawnSync("git", ["-C", LIB, "status", "--porcelain"], { encoding: "utf8" }).stdout
    .split("\n").filter(Boolean).map((l) => path.join(LIB, l.slice(3).replace(/^"|"$/g, "")));
  const changed = library().filter((t) => !created.includes(t.name) && paths.some((p) => p.startsWith(t.dir + path.sep))).map((t) => t.name);
  if (changed.length) out.write(`${RAIL}  ${ink.dim(`Also changed: ${changed.join(", ")}`)}\n`);
  await welcome(created, proj, `written with ${agent.label}`);
}

function parseGitHub(link) {
  const m = link.trim().match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:\/(?:tree|blob)\/([^/]+)(?:\/(.*?))?)?\/?$/);
  if (!m) return null;
  return { owner: m[1], repo: m[2], branch: m[3] || null, sub: (m[4] || "").replace(/\/SKILL\.md$/, "") };
}

// A file an agent could run: code by its extension, or any file marked executable.
const CODE = /\.(sh|bash|zsh|fish|py|js|mjs|cjs|ts|mts|cts|tsx|jsx|rb|pl|php|lua|go|rs|java|kt|swift|c|cc|cpp|cs|ps1|bat|cmd|exe|bin|jar|wasm)$/i;
function isCode(dir, f) {
  if (CODE.test(f)) return true;
  try { return (fs.statSync(path.join(dir, f)).mode & 0o111) !== 0; } catch { return false; }
}
const isTest = (f) => /(^|\/)(tests?|__tests__|spec|fixtures|corpus)\//.test(f) || /\.(test|spec)\.[a-z]+$/.test(f);

function findSkills(root) {
  const found = [];
  const walk = (dir, depth) => {
    if (depth > 6) return;
    if (fs.existsSync(path.join(dir, "SKILL.md"))) { found.push(dir); return; } // a skill: do not look inside it
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory() && e.name !== ".git" && e.name !== "node_modules") walk(path.join(dir, e.name), depth + 1);
    }
  };
  walk(root, 0);
  return found.map((dir) => {
    const text = fs.readFileSync(path.join(dir, "SKILL.md"), "utf8");
    const name = ((text.match(/^name:\s*(.*)$/m) || [])[1] || path.basename(dir)).trim().replace(/^["']|["']$/g, "");
    const desc = readDesc(text);
    const files = fs.readdirSync(dir, { recursive: true }).filter((f) => !String(f).startsWith(".") && fs.statSync(path.join(dir, f)).isFile());
    const scripts = files.filter((f) => isCode(dir, f));
    return { dir, name, text, desc: `${desc}${scripts.length ? `  [${scripts.length} code file${scripts.length > 1 ? "s" : ""}]` : ""}`, scripts };
  });
}

// What a skill's code amounts to, for the warning after import or update: how many files of
// which kinds, its executables, and the web hosts its code mentions (it may download from them).
function codeSummary(dir, scripts) {
  if (!scripts.length) return null;
  const kinds = {};
  for (const f of scripts) { const e = path.extname(f).toLowerCase() || "launcher"; kinds[e] = (kinds[e] || 0) + 1; }
  const tests = scripts.filter(isTest).length;
  const exec = scripts.filter((f) => { try { return fs.statSync(path.join(dir, f)).mode & 0o111; } catch { return false; } })
    .filter((f) => !isTest(f));
  const hosts = new Set();
  for (const f of scripts) {
    if (isTest(f)) continue;
    let text = "";
    try { text = fs.readFileSync(path.join(dir, f), "utf8"); } catch { continue; }
    for (const m of text.matchAll(/https?:\/\/([a-z0-9.-]+\.[a-z]{2,})/gi)) hosts.add(m[1].toLowerCase());
  }
  return {
    kinds: Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([e, n]) => `${n} ${e}`).join(", "),
    exec: exec.slice(0, 4), hosts: [...hosts].slice(0, 6), count: scripts.length, tests,
  };
}
function warnCode(name, dir, scripts) {
  const c = codeSummary(dir, scripts);
  if (!c) return;
  out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft(`${name} contains ${c.count} code file${c.count > 1 ? "s" : ""} an agent may run (${c.kinds})${c.tests ? `, ${c.tests} of them tests` : ""}.`)}\n`);
  if (c.exec.length) out.write(`${RAIL}    ${ink.dim(`Runs: ${c.exec.join(", ")}`)}\n`);
  if (c.hosts.length) out.write(`${RAIL}    ${ink.dim(`Its code mentions: ${c.hosts.join(", ")} (it may download from them)`)}\n`);
  out.write(`${RAIL}    ${ink.dim(`Before using it: Manage my library → ${name} → Explain it, or read them (Show in Finder).`)}\n`);
}
// SOURCE.md: where the skill came from and, if the skill folder has no license of its own,
// the license of the folder above it in the repo (a plugin's, or the repo's).
function sourceText(url, commit, skillDir, repoRoot) {
  let text = `Imported from ${url} at commit ${commit} on ${new Date().toLocaleDateString("en-CA")}.\n`;
  const isLicense = (f) => /^(licen[cs]e|copying)(\.(md|txt))?$/i.test(f);
  if (fs.readdirSync(skillDir).some(isLicense)) return text;
  for (let d = path.dirname(skillDir); d.startsWith(repoRoot); d = path.dirname(d)) {
    const f = fs.readdirSync(d).find(isLicense);
    if (f) {
      const lic = fs.readFileSync(path.join(d, f), "utf8").trim();
      return text + `\nLicense, from ${path.relative(repoRoot, path.join(d, f)) || f} in that repository:\n\n${lic}\n`;
    }
    if (d === repoRoot) break;
  }
  return text;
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
    let found = fs.existsSync(root) ? findSkills(root) : [];
    if (!found.length) {
      out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft("No SKILL.md in it, so there is nothing to copy as it is.")}\n`);
      if (agents.length && (await confirm("Ask an AI agent to turn it into a skill instead?"))) {
        return createWithAgent(proj, agents, `Make a skill from ${link}. Read the repository first.`);
      }
      return;
    }
    // Where each skill lands: the source repo's own folders, under owner/repo.
    // github.com/mattpocock/skills  skills/engineering/tdd  ->  mattpocock/skills/engineering/tdd
    const repoRoot = path.join(tmp, "repo");
    const slug = (x) => x.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "x";
    const inRepo = (f) => path.relative(repoRoot, path.dirname(f.dir)).split(path.sep).filter(Boolean);
    const destGroup = (f) => {
      let rel = inRepo(f);
      if (rel[0] === "skills") rel = rel.slice(1);
      return [gh.owner, gh.repo, ...rel].map(slug).join("/");
    };
    // Which other skills each one uses. A link to one folder of a repo still looks at the
    // whole repo, since a skill often uses others next to it.
    const whole = gh.sub ? findSkills(repoRoot) : found;
    found = gh.sub ? whole.filter((w) => w.dir === root || w.dir.startsWith(root + path.sep)) : found;
    if (!found.length) found = findSkills(root);
    const have = new Set(library().map((t) => t.name));
    const known = new Set([...whole.map((w) => w.name), ...have]);
    for (const f of new Set([...whole, ...found])) { f.group = inRepo(f).join("/"); f.uses = refsOf(f.text, known, f.name); }
    found.sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name));
    let chosen = await pick(`Which skills from ${gh.owner}/${gh.repo}?`, grouped(found), found.length === 1 ? [found[0].name] : [],
      { status: (u, on) => (on.has(u) ? "picked" : have.has(u) ? "have" : "missing") });
    if (!chosen || !chosen.length) return;
    // Skills they use that you neither picked nor have: offer to bring them too.
    const direct = missingDeps(chosen, whole, have, false);
    if (direct.length) {
      const pool = [...whole, ...found];
      const all = missingDeps(chosen, whole, have);
      const deeper = all.filter((u) => !direct.includes(u));
      const w = Math.min(COLS() - 8, 84);
      const lines = chosen.map((n) => pool.find((x) => x.name === n))
        .filter((f) => f.uses.some((u) => direct.includes(u)))
        .flatMap((f) => listLines(`${f.name} uses `, f.uses.filter((u) => direct.includes(u)), w, ink.warn));
      if (deeper.length) lines.push("", ...listLines("and those use ", deeper, w, ink.warn));
      out.write("\n" + box(lines, { title: bold("Uses skills you don't have"), width: w + 4 }).map((l) => "   " + l).join("\n") + "\n");
      const c = await choose(`Also import the skills they use?`, [
        { icon: "+", label: `Yes, ${direct.length > 1 ? `these ${direct.length}` : direct[0]}`, value: "direct", hint: "the skills you picked use them" },
        deeper.length && { icon: "+", label: `Yes, and what those use (${all.length})`, value: "all", hint: "the whole chain" },
        { icon: "−", label: "No, only what I picked", value: "skip", hint: "they may point to skills you don't have" },
        { icon: "←", label: "Cancel", value: "back" },
      ].filter(Boolean));
      if (c === null || c === "back") return;
      const add = c === "direct" ? direct : c === "all" ? all : [];
      for (const u of add) if (!found.some((f) => f.name === u)) found.push(pool.find((x) => x.name === u));
      chosen = [...chosen, ...add];
    }
    const nw = Math.max(16, ...chosen.map((n) => n.length + 2));
    out.write("\n" + box(chosen.map((n) => {
      const f = found.find((x) => x.name === n);
      return `${ink.soft(pad(n, nw))}${ink.dim("→ ")}${ink.accent2(destGroup(f) + "/")}${ink.dim(slug(n))}`;
    }), { title: bold("Will be copied to ~/agent-skills/"), width: Math.min(COLS() - 2, 90) }).map((l) => "   " + l).join("\n") + "\n\n");
    if (!(await confirm(`Import ${chosen.length === 1 ? "it" : `these ${chosen.length}`}?`))) return;
    const commit = spawnSync("git", ["-C", repoRoot, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).stdout.trim();
    const added = [], updated = [];
    for (const n of chosen) {
      const f = found.find((x) => x.name === n);
      let target = NAME_OK.test(n) ? n : slug(n);
      const group = destGroup(f);
      let dest = path.join(LIB, group, target);
      const mine = library().find((t) => t.name === target);
      if (mine) {
        const same = mine.dir === dest;
        const how = await choose(`${target} is already in your library${same ? " (from this repo)" : ` (in ${where(mine.dir)})`}`, [
          same && { icon: "↻", label: "Update it", value: "update", hint: "replace it with this version" },
          { icon: "⧉", label: "Keep both", value: "rename", hint: "import this one under another name" },
          { icon: "→", label: "Skip it", value: "skip" },
        ].filter(Boolean));
        if (how === null || how === "skip") continue;
        if (how === "update") { fs.rmSync(dest, { recursive: true, force: true }); updated.push(target); }
        if (how === "rename") {
          target = await ask(`New name for ${n}`, { initial: `${target}-2`,
            check: (a) => (!NAME_OK.test(a) ? "Lowercase letters, digits and hyphens only." : taken(a) ? `${a} already exists.` : null) });
          if (target === null) continue;
          dest = path.join(LIB, group, target);
        }
      }
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.cpSync(f.dir, dest, { recursive: true, filter: (x) => !x.split(path.sep).includes(".git") });
      if (target !== n) setFrontmatter(path.join(dest, "SKILL.md"), "name", target);
      fs.writeFileSync(path.join(dest, "SOURCE.md"),
        sourceText(`https://github.com/${gh.owner}/${gh.repo}/tree/${gh.branch || "HEAD"}/${path.relative(repoRoot, f.dir)}`, commit, f.dir, repoRoot));
      warnCode(target, dest, f.scripts);
      added.push(target);
    }
    await welcome(added, proj, `${updated.length === added.length ? "updated" : "imported"} from ${gh.owner}/${gh.repo}@${commit}`, updated);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

// ---------- updates from GitHub ----------
// A skill's files as { relative path: text }, without SOURCE.md. The name: line of SKILL.md
// is blanked, so a skill renamed in the library still compares equal.
function readTree(dir) {
  const files = {};
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === ".git" || e.name === ".DS_Store") continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p); else files[path.relative(dir, p)] = fs.readFileSync(p, "latin1");
  } };
  try { walk(dir); } catch {}
  delete files["SOURCE.md"];
  if (files["SKILL.md"]) files["SKILL.md"] = files["SKILL.md"].replace(/^name:.*$/m, "name:");
  return files;
}
const sameTree = (a, b) => { const k = Object.keys(a); return k.length === Object.keys(b).length && k.every((x) => a[x] === b[x]); };
// The skill as it was when last imported or updated, from the library's own history
// (following renames and moves). null if the history doesn't have it.
function importedTree(dir) {
  const rel = path.relative(LIB, path.join(dir, "SKILL.md"));
  const r = spawnSync("git", ["-C", LIB, "log", "--follow", "--name-only", "--format=@%H%x09%s", "--", rel], { encoding: "utf8" });
  let hash = null, subject = "";
  for (const l of (r.stdout || "").split("\n")) {
    if (l.startsWith("@")) { [hash, subject] = l.slice(1).split("\t"); continue; }
    if (!l.trim() || !hash) continue;
    const old = path.dirname(l.trim());
    const names = subject.split(": ")[0].split(", ");
    if (/: (imported|updated) from /.test(subject) && names.includes(path.basename(old))) {
      const ls = spawnSync("git", ["-C", LIB, "ls-tree", "-r", "--name-only", hash, "--", old + "/"], { encoding: "utf8" });
      // All files in one git call: cat-file --batch prints "<sha> blob <size>\n<bytes>\n" each.
      const paths = ls.stdout.split("\n").filter(Boolean);
      const cat = spawnSync("git", ["-C", LIB, "cat-file", "--batch"], { input: paths.map((f) => `${hash}:${f}\n`).join(""), maxBuffer: 256 << 20 });
      const buf = cat.stdout, files = {};
      let at = 0;
      for (const f of paths) {
        const nl = buf.indexOf(10, at);
        const size = Number(buf.toString("latin1", at, nl).split(" ")[2]);
        files[path.relative(old, f)] = buf.toString("latin1", nl + 1, nl + 1 + size);
        at = nl + 1 + size + 1;
      }
      delete files["SOURCE.md"];
      if (files["SKILL.md"]) files["SKILL.md"] = files["SKILL.md"].replace(/^name:.*$/m, "name:");
      return files;
    }
    hash = null;
  }
  return null;
}
// Every skill imported from GitHub: { name, dir, url, owner, repo, branch, sub, commit }.
function imported() {
  return library().flatMap((t) => {
    let text = "";
    try { text = fs.readFileSync(path.join(t.dir, "SOURCE.md"), "utf8"); } catch { return []; }
    const m = text.match(/https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)\/tree\/([^/\s]+)\/(\S*?) at commit (\w+)/);
    return m ? [{ ...t, url: m[0].split(" at ")[0], owner: m[1], repo: m[2], branch: m[3], sub: m[4], commit: m[5] }] : [];
  });
}

async function checkUpdates() {
  const list = imported();
  if (!list.length) { out.write(`${RAIL}  ${ink.dim("No skill here was imported from GitHub.")}\n`); return; }
  const repos = new Map();
  for (const t of list) { const k = `${t.owner}/${t.repo}@${t.branch}`; repos.set(k, [...(repos.get(k) || []), t]); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "skills-update-"));
  const rows = []; // { t, state: same|update|gone, edited, upstream dir, newCommit }
  const newer = []; // skills in those repos you never imported
  try {
    let n = 0;
    for (const [key, skills] of repos) {
      const { owner, repo, branch } = skills[0];
      const url = `https://github.com/${owner}/${repo}.git`;
      out.write(`${RAIL}  ${ink.dim(`Checking ${owner}/${repo}${branch === "HEAD" ? "" : ` (${branch})`}…`)}\n`);
      const env = { ...process.env, GIT_TERMINAL_PROMPT: "0" };
      const ls = spawnSync("git", ["ls-remote", url, branch === "HEAD" ? "HEAD" : `refs/heads/${branch}`], { encoding: "utf8", env });
      const head = (ls.stdout || "").split(/\s/)[0];
      if (ls.status !== 0 || !head) { out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft(`Could not reach ${owner}/${repo} (private, moved, or no network).`)}\n`); continue; }
      if (skills.every((t) => head.startsWith(t.commit))) { skills.forEach((t) => rows.push({ t, state: "same" })); continue; }
      const dest = path.join(tmp, String(n++));
      const cl = spawnSync("git", ["clone", "--depth", "1", "--quiet", ...(branch === "HEAD" ? [] : ["--branch", branch]), url, dest], { encoding: "utf8", env });
      if (cl.status !== 0) { out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft(`Could not download ${owner}/${repo}.`)}\n`); continue; }
      const newCommit = head.slice(0, 7);
      for (const t of skills) {
        const up = path.join(dest, t.sub);
        if (!fs.existsSync(path.join(up, "SKILL.md"))) { rows.push({ t, state: "gone" }); continue; }
        const was = importedTree(t.dir), now = readTree(t.dir), theirs = readTree(up);
        const changed = !sameTree(was || now, theirs);
        rows.push({ t, state: changed ? "update" : "same", edited: was ? !sameTree(was, now) : false, up, root: dest, newCommit, newDesc: readDesc(fs.readFileSync(path.join(up, "SKILL.md"), "utf8")) });
      }
      const have = new Set(skills.map((t) => t.sub));
      // Not suggested: skills you have, and skills you deleted from the library.
      const deleted = spawnSync("git", ["-C", LIB, "log", "--diff-filter=D", "--name-only", "--format=", "--", "*SKILL.md", "SKILL.md"], { encoding: "utf8" }).stdout
        .split("\n").filter(Boolean).map((f) => path.basename(path.dirname(f)));
      const mine = new Set([...library().map((t) => t.name), ...deleted]);
      // Only skills beside the ones you have (same folder in the repo): a big repo of many
      // plugins would otherwise list everything in it.
      const near = new Set(skills.map((t) => path.dirname(t.sub)));
      for (const d of findSkills(dest)) {
        const sub = path.relative(dest, d.dir);
        if (!have.has(sub) && !mine.has(d.name) && near.has(path.dirname(sub))) newer.push(`${owner}/${repo}: ${d.name}`);
      }
    }
    const ups = rows.filter((r) => r.state === "update"), gone = rows.filter((r) => r.state === "gone");
    const same = rows.filter((r) => r.state === "same").length;
    out.write("\n" + box([
      `${ink.ok("✓")} ${ink.soft(`${same} up to date`)}`,
      ...ups.map((r) => `${ink.accent("↑")} ${ink.soft(pad(r.t.name, 24))}${ink.dim(`${r.t.commit} → ${r.newCommit}`)}${r.edited ? ink.warn("  you changed it too") : ""}`),
      ...gone.map((r) => `${ink.bad("✗")} ${ink.soft(pad(r.t.name, 24))}${ink.dim("no longer in the repo; yours is kept")}`),
      ...(newer.length ? ["", ...listLines(`New beside yours, not imported: `, [...newer.slice(0, 12).map((x) => x.split(": ")[1]), ...(newer.length > 12 ? [`and ${newer.length - 12} more`] : [])], Math.min(COLS() - 2, 84) - 4, ink.soft)] : []),
    ], { title: bold("Updates from GitHub"), width: Math.min(COLS() - 2, 84) }).map((l) => "   " + l).join("\n") + "\n\n");
    if (!ups.length) return;
    // Pick which to update. The detail pane shows the new description; v reads the new SKILL.md.
    const items = grouped(ups.map((r) => ({ name: r.t.name, group: r.t.group, dir: r.up,
      desc: `${r.edited ? "You changed this skill: updating replaces your changes (they stay in the library's history). " : ""}New version: ${r.newDesc}` })));
    const chosen = await pick("Which skills should be updated?", items, ups.filter((r) => !r.edited).map((r) => r.t.name));
    if (!chosen || !chosen.length) return;
    for (const name of chosen) {
      const r = ups.find((x) => x.t.name === name);
      for (const e of fs.readdirSync(r.t.dir)) fs.rmSync(path.join(r.t.dir, e), { recursive: true, force: true });
      fs.cpSync(r.up, r.t.dir, { recursive: true, filter: (x) => !x.split(path.sep).includes(".git") });
      setFrontmatter(path.join(r.t.dir, "SKILL.md"), "name", name); // keeps a name you gave it
      fs.writeFileSync(path.join(r.t.dir, "SOURCE.md"), sourceText(r.t.url, r.newCommit, r.up, r.root));
      const scripts = Object.keys(readTree(r.t.dir)).filter((f) => isCode(r.t.dir, f));
      const before = Object.keys(importedTree(r.t.dir) || {});
      const fresh = scripts.filter((f) => !before.includes(f));
      out.write(`${ink.ok("✔")}  ${ink.soft(`Updated ${name}`)} ${ink.dim(`to ${r.newCommit} · every project using it has the new version`)}\n`);
      if (fresh.length) out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft(`${fresh.length} new code file${fresh.length > 1 ? "s" : ""} an agent may run: ${fresh.slice(0, 4).join(", ")}${fresh.length > 4 ? "…" : ""}. Read them first.`)}\n`);
    }
    const byRepo = [...new Set(chosen.map((n) => { const t = ups.find((x) => x.t.name === n).t; return `${t.owner}/${t.repo}@${ups.find((x) => x.t.name === n).newCommit}`; }))];
    saveHistory(`${chosen.join(", ")}: updated from ${byRepo.join(", ")}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

async function createBlank(proj) {
  out.write(`${RAIL}  ${ink.dim("A skill is a folder with a SKILL.md. Name it after the job it does, like")} ${ink.accent2("code-review")}${ink.dim(".")}\n${RAIL}\n`);
  const name = await ask("Skill name", {
    hint: "e.g. code-review",
    check: (a) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a) ? "Lowercase letters, digits and hyphens only, like code-review."
      : taken(a) ? `${a} already exists in the library.` : null,
  });
  if (name === null) return;
  const group = await pickFolder(`Which folder should ${name} go in?`);
  if (group === null) return;
  out.write(`${RAIL}\n`);
  const desc = await ask("When should an agent use it?", {
    hint: "one sentence: all an agent sees until it needs the skill",
    check: (a) => a.length < 10 ? "Write a full sentence, e.g. \"Use this whenever you review a pull request.\"" : null,
  });
  if (desc === null) return;
  const dir = path.join(LIB, group, name), file = path.join(dir, "SKILL.md");
  if (fs.existsSync(dir)) { out.write(`${RAIL}  ${ink.bad("✖")} ${ink.soft(`${path.relative(LIB, dir)} already exists as a folder.`)}\n`); return; }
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
const FOLDER_OK = /^[a-z0-9]+(-[a-z0-9]+)*(\/[a-z0-9]+(-[a-z0-9]+)*)*$/;

// Choose a folder of the library: "" for the top level, null for back.
async function pickFolder(question, current = null) {
  const list = folders();
  const v = await choose(question, [
    { icon: "⌂", label: "Top level", value: "\0top", hint: current === "" ? "current" : "not in a folder" },
    ...list.map((f) => ({ icon: "▸", label: `${f}/`, value: f, hint: f === current ? "current" : "" })),
    { icon: "✚", label: "New folder…", value: "\0new", hint: "e.g. engineering, or writing/blog" },
    { icon: "←", label: "Back", value: "\0back" },
  ]);
  if (v === null || v === "\0back") return null;
  if (v === "\0top") return "";
  if (v !== "\0new") return v;
  const skills = library();
  const f = await ask("Folder name", { hint: "lowercase; use / to nest, e.g. writing/blog",
    check: (a) => !FOLDER_OK.test(a) ? "Lowercase words with hyphens, nested with /, like engineering or writing/blog."
      : SKIP_TOP.has(a.split("/")[0]) ? `${a.split("/")[0]} is used by the skills command.`
      : skills.some((t) => path.join(LIB, a) === t.dir || path.join(LIB, a).startsWith(t.dir + path.sep)) ? "That is a skill, not a folder."
      : null });
  return f;
}

// Remove folders left empty, up to the library.
function prune(dir) {
  for (let d = dir; d.startsWith(LIB + path.sep); d = path.dirname(d)) {
    try { if (fs.readdirSync(d).filter((x) => x !== ".DS_Store").length) break; fs.rmSync(d, { recursive: true }); } catch { break; }
  }
}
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

// The other skills (from names) that a SKILL.md refers to: /name, `name`, "name", **name**,
// or a hyphenated name anywhere. A plain word like "triage" is not counted: too often it is
// just the word.
function refsOf(text, names, self) {
  const body = text.replace(/^---\n[\s\S]*?\n---/, "");
  return [...names].filter((n) => n !== self && new RegExp(
    `(^|[^a-z0-9-])(/${n}|\`/?${n}\`|"/?${n}"|'/?${n}'|\\*\\*/?${n}\\*\\*${n.includes("-") ? `|${n}` : ""})(?![a-z0-9-])`).test(body));
}
// "label a, b, c" broken into lines of at most w characters, coloured.
function listLines(label, list, w, colour) {
  const lines = []; let cur = label;
  for (const [k, x] of list.entries()) {
    const piece = x + (k < list.length - 1 ? ", " : "");
    if (cur.length + piece.length > w && cur.trim()) { lines.push(cur); cur = " ".repeat(label.length); }
    cur += piece;
  }
  lines.push(cur);
  return lines.map((l) => ink.dim(l.slice(0, label.length)) + colour(l.slice(label.length)));
}
// Every skill these names use, directly or through each other, that is not in `have`.
function missingDeps(names, all, have, deep = true) {
  const byName = new Map(all.map((t) => [t.name, t]));
  const want = new Set(names), need = [];
  const queue = [...names];
  while (queue.length) {
    const t = byName.get(queue.shift());
    for (const u of (t && t.uses) || []) {
      if (want.has(u) || have.has(u)) continue;
      want.add(u); need.push(u); if (deep) queue.push(u);
    }
  }
  return need;
}

// ---------- catalog ----------
// A map of the whole library for the ask-skills skill: every skill with its description,
// how it is invoked, its files, where it came from, the skills it points to, and the
// projects that use it. Rewritten on every change, so it is never out of date.
const EXPLAINER = "ask-skills";
// Slash commands of the agents themselves, not skills: a flow may name them.
const BUILTIN = new Set(["clear", "compact", "exit", "quit", "help", "init", "model", "config", "resume", "review", "memory", "cost", "permissions", "agents", "hooks", "mcp", "login", "logout", "status", "plan"]);
// Skills that FLOWS.md names (as /name) but the library no longer has.
function staleFlows(names = new Set(library().map((t) => t.name))) {
  const home = library().find((t) => t.name === EXPLAINER);
  if (!home) return [];
  let text = "";
  try { text = fs.readFileSync(path.join(home.dir, "FLOWS.md"), "utf8"); } catch { return []; }
  const used = [...text.matchAll(/(?:^|[\s`(*"'])\/([a-z0-9][a-z0-9-]*)/g)].map((m) => m[1]);
  return [...new Set(used)].filter((n) => !names.has(n) && !BUILTIN.has(n));
}
function writeCatalog() {
  const items = library();
  const home = items.find((t) => t.name === EXPLAINER);
  if (!home) return;
  const names = new Set(items.map((t) => t.name));
  // When each SKILL.md first appeared in the library's history.
  const added = {};
  const log = spawnSync("git", ["-C", LIB, "log", "--reverse", "--diff-filter=A", "--format=@%ad", "--date=short", "--name-only", "--", "*SKILL.md", "SKILL.md"], { encoding: "utf8" });
  let day = "";
  for (const l of (log.stdout || "").split("\n")) {
    if (l.startsWith("@")) day = l.slice(1);
    else if (l.trim()) { const d = path.join(LIB, path.dirname(l.trim())); if (!added[d]) added[d] = day; }
  }
  const lists = projectLists();
  const files = (dir) => {
    const outF = [];
    const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name.startsWith(".") || e.name === "node_modules") continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p); else outF.push(path.relative(dir, p));
    } };
    try { walk(dir); } catch {}
    return outF.filter((f) => !["SKILL.md", "SOURCE.md", "CATALOG.md"].includes(f)).sort();
  };
  const info = items.map((t) => {
    const text = fs.readFileSync(path.join(t.dir, "SKILL.md"), "utf8");
    const fm = (text.match(/^---\n([\s\S]*?)\n---/) || [, ""])[1];
    const manual = /^disable-model-invocation:\s*true\s*$/m.test(fm);
    const mentions = refsOf(text, names, t.name);
    let source = "";
    try {
      const m = fs.readFileSync(path.join(t.dir, "SOURCE.md"), "utf8").match(/(https:\/\/github\.com\/\S+) at commit (\w+) on ([\d-]+)/);
      if (m) source = `${m[1]} (commit ${m[2]}, imported ${m[3]})`;
    } catch {}
    const f = files(t.dir);
    return { ...t, manual, mentions, source, files: f, scripts: f.filter((x) => isCode(t.dir, x)),
      used: lists.filter((l) => l.names.includes(t.name)).map((l) => l.proj), added: added[t.dir] || new Date().toLocaleDateString("en-CA") };
  });
  const mentionedBy = {};
  info.forEach((t) => t.mentions.forEach((n) => (mentionedBy[n] = [...(mentionedBy[n] || []), t.name])));
  const stale = staleFlows(names);
  const linesOut = [
    "# Skill catalog",
    "",
    ...(stale.length ? ["## Out of date", "", `FLOWS.md names skills that are not in the library: ${stale.map((n) => "/" + n).join(", ")}. Those flow steps need another skill or rewording.`, ""] : []),
    `Written by the \`skills\` tool. Do not edit: it is rewritten whenever the library changes.`,
    `Library: ${LIB}  ·  ${info.length} skills  ·  updated ${new Date().toLocaleDateString("en-CA")}`,
    "Each skill is at <library>/<path>/SKILL.md. Read it before saying what the skill does: this is a summary.",
    "",
  ];
  for (const g of [...new Set(info.map((t) => t.group))]) {
    linesOut.push(`## ${g ? `${g}/` : "top level"}`, "");
    for (const t of info.filter((x) => x.group === g)) {
      linesOut.push(`### ${t.name}`, "", t.desc, "");
      linesOut.push(`- path: ${path.relative(LIB, t.dir)}/SKILL.md`);
      linesOut.push(`- invoked: ${t.manual ? `only when the user types /${t.name}` : "by the agent when the task matches the description, or /" + t.name}`);
      if (t.files.length) linesOut.push(`- files: ${t.files.slice(0, 12).join(", ")}${t.files.length > 12 ? `, and ${t.files.length - 12} more` : ""}`);
      if (t.scripts.length) {
        const main = t.scripts.filter((x) => !isTest(x)), tests = t.scripts.length - main.length;
        linesOut.push(`- code it may run: ${main.slice(0, 8).join(", ")}${main.length > 8 ? `, and ${main.length - 8} more` : ""}${tests ? ` (plus ${tests} test files)` : ""}`);
      }
      if (t.mentions.length) linesOut.push(`- points to: ${t.mentions.map((n) => "/" + n).join(", ")}`);
      if (mentionedBy[t.name]) linesOut.push(`- pointed to by: ${mentionedBy[t.name].map((n) => "/" + n).join(", ")}`);
      if (t.source) linesOut.push(`- from: ${t.source}`);
      if (t.added) linesOut.push(`- added: ${t.added}`);
      linesOut.push(`- used in projects: ${t.used.length ? t.used.join(", ") : "none"}`, "");
    }
  }
  const file = path.join(home.dir, "CATALOG.md");
  const next = linesOut.join("\n");
  let prev = "";
  try { prev = fs.readFileSync(file, "utf8"); } catch {}
  // Ignore the date line, so an unchanged library doesn't rewrite the file.
  const same = (a) => a.replace(/  ·  updated [\d-]+/, "");
  if (same(prev) !== same(next)) fs.writeFileSync(file, next);
}

function saveHistory(message) {
  try { writeCatalog(); } catch {}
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
      { icon: "↻", label: "Check for updates", value: "\0updates", hint: "skills imported from GitHub" },
      ...grouped(items.map((t) => ({
        group: t.group,
        icon: uses[t.name] ? "■" : "□",
        label: t.name,
        value: t.name,
        hint: `${uses[t.name] ? `in ${uses[t.name]} project${uses[t.name] > 1 ? "s" : ""} · ` : ""}${fit(t.desc, 46)}`,
      }))),
      { icon: "←", label: "Back", value: "back" },
    ]);
    if (v === null || v === "back") return;
    if (v === "\0create") { await createSkill(proj); out.write("\n"); continue; }
    if (v === "\0updates") { await checkUpdates(); out.write("\n"); continue; }
    await manageSkill(v, proj);
  }
}

async function manageSkill(name, proj) {
  for (;;) {
    const dir = skillDir(name);
    if (!dir) return;
    const file = path.join(dir, "SKILL.md");
    const t = library().find((s) => s.name === name);
    const lists = usedBy(name);
    const files = fs.readdirSync(dir, { recursive: true }).filter((f) => fs.statSync(path.join(dir, f)).isFile()).length;
    const width = Math.min(COLS() - 2, 76);
    out.write("\n" + box([
      ...wrap(t.desc, width - 6, 14).map((l) => ink.soft(l)),
      "",
      `${ink.dim("folder  ")}${ink.soft(where(dir))}`,
      `${ink.dim("used in ")}${lists.length ? lists.map((l) => ink.accent2(l.proj)).join(ink.dim(", ")) : ink.dim("no project")}`,
      `${ink.dim("files   ")}${ink.soft(String(files))}${ink.dim(`   ${dir.replace(os.homedir(), "~")}`)}`,
    ], { title: bold(ink.accent2(name)), width, color: ink.accent }).join("\n") + "\n\n");

    const v = await choose(`What do you want to do with ${name}?`, [
      { icon: "?", label: "Explain it", value: "explain", hint: "Claude Code reads it and tells you how it works" },
      { icon: "✎", label: "Edit instructions", value: "edit", hint: "opens SKILL.md" },
      { icon: "✐", label: "Change description", value: "desc", hint: "when an agent should use it" },
      { icon: "⇄", label: "Rename", value: "rename", hint: "projects using it follow" },
      { icon: "↦", label: "Move to another folder", value: "move", hint: `now in ${where(dir)}` },
      { icon: "⧉", label: "Duplicate", value: "dup", hint: "start a new skill from this one" },
      proj && { icon: lists.some(isHere) ? "−" : "+", label: lists.some(isHere) ? `Stop using it in ${proj}` : `Use it in ${proj}`, value: "toggle" },
      { icon: "⌕", label: "Show in Finder", value: "finder" },
      { icon: "✕", label: "Delete", value: "delete" },
      { icon: "←", label: "Back", value: "back" },
    ].filter(Boolean));
    if (v === null || v === "back") return;

    if (v === "explain") { await askAgent([name]); continue; }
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
        check: (a) => (!NAME_OK.test(a) ? "Lowercase letters, digits and hyphens only." : a === name ? "That is the current name." : taken(a) || fs.existsSync(path.join(path.dirname(dir), a)) ? `${a} already exists.` : null) });
      if (n === null) continue;
      fs.renameSync(dir, path.join(path.dirname(dir), n));
      setFrontmatter(path.join(path.dirname(dir), n, "SKILL.md"), "name", n);
      const missed = lists.filter((l) => !updateProject(l, (ns) => ns.map((x) => (x === name ? n : x)))).map((l) => l.proj);
      const flows = skillDir(EXPLAINER) && path.join(skillDir(EXPLAINER), "FLOWS.md");
      if (flows && fs.existsSync(flows)) {
        const t0 = fs.readFileSync(flows, "utf8");
        const t1 = t0.replace(new RegExp(`(^|[\\s\`(*"'])/${name}(?![a-z0-9-])`, "g"), `$1/${n}`);
        if (t1 !== t0) { fs.writeFileSync(flows, t1); out.write(`${RAIL}  ${ink.dim("Updated in ask-skills/FLOWS.md")}\n`); }
      }
      saveHistory(`${name}: renamed to ${n}`);
      out.write(`${ink.ok("✔")}  ${ink.soft(`Renamed to ${n}`)}${lists.length ? ink.dim(` · re-linked in ${lists.length - missed.length} project(s)`) : ""}\n`);
      if (missed.length) out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft(`Run skills → Re-link inside: ${missed.join(", ")}`)}\n`);
      name = n;
    }

    if (v === "dup") {
      const n = await ask("Name of the copy", { initial: name + "-2",
        check: (a) => (!NAME_OK.test(a) ? "Lowercase letters, digits and hyphens only." : taken(a) || fs.existsSync(path.join(path.dirname(dir), a)) ? `${a} already exists.` : null) });
      if (n === null) continue;
      fs.cpSync(dir, path.join(path.dirname(dir), n), { recursive: true });
      setFrontmatter(path.join(path.dirname(dir), n, "SKILL.md"), "name", n);
      saveHistory(`${n}: copied from ${name}`);
      out.write(`${ink.ok("✔")}  ${ink.soft(`Created ${n}`)}\n`);
      if (await confirm(`Manage ${n} now?`)) name = n;
    }

    if (v === "move") {
      const cur = path.relative(LIB, path.dirname(dir));
      const g = await pickFolder(`Move ${name} to which folder?`, cur);
      if (g === null || g === cur) continue;
      const dest = path.join(LIB, g, name);
      if (fs.existsSync(dest)) { out.write(`${RAIL}  ${ink.bad("✖")} ${ink.soft(`${path.relative(LIB, dest)} already exists.`)}\n`); continue; }
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.renameSync(dir, dest);
      prune(path.dirname(dir));
      const missed = lists.filter((l) => !updateProject(l, (ns) => ns)).map((l) => l.proj); // re-point the links
      saveHistory(`${name}: moved to ${g || "top level"}`);
      out.write(`${ink.ok("✔")}  ${ink.soft(`Moved to ${g ? g + "/" : "top level"}`)}${lists.length ? ink.dim(` · re-linked in ${lists.length - missed.length} project(s)`) : ""}\n`);
      if (missed.length) out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft(`Run skills → Re-link inside: ${missed.join(", ")}`)}\n`);
    }

    if (v === "toggle") {
      run([lists.some(isHere) ? "remove" : "add", name]);
      out.write(`${ink.ok("✔")}  ${ink.soft("Done")} ${ink.dim("· start a new agent session to see the change")}\n`);
    }

    if (v === "finder") spawnSync("open", [dir]);

    if (v === "delete") {
      if (lists.length) out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft(`It is used in ${lists.map((l) => l.proj).join(", ")}; it will be removed there too.`)}\n`);
      if (staleFlows(new Set(library().map((t) => t.name).filter((x) => x !== name))).includes(name))
        out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft(`A flow in ask-skills/FLOWS.md uses /${name}; it will be marked out of date.`)}\n`);
      if (!(await confirm(`Delete ${name}?`, false))) continue;
      const missed = lists.filter((l) => !updateProject(l, (ns) => ns.filter((x) => x !== name))).map((l) => l.proj);
      fs.rmSync(dir, { recursive: true, force: true });
      prune(path.dirname(dir));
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
  try { writeCatalog(); } catch {} // picks up skills changed by hand
  let proj = project();
  header(proj);
  for (;;) {
    const options = [
      proj && { icon: "◉", label: "Choose skills for this project", value: "choose" },
      proj && { icon: "✦", label: "Add skills with Claude Code", value: "agentadd", hint: "tell it what you need, or let it look at the project" },
      { icon: "☰", label: "Manage my library", value: "manage", hint: "create, edit, move, rename, delete" },
      { icon: "?", label: "Ask about a skill", value: "ask", hint: "which one to use, how one works" },
      proj && { icon: "↻", label: "Re-link this project", value: "sync", hint: "after a clone, new worktree or new machine" },
      proj && PINFO.inside && { icon: "⌂", label: `Make ${path.basename(PINFO.inside)} its own project`, value: "own", hint: `skills only in this folder, not all of ${proj}` },
      proj && PINFO.sub && { icon: "⌂", label: `Use the whole repo ${path.basename(PINFO.top)} instead`, value: "unown", hint: `${proj} stops being its own project` },
      { icon: "✕", label: "Exit", value: "exit" },
    ].filter(Boolean);
    const v = await choose("What do you want to do?", options);
    if (v === null || v === "exit") break;
    if (v === "choose") await chooseForProject(proj);
    if (v === "agentadd") await addWithAgent(proj);
    if (v === "manage") await manageLibrary(proj);
    if (v === "ask") await askAgent();
    if (v === "own" || v === "unown") {
      if (v === "unown") {
        const n = selected().length;
        if (n) out.write(`${RAIL}  ${ink.warn("▲")} ${ink.soft(`The ${n} skill${n > 1 ? "s" : ""} linked in ${proj} will be unlinked there.`)}\n`);
        if (!(await confirm(`Use the whole repo ${path.basename(PINFO.top)} instead of ${proj}?`, false))) { out.write("\n"); continue; }
      }
      const r = run([v]);
      if (r.ok) {
        proj = project();
        out.write(`${ink.ok("✔")}  ${ink.soft(`Now the project is ${proj}`)} ${ink.dim(`(${PINFO.main.replace(os.homedir(), "~")})`)}\n`);
        header(proj);
        continue;
      }
    }
    if (v === "sync") {
      const r = run(["sync"]);
      if (r.ok) out.write(`${ink.ok("✔")}  ${ink.soft("Re-linked")} ${ink.dim(r.summary ? r.summary.replace(/ for Claude.*/, "") : "")}\n`);
    }
    out.write("\n");
  }
  saveHistory("library: edits"); // picks up anything saved in the editor
  bye();
}

if (process.argv[2] === "--catalog") {
  writeCatalog();
  process.exit(0);
}
main().catch((e) => { out.write("\x1b[?25h"); console.error(e); process.exit(1); });
