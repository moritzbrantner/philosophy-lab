import { describe, expect, test } from "bun:test";

import * as fc from "fast-check";

import {
  type ArgumentClaim,
  type ArgumentDefinition,
  conclusionSupport,
  initialAcceptance,
  togglePremise,
  validateArgument,
} from "../../lib/argument-state.ts";
import { type ChoiceExhibit, validateChoiceExhibit } from "../../lib/choice-exhibit.ts";
import { choiceExhibits } from "../../lib/exhibits.ts";
import {
  acceptanceQuery,
  readAcceptance,
  readSelection,
  selectionQuery,
} from "../../lib/selection.ts";

const settings = { seed: 20_251, numRuns: 500 };

/** A valid argument: some premises, and conclusions that each depend on a subset of them. */
const argument = fc
  .integer({ min: 1, max: 6 })
  .chain((premiseCount) =>
    fc.tuple(
      fc.constant(premiseCount),
      fc.array(fc.uniqueArray(fc.nat({ max: premiseCount - 1 })), { minLength: 1, maxLength: 3 }),
    ),
  )
  .map(([premiseCount, conclusions]): ArgumentDefinition => {
    const claims: ArgumentClaim[] = Array.from({ length: premiseCount }, (_, index) => ({
      id: `p${index}`,
      label: `Premise ${index}`,
      text: "",
      role: "premise",
    }));
    conclusions.forEach(
      (dependsOn, index) =>
        claims.push({
          id: `c${index}`,
          label: `Conclusion ${index}`,
          text: "",
          role: "conclusion",
          dependsOn: dependsOn.map((premise) => `p${premise}`),
        }),
      settings,
    );
    return { id: "generated", title: "", question: "", claims };
  });

/** An argument and a series of premise toggles. */
const toggled = argument.chain((definition) =>
  fc.tuple(
    fc.constant(definition),
    fc.array(
      fc.constantFrom(
        ...definition.claims.filter(({ role }) => role === "premise").map((c) => c.id),
      ),
    ),
  ),
);

describe("arguments", () => {
  test("a conclusion is supported exactly while every premise it needs was toggled evenly", () => {
    return fc.assert(
      fc.property(toggled, ([definition, toggles]) => {
        const state = toggles.reduce(
          (current, id) => togglePremise(definition, current, id),
          initialAcceptance(definition),
        );
        const rejected = (id: string) => toggles.filter((toggle) => toggle === id).length % 2 === 1;
        for (const { id, role, dependsOn } of definition.claims) {
          if (role !== "conclusion") {
            continue;
          }
          const missing = dependsOn!.filter(rejected);
          expect(conclusionSupport(definition, state, id)).toEqual({
            kind: missing.length ? "unsupported" : "supported",
            missingPremiseIds: missing,
          });
        }
      }),
      settings,
    );
  });

  test("toggling leaves the previous state unchanged", () => {
    return fc.assert(
      fc.property(argument, (definition) => {
        const before = Object.freeze(initialAcceptance(definition));
        const after = togglePremise(definition, before, "p0");
        expect(before).toEqual(initialAcceptance(definition));
        expect(togglePremise(definition, after, "p0")).toEqual(before);
      }),
      settings,
    );
  });

  test("a link restores the rejected premises", () => {
    return fc.assert(
      fc.property(toggled, ([definition, toggles]) => {
        const state = toggles.reduce(
          (current, id) => togglePremise(definition, current, id),
          initialAcceptance(definition),
        );
        const link = new URLSearchParams(acceptanceQuery(state));
        expect(readAcceptance(link, definition)).toEqual(state);
      }),
      settings,
    );
  });

  test("validation accepts every valid argument and names each defect", () => {
    return fc.assert(
      fc.property(argument, (definition) => {
        expect(validateArgument(definition)).toEqual([]);
        const { claims } = definition;
        const conclusion = claims.find((claim) => claim.role === "conclusion")!;
        const errors = (changed: ArgumentClaim[]) =>
          validateArgument({ ...definition, claims: changed });
        const depending = (id: string): ArgumentClaim[] => [
          ...claims,
          { ...conclusion, id: "extra", dependsOn: [id] },
        ];
        expect(errors([...claims, claims[0]!])).toEqual(["Duplicate claim id: p0"]);
        expect(errors(claims.filter((claim) => claim.role === "premise"))).toEqual([
          "Argument must contain at least one conclusion",
        ]);
        expect(errors(depending("missing"))).toEqual([
          "Conclusion extra depends on unknown claim missing",
        ]);
        expect(errors(depending(conclusion.id))).toEqual([
          `Conclusion extra depends on non-premise ${conclusion.id}`,
        ]);
      }),
      settings,
    );
  });
});

describe("links to a problem", () => {
  const exhibit = fc.constantFrom(...choiceExhibits);

  test("a link restores the problem, the answer and the topic", () => {
    return fc.assert(
      fc.property(exhibit, fc.nat({ max: 4 }), fc.boolean(), (current, answer, withTopic) => {
        const selection = {
          exhibit: current,
          choice: current.options[answer]?.id,
          topic: withTopic ? current.family : undefined,
        };
        const link = new URLSearchParams(selectionQuery(selection));
        expect(readSelection(link, choiceExhibits)).toEqual(selection);
      }),
      settings,
    );
  });

  test("any link shows a problem and never an answer of another problem", () => {
    const ids = choiceExhibits.flatMap(({ id, family, options }) => [
      id,
      family,
      ...options.map((option) => option.id),
    ]);
    const value = fc.oneof(fc.constantFrom(...ids), fc.string());
    const query = fc.dictionary(fc.constantFrom("exhibit", "choice", "topic", "other"), value);
    return fc.assert(
      fc.property(query, (parameters) => {
        const {
          exhibit: shown,
          choice,
          topic,
        } = readSelection(new URLSearchParams(parameters), choiceExhibits);
        expect(choiceExhibits).toContain(shown);
        if (choice) {
          expect(parameters["exhibit"]).toBe(shown.id);
          expect(shown.options.map((option) => option.id)).toContain(choice);
        }
        if (topic) {
          expect(topic).toBe(shown.family);
        }
      }),
      settings,
    );
  });

  test("validation names each defect of a problem", () => {
    return fc.assert(
      fc.property(exhibit, (current: ChoiceExhibit) => {
        const first = current.options[0]!;
        const many = Array.from({ length: 5 }, (_, index) => ({ ...first, id: `o${index}` }));
        const { id, reference } = current;
        expect(validateChoiceExhibit({ ...current, options: [first] })).toEqual([
          `${id} must offer between 2 and 4 options`,
        ]);
        expect(validateChoiceExhibit({ ...current, options: many })).toEqual([
          `${id} must offer between 2 and 4 options`,
        ]);
        expect(validateChoiceExhibit({ ...current, options: [first, first] })).toEqual([
          `${id} has duplicate option id ${first.id}`,
        ]);
        const insecure = { ...reference, url: reference.url.replace("https:", "http:") };
        expect(validateChoiceExhibit({ ...current, reference: insecure })).toEqual([
          `${id} reference must use https`,
        ]);
      }),
      settings,
    );
  });
});
