# agent-skills

My personal skills for coding agents (Claude Code, Codex, Cursor, ...). One folder per
skill, each with a `SKILL.md`. Projects use only the skills I pick, and nothing is ever
committed to a project.

## Command

Type `skills` (no arguments) for the interactive menu:

```
? What do you want to do?
❯ Choose skills for this project     ↑↓ move, space select, enter confirm
  Manage my library
      ↻ Check for updates            skills imported from GitHub: what changed upstream
      ✚ Create a new skill           ✦ with an AI agent (Claude Code / Codex): describe it or give a link
                                     ⇣ import from GitHub: pick skills from a repo, copied with SOURCE.md
                                     ✎ blank template: write it yourself
      <a skill>                      explain it, edit instructions, change description, rename,
                                     move, duplicate, use/stop in this project, show in Finder, delete
  Add skills with Claude Code        it suggests or takes your list, you agree, it runs skills add
  Ask about a skill                  Claude Code answers with the ask-skills skill
  Re-link this project               after a clone, new worktree or new machine
  Exit

Esc goes back one step from anywhere, including while typing. The mouse works in menus and
checklists: the wheel moves, a click selects (in a checklist, ticks or unticks).
```

In a skill checklist, the whole description of the skill under the cursor is shown below the list; press v (or →) to read its full SKILL.md before choosing or importing it.

Many skills use other skills (tdd uses code-review and codebase-design). The checklists show
what the skill under the cursor uses: ✓ picked or already there, ✗ missing. If what you pick
uses skills you don't have (when importing) or haven't turned on (in a project), you are
asked whether to add them: just those, the whole chain, or nothing. A link to one folder of
a repo still finds the skills it uses elsewhere in that repo.

**Check for updates** (in Manage my library) compares every skill imported from GitHub with
the repo today. It shows which changed upstream, and which you changed yourself too (those
are not ticked: updating replaces your changes, which stay in the history). A skill only you
changed counts as up to date and is never touched. Updated skills keep their name and
folder here, so projects using them get the new version at once. New scripts are flagged,
and skills in those repos you never imported (and never deleted) are listed.

An import copies the skill's whole folder (references, scripts, assets, tests), byte for
byte, with file permissions, so launchers stay executable. If the skill has no license of
its own, the one above it in the repo (a plugin's, or the repo's) is kept in SOURCE.md. A
skill with code gets a short summary: how many code files of which kinds (tests counted
apart), which file it runs, and which web hosts its code mentions.

A GitHub import clones the repo into a temporary folder, copies only the skills you pick, and deletes the clone when it finishes, even if you go back or it fails. Each imported skill keeps a SOURCE.md with the link and commit it came from.

The same, without the menu (for scripts):

```
skills list              every skill here; * = used in the current project
skills add <name>...     use these skills in the current project
skills remove <name>...  stop using them there
skills sync              rebuild the links (after a clone, a new worktree or a new machine)
skills where             show where everything is
skills own               make this folder its own project, even inside a git repository
skills unown             undo that: it is part of its repository again
skills catalog           rewrite ask-skills/CATALOG.md (the menu does this on every change)
```

## What counts as a project

- Inside a git repository: the repository (from any subfolder). The links are hidden from
  git through `.git/info/exclude`, which is never committed.
- A folder inside a git repository, once you choose "Make <folder> its own project" in the
  menu (or run `skills own` there). Its links are in that folder, hidden from the repo's git
  the same way. "Use the whole repo instead" undoes it.
- Outside git: the folder you run it in, or a parent folder already set up as a project.
  Nothing can commit the links there; after a later `git init`, choose Re-link once.
- Never: your home folder (links there would apply to every project), `/`, or this library.

Each project's list remembers its full path, so two folders with the same name get
separate lists (`app.txt`, `app-2.txt`).

## Creating skills with an agent

`skill-writer/` is the skill for writing skills. The menu opens the agent inside this
folder, where `AGENTS.md` (and `CLAUDE.md`, which points to it) tells it to follow
`skill-writer`. You can also do it by hand: `cd ~/agent-skills && claude` (or `codex`)
and ask for a skill.

Imported skills are from the internet: read any scripts in them before using them.

## Asking about skills (ask-skills)

`ask-skills` is the explainer for this whole library.
Ask it which skill fits a task, how a skill works step by step, what it runs, what's new,
or how skills chain together.

- It reads `ask-skills/CATALOG.md`, a map of every skill: description, path, how it is
  invoked, files and scripts, which skills it points to and is pointed to by, source, date
  added and projects using it. The menu rewrites it on every change (create, import, rename,
  move, delete) and whenever it opens, so a new skill is in the map at once. Never edit it.
- It reads a skill's own `SKILL.md` before saying anything about it: the map is only for finding.
- `ask-skills/FLOWS.md` keeps flows you want to remember; it adds one only when you agree.
- From the menu: **Ask about a skill**, a skill's **Explain it**, or say yes to
  "Have Claude Code explain …?" after importing or creating with an agent. These open
  Claude Code in the library.
- In a project: add `ask-skills` to it, then type `/ask-skills` or just ask "which skill …?".
- Adding skills with an agent: **Add skills with Claude Code** in the menu opens Claude Code in
  the project, or say "add tdd here" in any session that has `ask-skills`. Either way it
  asks you first and runs `skills add`: links, never copies, kept out of git.

## Layout

```
AGENTS.md, CLAUDE.md     rules for an agent working in this library
<folder>/<skill>/SKILL.md  a skill, in any folder you like (name: and description: at the top)
<owner>/<repo>/.../<skill>  skills imported from GitHub keep the repo's own folders
projects/<name>.txt      which skills each project uses, one name per line (first line: its folder)
bin/skills               the command (does the linking and the git checks)
bin/skills-ui.mjs        the interactive menu (Node, no dependencies)
```

## History

Every change made from the menu (create, rename, new description, delete) is committed to this
repo, and edits saved in an editor are committed when the menu closes. A deleted skill can be
brought back: `git log` to find it, then `git checkout <commit>^ -- <skill-name>`.

Renaming or deleting a skill updates every project that uses it (each project's folder is
remembered in `projects/<repo>.txt`). Git worktrees of a project: run `skills` → Re-link inside them.

## Folders

Folders only organise the library. A skill is known by its own name, which must be unique
across the library: a project gets a flat list (`.claude/skills/tdd`), wherever `tdd` lives.
- Imported from GitHub: `github.com/mattpocock/skills` → `mattpocock/skills/engineering/tdd`.
- Blank template: you choose the folder (or the top level, or a new one).
- With an AI agent: it picks the folder that fits, following `skill-writer`.
- Manage my library → a skill → Move to another folder. Projects using it are re-linked.

## Rules

- Short names for the job: `code-review`, `release-notes`. If a project has its own skill with the
  same name, the project's wins and mine is skipped for that project.
- The description says *when* to use the skill: it is all an agent sees until it needs it.
- Keep SKILL.md short; put long material in `references/` next to it.

## New machine

```
git clone <my private repo> ~/agent-skills
echo 'export PATH="$HOME/agent-skills/bin:$PATH"' >> ~/.zshrc
# then in each project:  skills sync
```
