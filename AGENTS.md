# AGENTS.md

## Purpose

`philosophy-lab` is an exhibit-driven laboratory for small philosophical arguments, paradoxes, thought experiments, distinctions, objections, replies, and viewpoints.

It is intentionally narrower than `worldview-lab` and less formal than `truth-core`.

## Product boundaries

- Prefer one understandable philosophical object per exhibit.
- Do not invent a universal philosophy ontology before repeated exhibits demand a shared abstraction.
- Treat an argument's internal support relation separately from the truth of its premises or conclusion.
- Present competing viewpoints and objections fairly; the UI may explain an argument without endorsing it.
- Keep exhibit-specific presentation structures local until at least several exhibits benefit from the same primitive.
- Use `ChoiceExhibit` only for problems that naturally fit a compact question with two to four positions, commitments, and pressure points. Do not force diagrammatic, sequential, quantitative, or graph-shaped problems into it.
- Link or cite sources when an exhibit makes historical, textual, or attribution claims.
- Do not move comprehensive worldview modeling into this repository.
- Do not move formal proof obligations into this repository when `truth-core` is the natural owner.

## Engineering boundaries

- Browser code is TypeScript.
- The site uses the stack shared by all labs: Next.js static export, React, Tailwind 4 and `@moritzbrantner/ui`. Take components and theme tokens from `ui` before writing new ones.
- Modules in `web/lib/` hold state and content. They do not import React.
- State transitions and content contracts should be deterministic and testable without a browser where practical.
- Accessibility is part of the exhibit contract: semantic structure, keyboard operation, visible focus, and textual state must survive presentation experiments.
- Avoid hidden global state. Durable non-sensitive exhibit state that is meaningful to share should remain URL-addressable.
- Prefer small modules with explicit data flow over framework-shaped abstractions.

## UI conventions

- **UI-004 localization** is still open: the site is English only. Keep new copy in `web/lib/exhibit-data/` so that `en`, `de` and `es` stay tractable.
- **UI-006 shareable state** applies: the topic, the problem, the answer and the rejected premises are in the address. `web/lib/selection.ts` owns that format. Old links must keep working.

## Commands

```bash
bun run dev
bun run format:check
bun run lint
bun run typecheck
bun run test:unit
bun run test:integration
bun run build
bun run verify
```

## Validation workflow

The repository owns its validation capabilities in `.coding-tooling.json`. GitHub Actions prepares the pinned repository environment, verifies the environment fingerprint, checks conformance and deterministic findings, and then runs the `fast` tier through the SHA-pinned `coding-tooling` action.

Do focused checks while iterating, then run `bun run verify` before considering a change complete.

`test:unit` includes property tests with a fixed seed. `test:integration` runs Playwright on a built site, including journeys that `web/test/journeys/` plans from a state machine of the site. Update that model by hand when a page changes; it must not import from the site. `build` fails when a page downloads more than the limits in `web/scripts/check-size.ts`.

## Durable context

Update `CONTEXT.md` when architecture or repository boundaries change. Update `ROADMAP.md` when the near-term implementation horizon changes. Keep speculative future ideas out of agent instructions until they affect the next implementation batch.

## Shared conventions

`conventions.json` selects this repository's modules from
[`coding-agent-conventions`](https://github.com/moritzbrantner/coding-agent-conventions).
No copy is kept here: read the current rules that cover your change at the source,
or list them with `coding-tooling conventions resolve`. This file wins where they
conflict.
