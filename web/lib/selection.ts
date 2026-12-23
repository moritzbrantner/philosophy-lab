import {
  type AcceptanceState,
  type ArgumentDefinition,
  initialAcceptance,
} from "./argument-state.ts";
import {
  type ChoiceExhibit,
  type PhilosophyFamily,
  philosophyFamilies,
  resolveChoice,
} from "./choice-exhibit.ts";

/** What a link to the problems page selects. */
export type Selection = {
  readonly exhibit: ChoiceExhibit;
  readonly choice: string | undefined;
  readonly topic: PhilosophyFamily | undefined;
};

/** Reads a link. Unknown values fall back to the first problem, no answer and all topics. */
export function readSelection(
  parameters: URLSearchParams,
  exhibits: readonly ChoiceExhibit[],
): Selection {
  const requested = exhibits.find((exhibit) => exhibit.id === parameters.get("exhibit"));
  const topic = philosophyFamilies.find((family) => family === parameters.get("topic"));
  const exhibit =
    requested ?? exhibits.find((candidate) => candidate.family === topic) ?? exhibits[0];
  if (!exhibit) {
    throw new Error("There are no problems to show");
  }
  return {
    exhibit,
    choice: requested && resolveChoice(requested, parameters.get("choice") ?? undefined)?.id,
    topic: topic === exhibit.family ? topic : undefined,
  };
}

export function selectionQuery({ exhibit, choice, topic }: Selection): string {
  const parameters = new URLSearchParams();
  if (topic) {
    parameters.set("topic", topic);
  }
  parameters.set("exhibit", exhibit.id);
  if (choice) {
    parameters.set("choice", choice);
  }
  return `?${parameters}`;
}

/** Reads which premises a link rejects. */
export function readAcceptance(
  parameters: URLSearchParams,
  argument: ArgumentDefinition,
): AcceptanceState {
  const rejected = new Set(parameters.getAll("rejected"));
  return Object.fromEntries(
    Object.keys(initialAcceptance(argument)).map((id) => [id, !rejected.has(id)]),
  );
}

export function acceptanceQuery(state: AcceptanceState): string {
  const rejected = Object.keys(state).filter((id) => state[id] !== true);
  return rejected.length === 0
    ? ""
    : `?${new URLSearchParams(rejected.map((id) => ["rejected", id]))}`;
}
