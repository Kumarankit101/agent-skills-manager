---
name: my-commit-message
description: How to write a git commit message. Use this whenever you commit, amend, squash, or draft a commit message in any repository, even for a one-line change.
---

# Commit messages

If the repository already has its own commit convention (a CONTRIBUTING file, a
commitlint config, or a clear pattern in `git log`), follow that instead of this.

## Subject line

`<area>: <what is true now, in one sentence>`

- `area` is the part of the code that changed (api, ui, docs, build, ...).
- Describe the behaviour after the change, not the activity.
  Good: `api: a request without a token gets 401, not 500`
  Bad:  `fix auth bug`
- No more than about 72 characters where possible.

## Body

Leave one blank line after the subject, then:

1. What was wrong, with the evidence (the error, the failing test, the numbers).
2. What changed, and why only that.
3. How it was checked (the test that proves it).

Wrap lines at about 100 characters. One commit is one change; split unrelated changes.
