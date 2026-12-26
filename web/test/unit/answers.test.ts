import { expect, test } from "bun:test";

import { parseAnswers } from "../../lib/answers.ts";
import { choiceExhibits } from "../../lib/exhibits.ts";

test("stored answers come back", () => {
  const answers = Object.fromEntries(
    choiceExhibits.map(({ id, options }) => [id, options.at(-1)!.id]),
  );
  expect(parseAnswers(JSON.stringify(answers), choiceExhibits)).toEqual(answers);
});

test("anything that is not an answer of a known problem is dropped", () => {
  const damaged = [null, "", "{", "null", "3", '"pull"', "[]", '{"trolley-switch":{"id":"pull"}}'];
  for (const text of damaged) {
    expect(parseAnswers(text, choiceExhibits)).toEqual({});
  }
  const mixed = { "trolley-switch": "pull", "marys-room": "pull", gone: "pull" };
  expect(parseAnswers(JSON.stringify(mixed), choiceExhibits)).toEqual({ "trolley-switch": "pull" });
});
