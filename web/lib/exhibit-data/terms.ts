import type { ChoiceExhibit } from "../choice-exhibit.ts";

/** The terms that the text of a problem uses, in the order of the list below. */
export function termsOf({ title, question, setup, options }: ChoiceExhibit): readonly Term[] {
  const text = [title, question, setup, ...options.flatMap(Object.values)].join("\n");
  return terms.filter((term) => term.pattern.test(text));
}

/** A technical term, how it appears in the problems, and what it means there. */
export type Term = {
  readonly name: string;
  readonly pattern: RegExp;
  readonly meaning: string;
};

export const terms: readonly Term[] = [
  {
    name: "determinism",
    pattern: /\bdeterminism\b/i,
    meaning:
      "Every event follows from the earlier state of the world together with the laws of nature.",
  },
  {
    name: "compatibilism",
    pattern: /\bcompatibilis[mt]/i,
    meaning: "The view that there can be free will even if determinism is true.",
  },
  {
    name: "incompatibilism",
    pattern: /\bincompatibilis[mt]/i,
    meaning: "The view that there can be no free will if determinism is true.",
  },
  {
    name: "reasons-responsive",
    pattern: /\breasons-responsive\b/i,
    meaning: "Able to recognize reasons, and to act differently if the reasons were different.",
  },
  {
    name: "sourcehood",
    pattern: /\bsourcehood\b/i,
    meaning: "Being the source of one's own action, in the way responsibility needs.",
  },
  {
    name: "desert-based",
    pattern: /\bdesert-based\b/i,
    meaning: "Resting on what a person deserves, not on the useful effects of praise or blame.",
  },
  {
    name: "flickers of freedom",
    pattern: /\bflickers of freedom\b/i,
    meaning:
      "Small alternatives that Jones may still have, such as starting to choose otherwise before Black steps in.",
  },
  {
    name: "aggregate",
    pattern: /\baggregate\b/i,
    meaning: "Added up over everyone affected.",
  },
  {
    name: "means and side effect",
    pattern: /\bmeans\/side-effect\b/i,
    meaning:
      "The difference between harm used to reach a goal and harm that is foreseen but not used.",
  },
  {
    name: "hedonism",
    pattern: /\bhedonism\b/i,
    meaning: "The view that only pleasure and pain make a life go well or badly.",
  },
  {
    name: "divine-command account",
    pattern: /\bdivine-command\b/i,
    meaning: "The view that acts are right or wrong because God commands or forbids them.",
  },
  {
    name: "gratuitous suffering",
    pattern: /\bgratuitous suffering\b/i,
    meaning: "Suffering that serves no good that would justify it.",
  },
  {
    name: "soul-making",
    pattern: /\bsoul-making\b/i,
    meaning: "The idea that facing hardship lets people develop their character.",
  },
  {
    name: "epistemic luck",
    pattern: /\bepistemic luck\b/i,
    meaning: "Being right by accident, given the evidence one has.",
  },
  {
    name: "defeater",
    pattern: /\bdefeaters?\b/i,
    meaning: "Something that undermines a justification one would otherwise have.",
  },
  {
    name: "fallible knowledge",
    pattern: /\bfallible\b/i,
    meaning: "Knowledge from evidence that does not rule out every possible error.",
  },
  {
    name: "entitlement",
    pattern: /\bentitlement\b/i,
    meaning: "A right to rely on a belief without first having to prove it.",
  },
  {
    name: "externalist theories of meaning",
    pattern: /\bexternalist theories of meaning\b/i,
    meaning: "Theories on which the meaning of words depends partly on the speaker's surroundings.",
  },
  {
    name: "syntax",
    pattern: /\bsynta(x|ctic)\b/i,
    meaning: "The form of symbols and the rules for arranging them, apart from what they mean.",
  },
  {
    name: "semantics",
    pattern: /\bsemantics\b|\bsemantic understanding\b/i,
    meaning: "What symbols mean.",
  },
  {
    name: "physicalism",
    pattern: /\bphysicalism\b/i,
    meaning: "The view that everything that exists is physical.",
  },
  {
    name: "phenomenal",
    pattern: /\bphenomenal\b/i,
    meaning: "Concerning what an experience is like for the one who has it.",
  },
  {
    name: "propositional knowledge",
    pattern: /\bpropositional\b/i,
    meaning: "Knowing that something is the case, unlike knowing how to do something.",
  },
  {
    name: "acquaintance",
    pattern: /\bacquaintance\b/i,
    meaning: "Knowing something by experiencing it directly.",
  },
  {
    name: "numerical identity",
    pattern: /\bnumerical identity\b/i,
    meaning: "Being one and the same thing, not just exactly alike.",
  },
  {
    name: "psychological continuity",
    pattern: /\bpsychological continuity\b/i,
    meaning: "Overlapping links of memory, intention and character over time.",
  },
  {
    name: "transitive",
    pattern: /\btransitive\b/i,
    meaning: "If A is the same as B, and B is the same as C, then A is the same as C.",
  },
  {
    name: "supervaluation",
    pattern: /\bsupervaluational\b/i,
    meaning:
      "Counting a vague statement as true only if it is true on every acceptable way of making it precise.",
  },
  {
    name: "one-shot game",
    pattern: /\bone-shot\b/i,
    meaning: "A game played once, with no later rounds.",
  },
  {
    name: "dominant choice",
    pattern: /\bdominant choice\b/i,
    meaning: "A choice that turns out better for you whatever the other player does.",
  },
  {
    name: "conception of the good",
    pattern: /\bconception of the good\b/i,
    meaning: "A person's view of what makes a life worth living.",
  },
];
