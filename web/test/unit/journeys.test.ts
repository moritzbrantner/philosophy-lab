import { expect, test } from "bun:test";

import { events, nameOf } from "../journeys/model.ts";
import { planJourneys } from "../journeys/plan.ts";

test("the journeys use every action and stay few", () => {
  const { journeys, pairs } = planJourneys();
  const actions = new Set([...pairs].map((pair) => pair.split(" | ")[1]));
  expect(actions).toEqual(new Set(events.map(nameOf)));
  console.log(`${journeys.length} journeys, ${journeys.flat().length} steps, ${pairs.size} pairs`);
  expect(journeys.length).toBeLessThanOrEqual(12);
});
