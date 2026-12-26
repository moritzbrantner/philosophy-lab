# Philosophy Lab context

## Mission

Philosophy Lab experiments with ways to make small philosophical ideas inspectable and interactive. The repository is for arguments, paradoxes, thought experiments, distinctions, objections/replies, and side-by-side viewpoints.

## Boundary with related repositories

- `philosophy-lab`: local idea and presentation experiments.
- `worldview-lab`: larger belief systems, compatibility, implications, and worldview-level structure.
- `truth-core`: formal propositions and machine-checkable reasoning.

A successful pattern may move downstream, but Philosophy Lab does not need to share a universal schema with either repository.

## Current architecture

The site in `web/` is a static Next.js export with React, Tailwind 4 and `@moritzbrantner/ui`, the stack shared by all labs. State and content live in `web/lib/` without React. Bun installs, builds and runs the unit tests, and Playwright runs the browser tests.

Two deliberately narrow reusable primitives now exist:

- `ArgumentDefinition` contains claims and explicit premise dependencies for a conclusion. It demonstrates premise toggles and the distinction between "supported by this argument" and "true".
- `ChoiceExhibit` supports thought experiments whose useful interaction is a compact question with two to four recognizable positions. Each option explains a commitment and a pressure point. It is not a universal philosophy schema and should not absorb exhibits that need a different representation.

## Current exhibits

The argument page uses the classical Socrates syllogism. Visitors can accept or reject each premise and see whether the conclusion remains supported by that argument.

The classic-problems collection contains 18 interactive choice exhibits across free will and responsibility, ethics, knowledge and skepticism, mind and consciousness, identity and vagueness, and justice and decision theory. Named cases include Frankfurt cases, trolley variants, Gettier-style epistemic luck, the Chinese room, Mary's room, the Ship of Theseus, the sorites paradox, the prisoner's dilemma, and the veil of ignorance. Each exhibit links to a reference source and explains the technical terms its text uses, from one list in `web/lib/exhibit-data/terms.ts`.

The topic, problem, answer and rejected premises are in the address, so a visitor can share them. The last answer to each problem is also kept in the browser's local storage (`web/lib/answers.ts`), where the visitor sees all of them in one list and can clear them. The list does not judge whether the answers fit together, because the content does not say so.

## Infrastructure

- Bun is pinned in `package.json` and verified by environment-v1.
- `.coding-tooling.json` defines fast/full/integration validation tiers.
- GitHub validation delegates to a SHA-pinned `coding-tooling` action.
- Renovate inherits the shared `coding-agent-conventions` policy.
- GitHub Pages publishes the static artifact from `main`.
- The devcontainer provisions the same Bun version used by CI.
