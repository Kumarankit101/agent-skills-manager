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
      ✚ Create a new skill           ✦ with an AI agent (Claude Code / Codex): describe it or give a link
                                     ⇣ import from GitHub: pick skills from a repo, copied with SOURCE.md
                                     ✎ blank template: write it yourself
      <a skill>                      edit instructions, change description, rename, duplicate,
                                     use/stop in this project, show in Finder, delete
  Re-link this project               after a clone, new worktree or new machine
  Exit

Esc goes back one step from anywhere, including while typing.
```

The same, without the menu (for scripts):

```
skills list              every skill here; * = used in the current project
skills add <name>...     use these skills in the current project
skills remove <name>...  stop using them there
skills sync              rebuild the links (after a clone, a new worktree or a new machine)
skills where             show where everything is
```

## Creating skills with an agent

`my-skill-writer/` is the skill for writing skills. The menu opens the agent inside this
folder, where `AGENTS.md` (and `CLAUDE.md`, which points to it) tells it to follow
`my-skill-writer`. You can also do it by hand: `cd ~/agent-skills && claude` (or `codex`)
and ask for a skill.

Imported skills are from the internet: read any scripts in them before using them.

## Layout

```
AGENTS.md, CLAUDE.md     rules for an agent working in this library
<skill-name>/SKILL.md    a skill (name: and description: at the top, then instructions)
projects/<repo>.txt      which skills each project uses, one name per line
bin/skills               the command (does the linking and the git checks)
bin/skills-ui.mjs        the interactive menu (Node, no dependencies)
```

## History

Every change made from the menu (create, rename, new description, delete) is committed to this
repo, and edits saved in an editor are committed when the menu closes. A deleted skill can be
brought back: `git log` to find it, then `git checkout <commit>^ -- <skill-name>`.

Renaming or deleting a skill updates every project that uses it (each project's folder is
remembered in `projects/<repo>.txt`). Git worktrees of a project: run `skills` → Re-link inside them.

## Rules

- Prefix my skills with `my-` so they never clash with a team's skills.
- The description says *when* to use the skill: it is all an agent sees until it needs it.
- Keep SKILL.md short; put long material in `references/` next to it.

## New machine

```
git clone <my private repo> ~/agent-skills
echo 'export PATH="$HOME/agent-skills/bin:$PATH"' >> ~/.zshrc
# then in each project:  skills sync
```
