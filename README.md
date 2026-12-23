# Philosophy Lab

`philosophy-lab` is a small, interactive laboratory for presenting philosophical arguments, paradoxes, thought experiments, distinctions, objections, replies, and viewpoints.

The repository deliberately focuses on **local philosophical objects** rather than comprehensive worldviews or formal proof systems:

- `philosophy-lab`: understand and manipulate a particular idea.
- `worldview-lab`: explore how positions fit into broader systems of belief.
- `truth-core`: formalize propositions and machine-checkable reasoning where useful.

## What is implemented

- **Argument**: reject premises of a classical syllogism and see whether the conclusion remains supported by that argument.
- **Problems**: 18 classic problems, among them free will, Frankfurt cases, trolley variants, the experience machine, the Euthyphro dilemma, the problem of evil, Gettier-style epistemic luck, brains in vats, the Chinese room, Mary's room, teletransportation, the Ship of Theseus, the sorites paradox, the prisoner's dilemma and the veil of ignorance. Each answer shows a commitment and a difficulty instead of a score.

The address holds what a visitor selected, and each problem includes a reference link for further reading.

## Design direction

The primary unit is an **exhibit**. An exhibit may use whichever presentation best clarifies its subject: an argument tree, premise toggles, objection/reply branches, alternative viewpoints, a paradox diagram, a thought experiment, or another small interaction.

Repeated structures may become shared primitives, but the project should not invent a universal philosophy schema. The `ChoiceExhibit` structure is intentionally limited to problems that genuinely fit a compact question-and-positions interaction.

## Technical direction

The site is a static Next.js export with React, Tailwind 4 and [`@moritzbrantner/ui`](https://github.com/moritzbrantner/ui), like the other labs. Run `bun install` and `bun run dev`, and `bun run verify` for all checks.

See `ROADMAP.md`, `CONTEXT.md`, and `AGENTS.md` for continuation guidance.
