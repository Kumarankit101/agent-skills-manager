# Skill catalog

Written by the `skills` tool. Do not edit: it is rewritten whenever the library changes.
Library: /Users/anikt.kumar/agent-skills  ·  105 skills  ·  updated 2026-12-15
Each skill is at <library>/<path>/SKILL.md. Read it before saying what the skill does: this is a summary.

## top level

### ask-skills

Explains the skills in the user's personal skill library (~/agent-skills) and adds them to a project. Which skill fits a task, how a given skill works step by step, what a skill will do or run, what skills they have or added lately, how skills chain into a flow, and turning skills on or off in this project. Use this whenever the user asks which skill to use, what a skill does, how it works, whether it is safe, what skills exist, or to add, use, enable or remove a skill here, or says "explain this skill", "ask skills" or "which one should I use", even about a skill not active in this project.

- path: ask-skills/SKILL.md
- invoked: by the agent when the task matches the description, or /ask-skills
- files: FLOWS.md
- points to: /skill-writer
- added: 2026-12-15
- used in projects: none

### commit-message

How to write a git commit message. Use this whenever you commit, amend, squash, or draft a commit message in any repository, even for a one-line change.

- path: commit-message/SKILL.md
- invoked: by the agent when the task matches the description, or /commit-message
- added: 2026-12-15
- used in projects: none

### skill-writer

How to create or improve an agent skill (a folder with a SKILL.md). Use this whenever you are asked to write, make, import, adapt or fix a skill, including turning a GitHub repository, a web page, a document or a workflow description into a skill.

- path: skill-writer/SKILL.md
- invoked: by the agent when the task matches the description, or /skill-writer
- pointed to by: /ask-skills
- added: 2026-12-15
- used in projects: none

## cursor/plugins/cursor-team-kit/skills/

### control-cli

Build or adapt a local harness to drive, inspect, and profile an interactive CLI or TUI without external services. Use for CLI UX checks, startup regressions, memory leaks, hangs, prompt flows, or terminal demos.

- path: cursor/plugins/cursor-team-kit/skills/control-cli/SKILL.md
- invoked: by the agent when the task matches the description, or /control-cli
- pointed to by: /poteto-help, /poteto-mode
- from: https://github.com/cursor/plugins/tree/main/cursor-team-kit/skills/control-cli (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### control-ui

Build or adapt a local browser/CDP harness to drive and inspect a web, IDE, or Electron UI. Use for local UI verification, screenshots, accessibility snapshots, perf profiles, visual diffs, or reproducing UI bugs.

- path: cursor/plugins/cursor-team-kit/skills/control-ui/SKILL.md
- invoked: by the agent when the task matches the description, or /control-ui
- pointed to by: /poteto-help, /poteto-mode
- from: https://github.com/cursor/plugins/tree/main/cursor-team-kit/skills/control-ui (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### deslop

Remove AI-generated code slop and clean up code style

- path: cursor/plugins/cursor-team-kit/skills/deslop/SKILL.md
- invoked: by the agent when the task matches the description, or /deslop
- pointed to by: /poteto-help, /poteto-mode
- from: https://github.com/cursor/plugins/tree/main/cursor-team-kit/skills/deslop (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

## cursor/plugins/orchestrate/skills/

### orchestrate

Use only when the user explicitly types `/orchestrate <goal>` to decompose a large task, spawn a tree of parallel cloud-agent workers/subplanners/verifiers via the Cursor SDK, and collect structured handoffs; do not invoke autonomously.

- path: cursor/plugins/orchestrate/skills/orchestrate/SKILL.md
- invoked: only when the user types /orchestrate
- files: prompts/andon-block.md, prompts/empty-error-handoff.md, prompts/failure-handoff.md, prompts/finished-no-handoff.md, prompts/loop-hygiene.md, prompts/root.md, prompts/slack-block.md, prompts/subplanner.md, prompts/verifier.md, prompts/worker.md, references/dispatcher.md, references/handoffs.md, and 66 more
- code it may run: scripts/adapters/index.ts, scripts/adapters/slack/client.ts, scripts/adapters/slack/index.ts, scripts/adapters/types.ts, scripts/cli.ts, scripts/cli/andon.ts, scripts/cli/comments.ts, scripts/cli/forensics.ts, and 20 more (plus 29 test files)
- pointed to by: /poteto-help
- from: https://github.com/cursor/plugins/tree/main/orchestrate/skills/orchestrate (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

## cursor/plugins/pstack/skills/

### architect

Sketch types, signatures, and module structure before code, then stay in the loop while implementation fills in. Use for /architect, 'architect this', 'design this', or non-trivial work where jumping to code would lock in the wrong shape.

