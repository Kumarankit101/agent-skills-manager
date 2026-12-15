---
name: ask-skills
description: Explains the skills in the user's personal skill library (~/agent-skills) and adds them to a project. Which skill fits a task, how a given skill works step by step, what a skill will do or run, what skills they have or added lately, how skills chain into a flow, and turning skills on or off in this project. Use this whenever the user asks which skill to use, what a skill does, how it works, whether it is safe, what skills exist, or to add, use, enable or remove a skill here, or says "explain this skill", "ask skills" or "which one should I use", even about a skill not active in this project.
---

# Ask skills

The user has many skills and does not remember them all. This skill answers questions
about them, from the library's own files, so the answer is right for the skills as they
are today.

## First: is the map current?

The catalog's first lines say how many skills it holds. Glob `<library>/**/SKILL.md`
(outside `.git`, `bin`, `projects`). If a skill folder is missing from the catalog, or a
catalog entry has no folder, the map is out of date: run `<library>/bin/skills catalog`
(it only rewrites `CATALOG.md`), then read it again. If you cannot run it, read the
folders directly and tell the user the map was out of date.

If the catalog starts with an "Out of date" section, mention it when it touches the answer
(a flow that names a deleted skill, say).

## Where things are

- `CATALOG.md` (in this skill's folder) is a map of the whole library: every skill with
  its description, path, how it is invoked, its files and scripts, the skills it points to
  and is pointed to by, where it came from, when it was added and which projects use it.
  The `skills` tool rewrites it whenever the library changes. Never edit it.
- The library itself is the folder named on the catalog's `Library:` line. A skill is at
  `<library>/<path>/SKILL.md`, with the other files of its folder beside it.
- `FLOWS.md` (in this skill's folder) holds flows the user has chosen to keep: a named
  path through several skills.
- Skills active in the current project are the folders in `.claude/skills/` and
  `.agents/skills/` at the project's top. A skill can be in the library but not active here.

**The catalog is for finding skills, not for describing them.** Before you say what a skill
does, recommend it, or say a step can be skipped, read that skill's `SKILL.md` (and the
files it says to read for the case in question).

## What the user may ask, and what to do

### "Which skill should I use for …?"

1. Read `CATALOG.md`. Shortlist up to three skills whose description fits.
2. Read each shortlisted `SKILL.md`. Drop any that do not fit after all.
3. Answer with the best one first: its name, one sentence on why it fits this task, and how
   to start it (`/name`, or just describe the task if the agent invokes it by itself).
4. Say if it is not active in this project, and how to turn it on: run `skills` in the
   project and choose it, or `skills add <name>`. Then a new agent session loads it.
5. If nothing fits, say so plainly. Do not stretch a skill to fit. Offer to create one with
   the skill-writer skill.

### "Explain <skill>" / "How does <skill> work?"

Read the whole skill folder: `SKILL.md`, then every file it points to, and look at any
scripts. Then explain, in plain language and in this order:

1. **What it is for**, in one or two sentences, and the situation it is made for.
2. **How it starts**: what makes the agent use it (its description), or only `/name` when
   the catalog says "only when the user types". Give two example requests that would start it.
3. **What happens, step by step**: what the agent will do, ask the user, read and write.
   Name the files it creates or changes (for example `GLOSSARY.md`, `.scratch/`, a PR body).
4. **What it needs first**: setup, other skills, tools, an issue tracker, a working directory.
5. **What it runs**: every script, what each one does, and anything that touches the
   network, git history, secrets or files outside the project. Say if it is safe to try.
6. **How it connects**: the skills it hands off to and the ones that hand off to it, from
   "points to" and "pointed to by", with one line on when you go from one to the next.
7. **Where it came from**: the source and date, or that the user wrote it.

Keep it about what the skill really says. If the skill is unclear or contradicts itself,
say so rather than filling the gap.

### "What skills do I have?" / "What's new?" / "Give me a tour"

From `CATALOG.md`: group by folder, one line per skill in your own plain words, newest
first when they ask what's new (the `added:` dates). Say which are active in this project.
For a large library, give the folders and counts first and offer to go into one.

### "How do these fit together?" / "What's the flow for …?"

1. Look in `FLOWS.md` for a flow that fits, and read each step's `SKILL.md` before relying
   on it.
2. Otherwise look for a skill from the same source whose job is mapping its sibling skills
   (a router); if there is one, read it and follow it.
3. Otherwise build the path from what the skills say about each other ("points to"), and
   read each step's `SKILL.md`. Present it as numbered steps, each with the skill, when to
   move on, and what it hands to the next.
4. Offer to save it. Only when the user agrees, add it to `FLOWS.md` in the format there.

### "Is <skill> safe?" / "What will it do to my repo?"

Answer step 5 of "Explain" in full: read every script line by line, and list each command
that changes files, git, the network or settings. Recommend reading anything you could not.

### "Add <skill> to this project" / "Set this project up with the skills it needs"

Skills reach a project only as links into the library, made by the library's own command,
`<library>/bin/skills` (the library path is on the catalog's `Library:` line). It links each
skill for Claude Code (`.claude/skills/`) and other agents (`.agents/skills/`), hides the
links from git, and records the choice in the library. Never copy a skill folder into the
project, and never make or delete those links yourself.

1. Work at the project's top folder (where `.git` is, or the folder the user opened you in).
   `<library>/bin/skills selected` lists the skills already in use there.
2. Choose the skills. If the user named them, check each exists in the catalog (suggest the
   nearest name if not). If they asked you to choose, look at the project first (its
   README, AGENTS.md or CLAUDE.md, languages, tests, CI, issue tracker) and shortlist from
   the catalog, reading each candidate's `SKILL.md` before you suggest it.
3. List what you will add, one line each on why, plus any skill they use that is not on yet
   (the catalog's "points to"). Ask the user to confirm. Add only what they agree to.
4. Run `<library>/bin/skills add <name> <name> ...` (and `<library>/bin/skills remove <name>`
   to take one off). Show the command's output.
5. Tell the user the skills load in a new agent session, and how each one starts: `/name`,
   or by itself when a task matches (see the catalog's "invoked:" line).

### "Compare <a> and <b>"

Read both. Say what each is for, where they overlap, and which to use when, in a short table.

## Never

- Never describe a skill from its name or the catalog alone: read its `SKILL.md`.
- Never edit another skill, `CATALOG.md`, or anything in the library's `bin/` or `projects/`.
  Only `FLOWS.md`, and only when the user agrees to save a flow.
- Never add a skill to a project unless the user agreed to that skill, and only with
  `<library>/bin/skills add`: never by copying it or linking it yourself.
- Never run a skill's scripts while explaining it, unless asked.
