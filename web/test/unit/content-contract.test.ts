import { expect, test } from "bun:test";

import { validateArgument } from "../../lib/argument-state.ts";
import { philosophyFamilies, validateChoiceExhibit } from "../../lib/choice-exhibit.ts";
import { argumentAnatomy, choiceExhibits } from "../../lib/exhibits.ts";

test("the classic-problem collection is substantial, unique, sourced, and structurally valid", () => {
  expect(choiceExhibits).toHaveLength(18);

  const ids = choiceExhibits.map((exhibit) => exhibit.id);
  const titles = choiceExhibits.map((exhibit) => exhibit.title);
  expect(new Set(ids).size).toBe(ids.length);
  expect(new Set(titles).size).toBe(titles.length);

  for (const exhibit of choiceExhibits) {
    expect(validateChoiceExhibit(exhibit)).toEqual([]);
    expect(JSON.stringify(exhibit)).not.toMatch(/[—·]/);
  }

  for (const family of philosophyFamilies) {
    expect(choiceExhibits.some((exhibit) => exhibit.family === family)).toBeTrue();
  }

  expect(validateArgument(argumentAnatomy)).toEqual([]);
});
