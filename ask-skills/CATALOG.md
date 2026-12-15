# Skill catalog

Written by the `skills` tool. Do not edit: it is rewritten whenever the library changes.
Library: /Users/anikt.kumar/agent-skills  ·  42 skills  ·  updated 2026-12-15
Each skill is at <library>/<path>/SKILL.md. Read it before saying what the skill does: this is a summary.

## top level

### ask-skills

Explains the skills in the user's personal skill library (~/agent-skills). Which skill fits a task, how a given skill works step by step, what a skill will do or run, what skills they have or added lately, and how skills chain into a flow. Use this whenever the user asks which skill to use, what a skill does, how it works, what it needs, whether it is safe, what skills exist, or says "explain this skill", "ask skills" or "which one should I use", even about a skill not active in this project.

- path: ask-skills/SKILL.md
- invoked: by the agent when the task matches the description, or /ask-skills
- files: FLOWS.md
- points to: /skill-writer, /ask-matt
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
- points to: /code-review
- pointed to by: /ask-skills
- added: 2026-12-15
- used in projects: none

## mattpocock/skills/engineering/

### ask-matt

Ask which skill or flow fits your situation. A router over the skills in this repo.

- path: mattpocock/skills/engineering/ask-matt/SKILL.md
- invoked: only when the user types /ask-matt
- files: PHASE-BOUNDARIES.md, agents/openai.yaml
- points to: /code-review, /codebase-design, /diagnosing-bugs, /domain-modeling, /grill-with-docs, /implement, /implement-spec, /improve-codebase-architecture, /pr, /prototype, /research, /retro, /setup-matt-pocock-skills, /tdd, /to-spec, /to-tickets, /triage, /wayfinder, /wizard, /grill-me, /grilling, /handoff, /teach, /to-questionnaire, /wait-what, /writing-for-agents
- pointed to by: /ask-skills
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/ask-matt (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### code-review

Review the changes since a fixed point (commit, branch, tag, or merge-base) along two axes: Standards (does the code follow this repo's documented coding standards?) and Spec (does the code match what the originating issue/spec asked for?). Runs both reviews in parallel sub-agents and reports them side by side. Use when the user wants to review a branch, a PR, work-in-progress changes, or asks to "review since X".

- path: mattpocock/skills/engineering/code-review/SKILL.md
- invoked: by the agent when the task matches the description, or /code-review
- files: agents/openai.yaml
- points to: /setup-matt-pocock-skills
- pointed to by: /skill-writer, /ask-matt, /implement, /implement-spec, /tdd
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/code-review (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### codebase-design

Shared vocabulary for designing deep modules. Use when the user wants to design or improve a module's interface, find deepening opportunities, decide where a seam goes, make code more testable or AI-navigable, or when another skill needs the deep-module vocabulary.

- path: mattpocock/skills/engineering/codebase-design/SKILL.md
- invoked: by the agent when the task matches the description, or /codebase-design
- files: DEEPENING.md, DESIGN-IT-TWICE.md, agents/openai.yaml
- pointed to by: /ask-matt, /improve-codebase-architecture, /tdd, /setup-ts-deep-modules
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/codebase-design (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### diagnosing-bugs

Diagnosis loop for hard bugs and performance regressions. Use when the user says "diagnose"/"debug this", or reports something broken/throwing/failing/slow.

- path: mattpocock/skills/engineering/diagnosing-bugs/SKILL.md
- invoked: by the agent when the task matches the description, or /diagnosing-bugs
- files: agents/openai.yaml, scripts/hitl-loop.template.sh
- runs scripts: scripts/hitl-loop.template.sh
- pointed to by: /ask-matt
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/diagnosing-bugs (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### domain-modeling

Build and sharpen a project's domain model. Use when discussing codebase terminology, writing or editing a GLOSSARY.md, or recording or editing an ADR.

- path: mattpocock/skills/engineering/domain-modeling/SKILL.md
- invoked: by the agent when the task matches the description, or /domain-modeling
- files: ADR-FORMAT.md, GLOSSARY-FORMAT.md, agents/openai.yaml
- pointed to by: /ask-matt, /grill-with-docs, /improve-codebase-architecture, /triage, /wayfinder
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/domain-modeling (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### grill-with-docs

A relentless interview to sharpen a plan or design, which also creates docs (ADR's and glossary) as we go.

- path: mattpocock/skills/engineering/grill-with-docs/SKILL.md
- invoked: only when the user types /grill-with-docs
- files: agents/openai.yaml
- points to: /domain-modeling, /grilling
- pointed to by: /ask-matt
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/grill-with-docs (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### implement

Implement a piece of work based on a spec or set of tickets.

- path: mattpocock/skills/engineering/implement/SKILL.md
- invoked: only when the user types /implement
- files: agents/openai.yaml
- points to: /code-review, /tdd
- pointed to by: /ask-matt
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/implement (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### implement-spec

Implement the result of /to-spec and /to-tickets in code.

- path: mattpocock/skills/engineering/implement-spec/SKILL.md
- invoked: only when the user types /implement-spec
- files: agents/openai.yaml
- points to: /code-review, /setup-matt-pocock-skills, /tdd
- pointed to by: /ask-matt, /chief-of-staff
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/implement-spec (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### improve-codebase-architecture

Scan a codebase for deepening opportunities, present them as a visual HTML report, then grill through whichever one you pick.

- path: mattpocock/skills/engineering/improve-codebase-architecture/SKILL.md
- invoked: only when the user types /improve-codebase-architecture
- files: HTML-REPORT.md, agents/openai.yaml
- points to: /codebase-design, /domain-modeling, /grilling
- pointed to by: /ask-matt
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/improve-codebase-architecture (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### pr

Use when writing a PR body.

- path: mattpocock/skills/engineering/pr/SKILL.md
- invoked: by the agent when the task matches the description, or /pr
- files: CREDITS.md, agents/openai.yaml
- pointed to by: /ask-matt, /setup-matt-pocock-skills
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/pr (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### prototype

Build a throwaway prototype to answer a design question. Use when the user wants to sanity-check whether a state model or logic feels right, or explore what a UI should look like.

- path: mattpocock/skills/engineering/prototype/SKILL.md
- invoked: by the agent when the task matches the description, or /prototype
- files: LOGIC.md, UI.md, agents/openai.yaml
- pointed to by: /ask-matt, /wayfinder
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/prototype (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### research

Investigate a question against high-trust primary sources and capture the findings as a Markdown file in the repo. Use when the user wants a topic researched, docs or API facts gathered, or reading legwork delegated to a background agent.

- path: mattpocock/skills/engineering/research/SKILL.md
- invoked: by the agent when the task matches the description, or /research
- files: agents/openai.yaml
- pointed to by: /ask-matt, /wayfinder
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/research (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### retro

Conduct a retrospective on a coding session.

- path: mattpocock/skills/engineering/retro/SKILL.md
- invoked: only when the user types /retro
- files: agents/openai.yaml
- points to: /writing-for-agents
- pointed to by: /ask-matt, /chief-of-staff
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/retro (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### setup-matt-pocock-skills

Configure this repo for the engineering skills: set up its issue tracker, triage label vocabulary, and domain doc layout. Run once before first use of the other engineering skills.

- path: mattpocock/skills/engineering/setup-matt-pocock-skills/SKILL.md
- invoked: only when the user types /setup-matt-pocock-skills
- files: agents/openai.yaml, domain.md, issue-tracker-github.md, issue-tracker-gitlab.md, issue-tracker-local.md, triage-labels.md
- points to: /pr, /to-spec, /to-tickets, /triage
- pointed to by: /ask-matt, /code-review, /implement-spec, /to-spec, /to-tickets, /triage, /wayfinder
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/setup-matt-pocock-skills (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### tdd

Test-driven development. Use when the user wants to build features or fix bugs test-first, mentions "red-green-refactor", or wants integration tests.

- path: mattpocock/skills/engineering/tdd/SKILL.md
- invoked: by the agent when the task matches the description, or /tdd
- files: agents/openai.yaml, mocking.md, tests.md
- points to: /code-review, /codebase-design
- pointed to by: /ask-matt, /implement, /implement-spec
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/tdd (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### to-spec

Turn the current conversation into a spec and publish it to the project issue tracker: no interview, just synthesis of what you've already discussed.

- path: mattpocock/skills/engineering/to-spec/SKILL.md
- invoked: only when the user types /to-spec
- files: agents/openai.yaml
- points to: /setup-matt-pocock-skills
- pointed to by: /ask-matt, /setup-matt-pocock-skills, /chief-of-staff
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/to-spec (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### to-tickets

Break a plan, spec, or the current conversation into a set of tracer-bullet tickets, each declaring its blocking edges, published to the configured tracker (edges as text in one file per ticket locally, or native blocking links on a real tracker).

- path: mattpocock/skills/engineering/to-tickets/SKILL.md
- invoked: only when the user types /to-tickets
- files: agents/openai.yaml
- points to: /setup-matt-pocock-skills
- pointed to by: /ask-matt, /setup-matt-pocock-skills, /chief-of-staff
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/to-tickets (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### triage

Move issues and external PRs through a state machine of triage roles, categorise, verify, grill if needed, and write agent-ready briefs.

- path: mattpocock/skills/engineering/triage/SKILL.md
- invoked: only when the user types /triage
- files: AGENT-BRIEF.md, OUT-OF-SCOPE.md, agents/openai.yaml
- points to: /domain-modeling, /setup-matt-pocock-skills, /grilling
- pointed to by: /ask-matt, /setup-matt-pocock-skills
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/triage (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### wayfinder

Plan a huge chunk of work (more than one agent session can hold) as a shared map of decision tickets on your issue tracker, and resolve them one at a time until the way to the destination is clear.

- path: mattpocock/skills/engineering/wayfinder/SKILL.md
- invoked: only when the user types /wayfinder
- files: agents/openai.yaml
- points to: /domain-modeling, /prototype, /research, /setup-matt-pocock-skills, /grilling
- pointed to by: /ask-matt
- from: https://github.com/mattpocock/skills/tree/main/skills/engineering/wayfinder (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### wizard

Generate an interactive bash wizard that walks a human through steps only they can perform. Use when provisioning infrastructure, setting up credentials or CI secrets, walking an unfamiliar third-party dashboard, or running a one-off migration or cutover. Don't invoke this for steps the agent can perform itself.

- path: mattpocock/skills/engineering/wizard/SKILL.md
- invoked: by the agent when the task matches the description, or /wizard
- files: agents/openai.yaml, template.sh
- runs scripts: template.sh
- pointed to by: /ask-matt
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
- runs scripts: dependency-cruiser.config.cjs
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
- runs scripts: scripts/block-dangerous-git.sh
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
- pointed to by: /ask-matt
- from: https://github.com/mattpocock/skills/tree/main/skills/productivity/grill-me (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: test

### grilling

Grill the user relentlessly about a plan, decision, or idea. Use when the user wants to stress-test their thinking, or uses any 'grill' trigger phrases.

- path: mattpocock/skills/productivity/grilling/SKILL.md
- invoked: by the agent when the task matches the description, or /grilling
- files: agents/openai.yaml
- pointed to by: /ask-matt, /grill-with-docs, /improve-codebase-architecture, /triage, /wayfinder, /loop-me, /grill-me
- from: https://github.com/mattpocock/skills/tree/main/skills/productivity/grilling (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: test

### handoff

Compact the current conversation into a handoff document for another agent to pick up.

- path: mattpocock/skills/productivity/handoff/SKILL.md
- invoked: only when the user types /handoff
- files: agents/openai.yaml
- pointed to by: /ask-matt
- from: https://github.com/mattpocock/skills/tree/main/skills/productivity/handoff (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### teach

Teach the user a new skill or concept, within this workspace.

- path: mattpocock/skills/productivity/teach/SKILL.md
- invoked: only when the user types /teach
- files: LEARNING-RECORD-FORMAT.md, MISSION-FORMAT.md, RESOURCES-FORMAT.md, agents/openai.yaml
- pointed to by: /ask-matt
- from: https://github.com/mattpocock/skills/tree/main/skills/productivity/teach (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### to-questionnaire

Turn a decision you can't fully answer into a questionnaire for someone else to fill in.

- path: mattpocock/skills/productivity/to-questionnaire/SKILL.md
- invoked: only when the user types /to-questionnaire
- files: agents/openai.yaml
- pointed to by: /ask-matt
- from: https://github.com/mattpocock/skills/tree/main/skills/productivity/to-questionnaire (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### wait-what

Stop. That last message did not land: re-pitch it.

- path: mattpocock/skills/productivity/wait-what/SKILL.md
- invoked: only when the user types /wait-what
- files: agents/openai.yaml
- pointed to by: /ask-matt
- from: https://github.com/mattpocock/skills/tree/main/skills/productivity/wait-what (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none

### writing-for-agents

Writing documents for agents. Use when creating or editing skills, or modifying AGENTS.md or CLAUDE.md.

- path: mattpocock/skills/productivity/writing-for-agents/SKILL.md
- invoked: by the agent when the task matches the description, or /writing-for-agents
- files: SKILL-MECHANICS.md, agents/openai.yaml
- pointed to by: /ask-matt, /retro, /chief-of-staff
- from: https://github.com/mattpocock/skills/tree/main/skills/productivity/writing-for-agents (commit 665a2d0, imported 2026-12-15)
- added: 2026-12-15
- used in projects: none
