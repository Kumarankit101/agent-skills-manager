# agent-skills: a personal library of agent skills

Each folder with a `SKILL.md` is one skill. Other folders only group skills (e.g.
`engineering/`, or `<owner>/<repo>/...` for skills imported from GitHub); skill names are
unique across the whole library. Projects use the skills chosen for them with
the `skills` command, which links them in; nothing here is ever committed to a project.

## When asked to create, import or change a skill

Read `skill-writer/SKILL.md` first and follow it.

## Never

- Edit `bin/` (the `skills` command) or `projects/` (which skills each project uses)
  unless explicitly asked.
- Edit or delete a skill other than the one you were asked about.
- Commit, push or run `git` commands that change history; the `skills` menu records changes.
- Put secrets, tokens or personal data in a skill.
