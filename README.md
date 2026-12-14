# agent-skills

My personal skills for coding agents (Claude Code, Codex, Cursor, ...). One folder per
skill, each with a `SKILL.md`. Projects use only the skills I pick, and nothing is ever
committed to a project.

## Command

```
skills list              every skill here; * = used in the current project
skills add <name>...     use these skills in the current project
skills remove <name>...  stop using them there
skills sync              rebuild the links (after a clone, a new worktree or a new machine)
skills where             show where everything is
```

## Layout

```
<skill-name>/SKILL.md    a skill (name: and description: at the top, then instructions)
projects/<repo>.txt      which skills each project uses, one name per line
bin/skills               the command
```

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
