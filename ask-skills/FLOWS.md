# Flows

Paths through several skills. The ask-skills skill reads this first when asked how skills
fit together, and adds a flow here only when the user agrees. The `skills` menu warns when
a flow names a skill that is no longer in the library, and renaming a skill updates it here.

Format of each flow:

```
## <name>: <when to use it, in one line>

1. /<skill>: <what it does in this flow>. Move on when <…>.
2. /<skill>: <…>
```

The flows below for the mattpocock skills are adapted from their `ask-matt` router
(github.com/mattpocock/skills, commit 665a2d0, 2026-12-15). Read each skill before relying on
a step: the skills are the source of truth, this is the route between them.

## build: an idea, to shipped code

1. /grill-with-docs: an interview that sharpens the idea, keeping terms in `GLOSSARY.md` and
   decisions as ADRs. With no repository to write into, use /grill-me instead. Move on when
   no question is left open.
2. If a question needs running code to answer (state, business logic, a UI to see):
   /handoff out, /prototype to answer it with throwaway code, /handoff back with the answer.
3. More than one session of work? /to-spec, then /to-tickets (each ticket says what blocks
   it). Then either /implement one ticket at a time, with /clear between tickets, or
   /implement-spec to run all ready tickets in parallel on one integration branch.
   One session of work: /implement right away.
   Either way the code is written with /tdd and checked with /code-review; /pr writes the
   pull request body.
4. /retro: look back and improve the environment (checks, coding standards, steering files),
   not the code. Run it in the same session, before clearing.

Keep steps 1 to 3 in one context window until the tickets exist; compact only between phases.

## fix: something is broken and hard to pin down

1. /diagnosing-bugs: build one command that reproduces the bug first, then find the cause and
   fix it with a regression test.
2. /retro: what would have prevented it.
3. If there was no good place to test it: /improve-codebase-architecture.

## incoming: bug reports and requests are piling up

1. /triage: move each issue through triage until it is ready for an agent. Only for issues
   you did not write: tickets from /to-tickets are ready already.
2. /implement: build a ready issue.

## big: a new project or a feature too large to see the way through

1. /wayfinder: chart the open decisions as tickets and settle them one at a time. It decides;
   it does not build.
2. /to-spec, /to-tickets, /implement: as in "build" step 3, once the way is clear.

## upkeep: making the codebase easier for agents

1. /improve-codebase-architecture: find places to deepen modules; pick one.
2. /codebase-design: shape that module.
3. /grill-with-docs: take it into the "build" flow.

## between phases: what to do with the context

Ask in order; the first yes wins. Continue (the next phase needs this context, and it fits) ·
/clear (nothing here matters next) · /handoff (moving to another agent, folder or person) ·
a subagent (it can run unattended) · otherwise /compact, saying what the next phase needs.

## once: before the first engineering flow in a repository

1. /setup-matt-pocock-skills: set up the issue tracker, triage labels and doc layout the
   engineering skills expect.
