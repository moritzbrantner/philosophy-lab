import { type ChoiceExhibit, resolveChoice } from "./choice-exhibit.ts";
import { choiceExhibits } from "./exhibits.ts";

/** The id of the chosen answer for each answered problem. */
export type Answers = Readonly<Record<string, string>>;

/** All labs share one origin, so the key names this one. */
const storageKey = "philosophy-lab:answers";
export const noAnswers: Answers = {};

/** Reads stored answers. Drops what no longer names a problem and one of its answers. */
export function parseAnswers(text: string | null, exhibits: readonly ChoiceExhibit[]): Answers {
  let stored: unknown;
  try {
    stored = JSON.parse(text ?? "{}");
  } catch {
    return noAnswers;
  }
  const entries = new Map(Object.entries(stored ?? {}));
  return Object.fromEntries(
    exhibits.flatMap((exhibit) => {
      const id: unknown = entries.get(exhibit.id);
      const choice = resolveChoice(exhibit, typeof id === "string" ? id : undefined);
      return choice ? [[exhibit.id, choice.id]] : [];
    }),
  );
}

let current: Answers | undefined;
const listeners = new Set<() => void>();

function load(): Answers {
  try {
    return parseAnswers(window.localStorage.getItem(storageKey), choiceExhibits);
  } catch {
    // Storage can be blocked. Answers then last until the page is closed.
    return noAnswers;
  }
}

function replace(next: Answers) {
  current = next;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    // See load().
  }
  for (const listener of listeners) {
    listener();
  }
}

export const readAnswers = (): Answers => (current ??= load());

export function rememberAnswer(problem: string, choice: string) {
  if (readAnswers()[problem] !== choice) {
    replace({ ...readAnswers(), [problem]: choice });
  }
}

export const forgetAnswers = () => replace(noAnswers);

/** Calls the listener after a change here or in another tab. */
export function subscribeToAnswers(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) {
      current = load();
      listener();
    }
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}