- path: cursor/plugins/pstack/skills/architect/SKILL.md
- invoked: only when the user types /architect
- points to: /arena
- pointed to by: /figure-it-out, /no-comments, /poteto-help, /poteto-mode
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/architect (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### arena

Spawn N parallel candidates at the same task, pick a base, graft the strongest parts of the losers into it. Use for /arena, 'arena this', 'throw it in the arena', or when one attempt at a non-trivial artifact would lock in the wrong shape.

- path: cursor/plugins/pstack/skills/arena/SKILL.md
- invoked: only when the user types /arena
- points to: /poteto-mode
- pointed to by: /architect, /blast-radius, /figure-it-out, /interrogate, /poteto-help, /poteto-mode, /setup-pstack
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/arena (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### automate-me

Use for "automate me", "create/update/refresh my -mode skill", "turn/capture my preferences or working style into a skill", or wanting agents to follow how the user works. Drafts or revises a personal -mode skill via create-skill + unslop, optionally pulling fresh evidence from recent transcripts.

- path: cursor/plugins/pstack/skills/automate-me/SKILL.md
- invoked: only when the user types /automate-me
- points to: /poteto-mode, /unslop
- pointed to by: /poteto-help, /recall
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/automate-me (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### benchmark-checklist

Vet a perf measurement (limiter, tuning, limits, errors, repeatability, relevance, and whether the work happened) before you report or act on it. Use when you run a benchmark or report a speedup or regression you measured.

- path: cursor/plugins/pstack/skills/benchmark-checklist/SKILL.md
- invoked: only when the user types /benchmark-checklist
- pointed to by: /poteto-help, /poteto-mode, /principle-explain-the-number
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/benchmark-checklist (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### blast-radius

Find what a change could break somewhere else before it ships, beyond the diff, and prove the one fact it's safe because of by running real code instead of writing it up. Use for 'blast radius of X', 'what could this break', or reviewing a small diff you don't trust.

- path: cursor/plugins/pstack/skills/blast-radius/SKILL.md
- invoked: only when the user types /blast-radius
- points to: /arena, /how, /unslop, /why
- pointed to by: /poteto-help
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/blast-radius (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### bro

Restate the last message in plain human language, with no jargon.

- path: cursor/plugins/pstack/skills/bro/SKILL.md
- invoked: only when the user types /bro
- pointed to by: /ketchup, /poteto-help
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/bro (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### correct

Find the mistakes agents keep repeating in this repo and make each one impossible. Try architecture first, then types, then a lint whose error names the fix, then a test, and write docs last. Prove each check fails on a real past mistake. Repeat this each time the operator corrects you. Use for /correct.

- path: cursor/plugins/pstack/skills/correct/SKILL.md
- invoked: only when the user types /correct
- pointed to by: /poteto-help
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/correct (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### create-formal-verification-skill

Generate a project-local skill that formally verifies the code where a bug costs the most and tests reach the least, in any language, with whichever verification tool fits. Use for /create-formal-verification-skill, "model-check this race", "prove this invariant", or when concurrency, retries, state machines, parsers, or unsafe code need more than tests.

- path: cursor/plugins/pstack/skills/create-formal-verification-skill/SKILL.md
- invoked: only when the user types /create-formal-verification-skill
- points to: /maintain-formal-verification-skill, /statechart
- pointed to by: /maintain-formal-verification-skill, /poteto-help, /setup-pstack
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/create-formal-verification-skill (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### create-verification-skill

Generate a project-local verification skill that drives your app the way a user does — any language, framework, or platform. Use for /create-verification-skill, "make a control skill for this repo", or when a project has no scripted way to prove UI/CLI/service behavior.

- path: cursor/plugins/pstack/skills/create-verification-skill/SKILL.md
- invoked: only when the user types /create-verification-skill
- files: references/feature-map-example/README.md, references/feature-map-example/create-note.md, references/feature-map-example/search.md
- points to: /maintain-verification-skill
- pointed to by: /maintain-verification-skill, /poteto-help, /setup-pstack
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/create-verification-skill (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### figure-it-out

Design an auditable playbook when no narrower one fits: a large migration, an ambitious multi-part change, or work a human reviews after stepping away. Scales rigor to the task, runs a hypothesis loop, and logs decisions. Use for /figure-it-out or 'figure it out'.

- path: cursor/plugins/pstack/skills/figure-it-out/SKILL.md
- invoked: only when the user types /figure-it-out
- points to: /architect, /arena, /poteto-mode, /show-me-your-work
- pointed to by: /poteto-help, /poteto-mode
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/figure-it-out (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### how

Use for "how does X work", code walkthroughs before changing something, and placement / ownership / layering questions ("where should this live", "which package owns this", "is this the right layer"). Explains subsystem architecture, runtime flow, onboarding mental models. Use why for motivation.

- path: cursor/plugins/pstack/skills/how/SKILL.md
- invoked: only when the user types /how
- pointed to by: /blast-radius, /poteto-help, /teach-pstack
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/how (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### in-your-own-words

Restate in your own words what you think the user's goals are and what problem they're trying to solve. Use for /in-your-own-words.

- path: cursor/plugins/pstack/skills/in-your-own-words/SKILL.md
- invoked: only when the user types /in-your-own-words
- pointed to by: /interrogate, /poteto-help
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/in-your-own-words (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### interrogate

Use for "interrogate", "adversarial review", "multi-model review", "challenge this", "stress test this code", "find blind spots", or "tear this apart". Adversaries try to break a change or design, and only findings proven by a run survive.

- path: cursor/plugins/pstack/skills/interrogate/SKILL.md
- invoked: only when the user types /interrogate
- points to: /arena, /in-your-own-words
- pointed to by: /poteto-help, /poteto-mode
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/interrogate (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### ketchup

Catch the user up on what changed in this chat since their last message, in plain words and small visuals. List every item waiting on them with what they need to decide it from the reply alone. Use for /ketchup.

- path: cursor/plugins/pstack/skills/ketchup/SKILL.md
- invoked: only when the user types /ketchup
- points to: /bro
- pointed to by: /ketchup-video, /poteto-help
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/ketchup (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### ketchup-video

Catch the user up like /ketchup, with a short subtitled video of slides for what happened and the waiting calls as text under it. Use for /ketchup-video.

- path: cursor/plugins/pstack/skills/ketchup-video/SKILL.md
- invoked: only when the user types /ketchup-video
- points to: /ketchup
- pointed to by: /poteto-help
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/ketchup-video (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### maintain-formal-verification-skill

Bring a project's formal verification back in line with the code after the code changes: find the commits that touched verified code, update the model, harness, or properties to describe the code as it is now, rerun, and say whether each failure is drift in the verification or a bug in the code. Use for /maintain-formal-verification-skill, "is the model still true to the code", or after merges and refactors that touched verified code without rechecking it.

- path: cursor/plugins/pstack/skills/maintain-formal-verification-skill/SKILL.md
- invoked: only when the user types /maintain-formal-verification-skill
- points to: /create-formal-verification-skill
- pointed to by: /create-formal-verification-skill, /poteto-help
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/maintain-formal-verification-skill (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### maintain-verification-skill

Periodic pass that keeps a project's verification skill and feature map honest: parallel source readers per feature, one live session driving every feature, at most one PR of proven corrections. Use for /maintain-verification-skill or "audit the verify skill".

- path: cursor/plugins/pstack/skills/maintain-verification-skill/SKILL.md
- invoked: only when the user types /maintain-verification-skill
- points to: /create-verification-skill
- pointed to by: /create-verification-skill, /poteto-help
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/maintain-verification-skill (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### make-bot-ui

Use when building a custom UI (page, dashboard, buttons) that should wake a Grok Bot over a webhook, when the user must provide a webhook sender key, or when exposing that UI on Tailscale.

- path: cursor/plugins/pstack/skills/make-bot-ui/SKILL.md
- invoked: only when the user types /make-bot-ui
- pointed to by: /poteto-help
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/make-bot-ui (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### no-comments

Spawn Comment Sicko, fix accepted findings, and offer encodings for claimed constraints.

- path: cursor/plugins/pstack/skills/no-comments/SKILL.md
- invoked: only when the user types /no-comments
- points to: /architect, /poteto-mode, /principle-fix-root-causes, /principle-redesign-from-first-principles, /why
- pointed to by: /poteto-help, /poteto-mode
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/no-comments (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### no-prose

Audit unstructured agent-facing prose, replace enforceable rules with code, types, lints, and tests, and prune remaining text by blinded ablation. Use for /no-prose.

- path: cursor/plugins/pstack/skills/no-prose/SKILL.md
- invoked: only when the user types /no-prose
- points to: /poteto-mode, /principle-encode-lessons-in-structure
- pointed to by: /poteto-help
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/no-prose (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### poteto-help

Guides users through pstack setup, /poteto-mode, and picking the skill, playbook, or principle for a task. Type /poteto-help with a question.

- path: cursor/plugins/pstack/skills/poteto-help/SKILL.md
- invoked: only when the user types /poteto-help
- files: references/prompting.md, references/recipes.md
- points to: /control-cli, /control-ui, /deslop, /orchestrate, /architect, /arena, /automate-me, /benchmark-checklist, /blast-radius, /bro, /correct, /create-formal-verification-skill, /create-verification-skill, /figure-it-out, /how, /in-your-own-words, /interrogate, /ketchup, /ketchup-video, /maintain-formal-verification-skill, /maintain-verification-skill, /make-bot-ui, /no-comments, /no-prose, /poteto-mode, /recall, /reflect, /reframe, /setup-pstack, /sharpen, /show-me-your-work, /statechart, /swarm, /technical-writing, /typescript-best-practices, /unslop, /why, /tdd, /teach
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/poteto-help (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### poteto-mode

poteto's agent style for concise, detailed responses, deliberate subagents, unslopped prose, simple code, and verified work. Use for poteto, /poteto-mode, or requests to work in this style.

- path: cursor/plugins/pstack/skills/poteto-mode/SKILL.md
- invoked: only when the user types /poteto-mode
- files: playbooks/authoring-a-skill.md, playbooks/autonomous-run.md, playbooks/autopilot-full.md, playbooks/autopilot-stack.md, playbooks/babysit.md, playbooks/bug-fix.md, playbooks/eval.md, playbooks/feature.md, playbooks/hillclimb.md, playbooks/investigation.md, playbooks/multi-phase-plan.md, playbooks/opening-a-pr.md, and 28 more
- code it may run: scripts/bootstrap.ts, scripts/watch-pr/cli.ts, scripts/watch-pr/fakes.test-helper.ts, scripts/watch-pr/github.ts, scripts/watch-pr/policy.ts, scripts/watch-pr/render.ts, scripts/watch-pr/types.compile.ts, scripts/watch-pr/types.ts, and 2 more (plus 3 test files)
- points to: /control-cli, /control-ui, /deslop, /architect, /arena, /benchmark-checklist, /figure-it-out, /interrogate, /no-comments, /principle-sequence-verifiable-units, /setup-pstack, /show-me-your-work, /swarm, /technical-writing, /unslop
- pointed to by: /arena, /automate-me, /figure-it-out, /no-comments, /no-prose, /poteto-help, /recall, /setup-pstack, /show-me-your-work, /swarm
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/poteto-mode (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-attack-the-premise

Apply when two or more fixes that share one premise have failed the same gate. Write the premise down and test it directly before you write another fix that assumes it.

- path: cursor/plugins/pstack/skills/principle-attack-the-premise/SKILL.md
- invoked: only when the user types /principle-attack-the-premise
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-attack-the-premise (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-boundary-discipline

Apply when wiring validation, error handling, or framework adapters. Concentrate guards at system boundaries (CLI, config, network, external APIs); trust internal types and keep business logic in pure functions.

- path: cursor/plugins/pstack/skills/principle-boundary-discipline/SKILL.md
- invoked: only when the user types /principle-boundary-discipline
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-boundary-discipline (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-build-the-lever

Apply to any non-trivial work, not just bulk work: edits, migrations, analyses, checks. Build the tool that does it or proves it (codemod, script, generator, or a skill your subagents follow) instead of working by hand. The tool is the artifact a reviewer can rerun.

- path: cursor/plugins/pstack/skills/principle-build-the-lever/SKILL.md
- invoked: only when the user types /principle-build-the-lever
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-build-the-lever (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-encode-lessons-in-structure

Apply when you catch yourself writing the same instruction a second time, or notice a recurring correction. Encode the rule as a lint, metadata flag, runtime check, or script instead of more text.

- path: cursor/plugins/pstack/skills/principle-encode-lessons-in-structure/SKILL.md
- invoked: only when the user types /principle-encode-lessons-in-structure
- pointed to by: /no-prose
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-encode-lessons-in-structure (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-exhaust-the-design-space

Apply when facing a novel UI interaction or architectural decision with no precedent in the codebase. Build 2-3 competing prototypes and compare side by side before committing.

- path: cursor/plugins/pstack/skills/principle-exhaust-the-design-space/SKILL.md
- invoked: only when the user types /principle-exhaust-the-design-space
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-exhaust-the-design-space (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-experience-first

Apply when product, UX, or feature-scope tradeoffs come up. Choose user delight over implementation convenience; ship fewer polished features over more rough ones.

- path: cursor/plugins/pstack/skills/principle-experience-first/SKILL.md
- invoked: only when the user types /principle-experience-first
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-experience-first (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-explain-the-number

Apply before you measure, and before you trust, report, or act on a number you measured: a speedup, a regression, a throughput, a latency, or an eval result. Find what limits it, and rule out that it measured something other than the work you think.

- path: cursor/plugins/pstack/skills/principle-explain-the-number/SKILL.md
- invoked: only when the user types /principle-explain-the-number
- points to: /benchmark-checklist
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-explain-the-number (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-fix-root-causes

Apply when debugging. Trace each symptom back to the first place the system went wrong and fix it there. A guard is a fix only when the state it handles is legitimate.

- path: cursor/plugins/pstack/skills/principle-fix-root-causes/SKILL.md
- invoked: only when the user types /principle-fix-root-causes
- points to: /why
- pointed to by: /no-comments
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-fix-root-causes (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-foundational-thinking

Apply before writing logic: choosing core types and data structures, sequencing scaffold-vs-feature work, asking what concurrent actors share. Get the data structures right so downstream code becomes obvious.

- path: cursor/plugins/pstack/skills/principle-foundational-thinking/SKILL.md
- invoked: only when the user types /principle-foundational-thinking
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-foundational-thinking (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-guard-the-context-window

Apply when context is filling up: large outputs, long files, repeated reads, fan-out planning. Route bulk to subagents; keep summaries in the main thread, not raw payloads.

- path: cursor/plugins/pstack/skills/principle-guard-the-context-window/SKILL.md
- invoked: only when the user types /principle-guard-the-context-window
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-guard-the-context-window (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-laziness-protocol

Apply when refactoring, evaluating diff size, or tempted to add abstractions, layers, or signal threading. Bias toward deletion and the smallest change that solves the problem.

- path: cursor/plugins/pstack/skills/principle-laziness-protocol/SKILL.md
- invoked: only when the user types /principle-laziness-protocol
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-laziness-protocol (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-make-operations-idempotent

Apply when designing commands, lifecycle steps, or processing loops that run amid crashes, restarts, and retries. Converge to the same end state regardless of partial prior runs.

- path: cursor/plugins/pstack/skills/principle-make-operations-idempotent/SKILL.md
- invoked: only when the user types /principle-make-operations-idempotent
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-make-operations-idempotent (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-migrate-callers-then-delete-legacy-apis

Apply when introducing a new internal API while old callers still exist. Migrate callers and delete the old API in the same wave instead of preserving compatibility layers.

- path: cursor/plugins/pstack/skills/principle-migrate-callers-then-delete-legacy-apis/SKILL.md
- invoked: only when the user types /principle-migrate-callers-then-delete-legacy-apis
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-migrate-callers-then-delete-legacy-apis (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-minimize-reader-load

Apply when reviewing or shaping code that's hard to trace. Count layers between question and answer, and hidden state in the reader's head; collapse one-caller wrappers and shrink mutable scope.

- path: cursor/plugins/pstack/skills/principle-minimize-reader-load/SKILL.md
- invoked: only when the user types /principle-minimize-reader-load
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-minimize-reader-load (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-model-the-domain

Apply when writing stateful logic, or when code branches a lot or repeats a shape assumption across files.

- path: cursor/plugins/pstack/skills/principle-model-the-domain/SKILL.md
- invoked: only when the user types /principle-model-the-domain
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-model-the-domain (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-never-block-on-the-human

Apply when tempted to ask 'should I do X?' on reversible work.

- path: cursor/plugins/pstack/skills/principle-never-block-on-the-human/SKILL.md
- invoked: only when the user types /principle-never-block-on-the-human
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-never-block-on-the-human (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-outcome-oriented-execution

Apply during planned rewrites and migrations with explicit phase boundaries. Converge on the target architecture; don't preserve smooth intermediate states with throwaway compatibility code.

- path: cursor/plugins/pstack/skills/principle-outcome-oriented-execution/SKILL.md
- invoked: only when the user types /principle-outcome-oriented-execution
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-outcome-oriented-execution (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-prove-it-works

Apply after completing a task, before declaring done. Verify against the real artifact (run the feature, read the actual value, inspect the diff), not a proxy, self-report, or 'it compiles.'

- path: cursor/plugins/pstack/skills/principle-prove-it-works/SKILL.md
- invoked: only when the user types /principle-prove-it-works
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-prove-it-works (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-redesign-from-first-principles

Apply when integrating a new requirement into an existing design.

- path: cursor/plugins/pstack/skills/principle-redesign-from-first-principles/SKILL.md
- invoked: only when the user types /principle-redesign-from-first-principles
- pointed to by: /no-comments
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-redesign-from-first-principles (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-separate-before-serializing-shared-state

Apply when concurrent actors might write to the same file, branch, key, or state object. Eliminate the sharing first; serialize structurally only when one shared writer is a real invariant.

- path: cursor/plugins/pstack/skills/principle-separate-before-serializing-shared-state/SKILL.md
- invoked: only when the user types /principle-separate-before-serializing-shared-state
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-separate-before-serializing-shared-state (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-sequence-verifiable-units

Apply to multi-step work (sweeps, migrations, runs of similar edits) and to how you stack commits and PRs. Break work into small units that each end in a verifiable state, check each before the next, and order delivery so the sequence proves itself to a reviewer.

- path: cursor/plugins/pstack/skills/principle-sequence-verifiable-units/SKILL.md
- invoked: only when the user types /principle-sequence-verifiable-units
- pointed to by: /poteto-mode
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-sequence-verifiable-units (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-subtract-before-you-add

Apply when sequencing an addition, refactor, or rewrite. Remove dead code, redundant validators, and stub references first, then build on the simpler base.

- path: cursor/plugins/pstack/skills/principle-subtract-before-you-add/SKILL.md
- invoked: only when the user types /principle-subtract-before-you-add
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-subtract-before-you-add (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-test-behavior-not-implementation

Apply when you write, change, or keep a test. Assert what the code's users can observe, so that the test fails when that behavior breaks and keeps passing when only the internals change.

- path: cursor/plugins/pstack/skills/principle-test-behavior-not-implementation/SKILL.md
- invoked: only when the user types /principle-test-behavior-not-implementation
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-test-behavior-not-implementation (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### principle-type-system-discipline

Apply when designing types, reviewing a function signature, or writing code in any statically-typed language. Make illegal states unrepresentable, brand semantic primitives, parse external data at boundaries, exhaust variants, derive from authoritative schemas.

- path: cursor/plugins/pstack/skills/principle-type-system-discipline/SKILL.md
- invoked: only when the user types /principle-type-system-discipline
- points to: /typescript-best-practices
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/principle-type-system-discipline (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### recall

Reconstruct your recent working context from your own chat history, live state, and the shared record (user reports, prior fixes, incidents), then hand back a tight current-state brief. Use for 'recall my work on X', 'catch me up', 'what have I been working on', 'where did I leave off', before starting or resuming work.

- path: cursor/plugins/pstack/skills/recall/SKILL.md
- invoked: only when the user types /recall
- points to: /automate-me, /poteto-mode, /unslop
- pointed to by: /poteto-help
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/recall (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### reflect

Mine the active transcript for durable learnings and route each to a concrete edit on an existing skill. Use when the user says reflect.

- path: cursor/plugins/pstack/skills/reflect/SKILL.md
- invoked: only when the user types /reflect
- pointed to by: /poteto-help
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/reflect (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### reframe

Teach the expert words for what the operator is building, borrow words from neighboring fields that solved the same problem, then rewrite their description with them. Use for /reframe.

- path: cursor/plugins/pstack/skills/reframe/SKILL.md
- invoked: only when the user types /reframe
- pointed to by: /poteto-help
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/reframe (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### setup-pstack

Configure which models pstack uses per role and at what reasoning budget. Detects your available models and writes an always-applied rule that overrides the skill defaults. Use for /setup-pstack, "configure pstack models", "pstack budget", or changing pstack's model choices.

- path: cursor/plugins/pstack/skills/setup-pstack/SKILL.md
- invoked: by the agent when the task matches the description, or /setup-pstack
- points to: /arena, /create-formal-verification-skill, /create-verification-skill, /poteto-mode
- pointed to by: /poteto-help, /poteto-mode
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/setup-pstack (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### sharpen

Make a task deeper, not bigger, then rewrite the prompt. Use for /sharpen.

- path: cursor/plugins/pstack/skills/sharpen/SKILL.md
- invoked: only when the user types /sharpen
- pointed to by: /poteto-help
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/sharpen (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### show-me-your-work

Keep a reviewable decision trail for long-running or unattended work: a TSV log with one row per decision (what, why, evidence, result). Local by default; commit it when a reviewer needs the trail to trust the result. Use for /show-me-your-work, autonomous or multi-phase runs, or work a human reviews after stepping away.

- path: cursor/plugins/pstack/skills/show-me-your-work/SKILL.md
- invoked: only when the user types /show-me-your-work
- files: references/decision-log-template.tsv, scripts/log.sh
- code it may run: scripts/log.sh
- points to: /poteto-mode, /unslop
- pointed to by: /figure-it-out, /poteto-help, /poteto-mode
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/show-me-your-work (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### statechart

Check a TLA+ model with TLC or a Lean 4 proof and draw it as Mermaid. Report shortest bug paths for TLA+, and plain-English lemma graphs, proof trees, gaps, failing steps, native code, and custom axioms for Lean 4. Use for /statechart.

- path: cursor/plugins/pstack/skills/statechart/SKILL.md
- invoked: only when the user types /statechart
- files: references/render.md, scripts/backends/cfg.ts, scripts/backends/mermaid.ts, scripts/backends/plain-text.ts, scripts/backends/report.ts, scripts/frontends/config.ts, scripts/frontends/dot.ts, scripts/frontends/marks.ts, scripts/frontends/messages.ts, scripts/frontends/spec.ts, scripts/frontends/trace.ts, scripts/frontends/value.ts, and 485 more
- code it may run: scripts/backends/cfg.ts, scripts/backends/mermaid.ts, scripts/backends/plain-text.ts, scripts/backends/report.ts, scripts/frontends/config.ts, scripts/frontends/dot.ts, scripts/frontends/marks.ts, scripts/frontends/messages.ts, and 42 more (plus 31 test files)
- pointed to by: /create-formal-verification-skill, /poteto-help
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/statechart (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### swarm

Fan out N parallel workers, drain them, and return one report. Use for /swarm, 'swarm this', or parallel coverage, races, gauntlets, and exploration.

- path: cursor/plugins/pstack/skills/swarm/SKILL.md
- invoked: only when the user types /swarm
- points to: /poteto-mode
- pointed to by: /poteto-help, /poteto-mode
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/swarm (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### tdd-pstack

Use only when the user explicitly asks for TDD, a failing test, or a regression test, OR when the bug has an obvious cheap local test target. Skip when the test path is unclear, expensive, integration-heavy, or not requested.

- path: cursor/plugins/pstack/skills/tdd-pstack/SKILL.md
- invoked: only when the user types /tdd-pstack
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/tdd (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### teach-pstack

Explain a body of work plainly so a person actually understands it. Runs the `how` and `why` skills and weaves what they find into one clear explanation. Use for 'teach me this', 'help me really understand X', 'explain this change or subsystem to me'.

- path: cursor/plugins/pstack/skills/teach-pstack/SKILL.md
- invoked: only when the user types /teach-pstack
- points to: /how, /unslop, /why
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/teach (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### technical-writing

Layered technical-writing standard: Diátaxis structure, Google developer style sentences, STE instruction rules, Global English syntax. Use for /technical-writing or when writing or reviewing docs, RFCs, readmes, PR descriptions, or commit messages.

- path: cursor/plugins/pstack/skills/technical-writing/SKILL.md
- invoked: only when the user types /technical-writing
- points to: /unslop
- pointed to by: /poteto-help, /poteto-mode
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/technical-writing (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### typescript-best-practices

TypeScript best practices. Use when reading or editing any .ts or .tsx file.

- path: cursor/plugins/pstack/skills/typescript-best-practices/SKILL.md
- invoked: only when the user types /typescript-best-practices
- files: references/patterns.md
- pointed to by: /poteto-help, /principle-type-system-discipline
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/typescript-best-practices (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### unslop

Cut AI tells from any writing.

- path: cursor/plugins/pstack/skills/unslop/SKILL.md
- invoked: only when the user types /unslop
- pointed to by: /automate-me, /blast-radius, /poteto-help, /poteto-mode, /recall, /show-me-your-work, /teach-pstack, /technical-writing
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/unslop (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### why

Use for 'why does X work this way', 'why we picked Y', design rationale, regressions, postmortems, or data-backed thresholds. Returns a cited read on decisions and tradeoffs. Use how for runtime behavior.

- path: cursor/plugins/pstack/skills/why/SKILL.md
- invoked: only when the user types /why
- pointed to by: /blast-radius, /no-comments, /poteto-help, /principle-fix-root-causes, /teach-pstack
- from: https://github.com/cursor/plugins/tree/main/pstack/skills/why (commit 7ec1994, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

## mattpocock/skills/engineering/

### code-review

Review the changes since a fixed point (commit, branch, tag, or merge-base) along two axes: Standards (does the code follow this repo's documented coding standards?) and Spec (does the code match what the originating issue/spec asked for?). Runs both reviews in parallel sub-agents and reports them side by side. Use when the user wants to review a branch, a PR, work-in-progress changes, or asks to "review since X".

- path: mattpocock/skills/engineering/code-review/SKILL.md
- invoked: by the agent when the task matches the description, or /code-review
- files: agents/openai.yaml
- points to: /setup-matt-pocock-skills
- pointed to by: /implement, /implement-spec, /tdd
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/code-review (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### codebase-design

Shared vocabulary for designing deep modules. Use when the user wants to design or improve a module's interface, find deepening opportunities, decide where a seam goes, make code more testable or AI-navigable, or when another skill needs the deep-module vocabulary.

- path: mattpocock/skills/engineering/codebase-design/SKILL.md
- invoked: by the agent when the task matches the description, or /codebase-design
- files: DEEPENING.md, DESIGN-IT-TWICE.md, agents/openai.yaml
- pointed to by: /improve-codebase-architecture, /tdd, /setup-ts-deep-modules
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/codebase-design (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### diagnosing-bugs

Diagnosis loop for hard bugs and performance regressions. Use when the user says "diagnose"/"debug this", or reports something broken/throwing/failing/slow.

- path: mattpocock/skills/engineering/diagnosing-bugs/SKILL.md
- invoked: by the agent when the task matches the description, or /diagnosing-bugs
- files: agents/openai.yaml, scripts/hitl-loop.template.sh
- code it may run: scripts/hitl-loop.template.sh
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/diagnosing-bugs (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### domain-modeling

Build and sharpen a project's domain model. Use when discussing codebase terminology, writing or editing a GLOSSARY.md, or recording or editing an ADR.

- path: mattpocock/skills/engineering/domain-modeling/SKILL.md
- invoked: by the agent when the task matches the description, or /domain-modeling
- files: ADR-FORMAT.md, GLOSSARY-FORMAT.md, agents/openai.yaml
- pointed to by: /grill-with-docs, /improve-codebase-architecture, /triage, /wayfinder
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/domain-modeling (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### grill-with-docs

A relentless interview to sharpen a plan or design, which also creates docs (ADR's and glossary) as we go.

- path: mattpocock/skills/engineering/grill-with-docs/SKILL.md
- invoked: only when the user types /grill-with-docs
- files: agents/openai.yaml
- points to: /domain-modeling, /grilling
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/grill-with-docs (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### implement

Implement a piece of work based on a spec or set of tickets.

- path: mattpocock/skills/engineering/implement/SKILL.md
- invoked: only when the user types /implement
- files: agents/openai.yaml
- points to: /code-review, /tdd
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/implement (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### implement-spec

Implement the result of /to-spec and /to-tickets in code.

- path: mattpocock/skills/engineering/implement-spec/SKILL.md
- invoked: only when the user types /implement-spec
- files: agents/openai.yaml
- points to: /code-review, /setup-matt-pocock-skills, /tdd
- pointed to by: /chief-of-staff
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/implement-spec (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### improve-codebase-architecture

Scan a codebase for deepening opportunities, present them as a visual HTML report, then grill through whichever one you pick.

- path: mattpocock/skills/engineering/improve-codebase-architecture/SKILL.md
- invoked: only when the user types /improve-codebase-architecture
- files: HTML-REPORT.md, agents/openai.yaml
- points to: /codebase-design, /domain-modeling, /grilling
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/improve-codebase-architecture (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### pr

Use when writing a PR body.

- path: mattpocock/skills/engineering/pr/SKILL.md
- invoked: by the agent when the task matches the description, or /pr
- files: CREDITS.md, agents/openai.yaml
- pointed to by: /setup-matt-pocock-skills
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/pr (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### prototype

Build a throwaway prototype to answer a design question. Use when the user wants to sanity-check whether a state model or logic feels right, or explore what a UI should look like.

- path: mattpocock/skills/engineering/prototype/SKILL.md
- invoked: by the agent when the task matches the description, or /prototype
- files: LOGIC.md, UI.md, agents/openai.yaml
- pointed to by: /wayfinder
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/prototype (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### research

Investigate a question against high-trust primary sources and capture the findings as a Markdown file in the repo. Use when the user wants a topic researched, docs or API facts gathered, or reading legwork delegated to a background agent.

- path: mattpocock/skills/engineering/research/SKILL.md
- invoked: by the agent when the task matches the description, or /research
- files: agents/openai.yaml
- pointed to by: /wayfinder
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/research (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### retro

Conduct a retrospective on a coding session.

- path: mattpocock/skills/engineering/retro/SKILL.md
- invoked: only when the user types /retro
- files: agents/openai.yaml
- points to: /writing-for-agents
- pointed to by: /chief-of-staff
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/retro (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### setup-matt-pocock-skills

Configure this repo for the engineering skills: set up its issue tracker, triage label vocabulary, and domain doc layout. Run once before first use of the other engineering skills.

- path: mattpocock/skills/engineering/setup-matt-pocock-skills/SKILL.md
- invoked: only when the user types /setup-matt-pocock-skills
- files: agents/openai.yaml, domain.md, issue-tracker-github.md, issue-tracker-gitlab.md, issue-tracker-local.md, triage-labels.md
- points to: /pr, /to-spec, /to-tickets, /triage
- pointed to by: /code-review, /implement-spec, /to-spec, /to-tickets, /triage, /wayfinder
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/setup-matt-pocock-skills (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### tdd

Test-driven development. Use when the user wants to build features or fix bugs test-first, mentions "red-green-refactor", or wants integration tests.

- path: mattpocock/skills/engineering/tdd/SKILL.md
- invoked: by the agent when the task matches the description, or /tdd
- files: agents/openai.yaml, mocking.md, tests.md
- points to: /code-review, /codebase-design
- pointed to by: /poteto-help, /implement, /implement-spec
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/tdd (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### to-spec

Turn the current conversation into a spec and publish it to the project issue tracker: no interview, just synthesis of what you've already discussed.

- path: mattpocock/skills/engineering/to-spec/SKILL.md
- invoked: only when the user types /to-spec
- files: agents/openai.yaml
- points to: /setup-matt-pocock-skills
- pointed to by: /setup-matt-pocock-skills, /chief-of-staff
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/to-spec (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### to-tickets

Break a plan, spec, or the current conversation into a set of tracer-bullet tickets, each declaring its blocking edges, published to the configured tracker (edges as text in one file per ticket locally, or native blocking links on a real tracker).

- path: mattpocock/skills/engineering/to-tickets/SKILL.md
- invoked: only when the user types /to-tickets
- files: agents/openai.yaml
- points to: /setup-matt-pocock-skills
- pointed to by: /setup-matt-pocock-skills, /chief-of-staff
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/to-tickets (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### triage

Move issues and external PRs through a state machine of triage roles, categorise, verify, grill if needed, and write agent-ready briefs.

- path: mattpocock/skills/engineering/triage/SKILL.md
- invoked: only when the user types /triage
- files: AGENT-BRIEF.md, OUT-OF-SCOPE.md, agents/openai.yaml
- points to: /domain-modeling, /setup-matt-pocock-skills, /grilling
- pointed to by: /setup-matt-pocock-skills
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/triage (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### wayfinder

Plan a huge chunk of work (more than one agent session can hold) as a shared map of decision tickets on your issue tracker, and resolve them one at a time until the way to the destination is clear.

- path: mattpocock/skills/engineering/wayfinder/SKILL.md
- invoked: only when the user types /wayfinder
- files: agents/openai.yaml
- points to: /domain-modeling, /prototype, /research, /setup-matt-pocock-skills, /grilling
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/wayfinder (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### wizard

Generate an interactive bash wizard that walks a human through steps only they can perform. Use when provisioning infrastructure, setting up credentials or CI secrets, walking an unfamiliar third-party dashboard, or running a one-off migration or cutover. Don't invoke this for steps the agent can perform itself.

- path: mattpocock/skills/engineering/wizard/SKILL.md
- invoked: by the agent when the task matches the description, or /wizard
- files: agents/openai.yaml, template.sh
- code it may run: template.sh
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/wizard (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

## mattpocock/skills/in-progress/

### chief-of-staff

Delegate the work to fresh subagents and remember what it taught you in a dated wiki, so the next session picks up the thread.

- path: mattpocock/skills/in-progress/chief-of-staff/SKILL.md
- invoked: only when the user types /chief-of-staff
- files: agents/openai.yaml
- points to: /implement-spec, /retro, /to-spec, /to-tickets, /writing-for-agents
- from: https://github.com/mattpocock/skills/tree/main/skills/in-progress/chief-of-staff (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### claude-handoff

Hand the current conversation off to a fresh background agent that picks up the work immediately.

- path: mattpocock/skills/in-progress/claude-handoff/SKILL.md
- invoked: only when the user types /claude-handoff
- files: agents/openai.yaml
- from: https://github.com/mattpocock/skills/tree/main/skills/in-progress/claude-handoff (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### loop-me

Grill me about specs for the workflows I want to build, within this workspace.

- path: mattpocock/skills/in-progress/loop-me/SKILL.md
- invoked: only when the user types /loop-me
- files: agents/openai.yaml
- points to: /grilling
- from: https://github.com/mattpocock/skills/tree/main/skills/in-progress/loop-me (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### perfect-docs

The target state for a library's documentation site: quick starts, Learn, Guides and Reference, one home per fact, concepts taught in learning-graph order, every code example checked against the source, every export covered, rigorous cross-links, redirects for every moved URL. Use when writing, restructuring or auditing a docs site, deciding where a piece of documentation belongs, or adding a check that keeps docs true to the code.

- path: mattpocock/skills/in-progress/perfect-docs/SKILL.md
- invoked: by the agent when the task matches the description, or /perfect-docs
- files: agents/openai.yaml, examples.md, guides.md, learn.md, links.md, reference.md, style.md
- from: https://github.com/mattpocock/skills/tree/main/skills/in-progress/perfect-docs (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### setup-ts-deep-modules

Wire dependency-cruiser into a TypeScript repo so each package is a deep module, with implementation hidden in subfolders and reachable only through its entry-point files. User-invoked.

- path: mattpocock/skills/in-progress/setup-ts-deep-modules/SKILL.md
- invoked: only when the user types /setup-ts-deep-modules
- files: agents/openai.yaml, dependency-cruiser.config.cjs
- code it may run: dependency-cruiser.config.cjs
- points to: /codebase-design
- from: https://github.com/mattpocock/skills/tree/main/skills/in-progress/setup-ts-deep-modules (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### software-factory

Shared language for designing a software factory: the tasks it runs and the services it plugs into.

- path: mattpocock/skills/in-progress/software-factory/SKILL.md
- invoked: only when the user types /software-factory
- files: EXAMPLE-TASKS.md, GIT-HOSTS.md, OBSERVABILITY-PLATFORMS.md, RUNNERS.md, TICKET-TRACKERS.md
- from: https://github.com/mattpocock/skills/tree/main/skills/in-progress/software-factory (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### writing-beats

Writing, exploit; assemble raw material into a journey of beats, grounding each term before a beat leans on it.

- path: mattpocock/skills/in-progress/writing-beats/SKILL.md
- invoked: only when the user types /writing-beats
- files: agents/openai.yaml
- from: https://github.com/mattpocock/skills/tree/main/skills/in-progress/writing-beats (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### writing-fragments

Writing, explore: mine raw fragments, no structure yet.

- path: mattpocock/skills/in-progress/writing-fragments/SKILL.md
- invoked: only when the user types /writing-fragments
- files: agents/openai.yaml
- from: https://github.com/mattpocock/skills/tree/main/skills/in-progress/writing-fragments (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### writing-shape

Writing, exploit: shape raw material into an article, paragraph by paragraph.

- path: mattpocock/skills/in-progress/writing-shape/SKILL.md
- invoked: only when the user types /writing-shape
- files: agents/openai.yaml
- from: https://github.com/mattpocock/skills/tree/main/skills/in-progress/writing-shape (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

## mattpocock/skills/misc/

### git-guardrails-claude-code

Set up Claude Code hooks to block dangerous git commands (push, reset --hard, clean, branch -D, etc.) before they execute. Use when user wants to prevent destructive git operations, add git safety hooks, or block git push/reset in Claude Code.

- path: mattpocock/skills/misc/git-guardrails-claude-code/SKILL.md
- invoked: by the agent when the task matches the description, or /git-guardrails-claude-code
- files: agents/openai.yaml, scripts/block-dangerous-git.sh
- code it may run: scripts/block-dangerous-git.sh
- from: https://github.com/mattpocock/skills/tree/main/skills/misc/git-guardrails-claude-code (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### migrate-to-shoehorn

Migrate test files from `as` type assertions to @total-typescript/shoehorn. Use when user mentions shoehorn, wants to replace `as` in tests, or needs partial test data.

- path: mattpocock/skills/misc/migrate-to-shoehorn/SKILL.md
- invoked: by the agent when the task matches the description, or /migrate-to-shoehorn
- files: agents/openai.yaml
- from: https://github.com/mattpocock/skills/tree/main/skills/misc/migrate-to-shoehorn (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### scaffold-exercises

Create exercise directory structures with sections, problems, solutions, and explainers that pass linting. Use when user wants to scaffold exercises, create exercise stubs, or set up a new course section.

- path: mattpocock/skills/misc/scaffold-exercises/SKILL.md
- invoked: by the agent when the task matches the description, or /scaffold-exercises
- files: agents/openai.yaml
- from: https://github.com/mattpocock/skills/tree/main/skills/misc/scaffold-exercises (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

## mattpocock/skills/productivity/

### grill-me

A relentless interview to sharpen a plan or design.

- path: mattpocock/skills/productivity/grill-me/SKILL.md
- invoked: only when the user types /grill-me
- files: agents/openai.yaml
- points to: /grilling
- from: https://github.com/mattpocock/skills/tree/main/skills/productivity/grill-me (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: test

### grilling

Grill the user relentlessly about a plan, decision, or idea. Use when the user wants to stress-test their thinking, or uses any 'grill' trigger phrases.

- path: mattpocock/skills/productivity/grilling/SKILL.md
- invoked: by the agent when the task matches the description, or /grilling
- files: agents/openai.yaml
- pointed to by: /grill-with-docs, /improve-codebase-architecture, /triage, /wayfinder, /loop-me, /grill-me
- from: https://github.com/mattpocock/skills/tree/main/skills/productivity/grilling (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: test

### handoff

Compact the current conversation into a handoff document for another agent to pick up.

- path: mattpocock/skills/productivity/handoff/SKILL.md
- invoked: only when the user types /handoff
- files: agents/openai.yaml
- from: https://github.com/mattpocock/skills/tree/main/skills/productivity/handoff (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### teach

Teach the user a new skill or concept, within this workspace.

- path: mattpocock/skills/productivity/teach/SKILL.md
- invoked: only when the user types /teach
- files: LEARNING-RECORD-FORMAT.md, MISSION-FORMAT.md, RESOURCES-FORMAT.md, agents/openai.yaml
- pointed to by: /poteto-help
- from: https://github.com/mattpocock/skills/tree/main/skills/productivity/teach (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### to-questionnaire

Turn a decision you can't fully answer into a questionnaire for someone else to fill in.

- path: mattpocock/skills/productivity/to-questionnaire/SKILL.md
- invoked: only when the user types /to-questionnaire
- files: agents/openai.yaml
- from: https://github.com/mattpocock/skills/tree/main/skills/productivity/to-questionnaire (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### wait-what

Stop. That last message did not land: re-pitch it.

- path: mattpocock/skills/productivity/wait-what/SKILL.md
- invoked: only when the user types /wait-what
- files: agents/openai.yaml
- from: https://github.com/mattpocock/skills/tree/main/skills/productivity/wait-what (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### writing-for-agents

Writing documents for agents. Use when creating or editing skills, or modifying AGENTS.md or CLAUDE.md.

- path: mattpocock/skills/productivity/writing-for-agents/SKILL.md
- invoked: by the agent when the task matches the description, or /writing-for-agents
- files: SKILL-MECHANICS.md, agents/openai.yaml
- pointed to by: /retro, /chief-of-staff
- from: https://github.com/mattpocock/skills/tree/main/skills/productivity/writing-for-agents (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none
