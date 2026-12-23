import { type SnapshotFrom, setup } from "xstate";

/**
 * What a visitor can do and what they must then see, written by hand. It imports nothing from the
 * site, so a wrong page cannot make its own expectation wrong.
 */

export const problems = {
  "free-will-map": { title: "Free will: three starting positions", topic: "free-will" },
  "trolley-switch": { title: "Trolley problem: the switch", topic: "ethics" },
} as const;
type Problem = keyof typeof problems;

export const topics = { all: "All 18", ethics: "Ethics 6" } as const;
type Topic = keyof typeof topics;

export const answers = {
  libertarian: { problem: "free-will-map", label: "Libertarian free will" },
  pull: { problem: "trolley-switch", label: "Pull the switch" },
  "do-not-pull": { problem: "trolley-switch", label: "Do not pull" },
} as const;
export type Answer = keyof typeof answers;

export const premises = {
  p1: "Premise 1: All humans are mortal.",
  p2: "Premise 2: Socrates is human.",
} as const;
export type Premise = keyof typeof premises;

/** One entry of the browser history. */
export type Screen =
  | { page: "argument"; rejected: Premise[] }
  | { page: "problems"; problem?: Problem; topic: Topic; answer?: Answer | undefined };

export type Event =
  | { type: "OPEN"; page: Screen["page"] }
  | { type: "PICK"; problem: Problem }
  | { type: "TOPIC"; topic: Topic }
  | { type: "ANSWER"; answer: Answer }
  | { type: "TOGGLE"; premise: Premise }
  | { type: "BACK" | "FORWARD" | "RELOAD" };

const keys = <Key extends string>(record: Record<Key, unknown>) => Object.keys(record) as Key[];

export const events: Event[] = [
  { type: "OPEN", page: "problems" },
  { type: "OPEN", page: "argument" },
  ...keys(problems).map((problem) => ({ type: "PICK" as const, problem })),
  ...keys(topics).map((topic) => ({ type: "TOPIC" as const, topic })),
  ...keys(answers).map((answer) => ({ type: "ANSWER" as const, answer })),
  ...keys(premises).map((premise) => ({ type: "TOGGLE" as const, premise })),
  { type: "BACK" },
  { type: "FORWARD" },
  { type: "RELOAD" },
];

export const nameOf = (event: Event) => Object.values(event).join(" ").toLowerCase();

export const shownProblem = (screen: Screen & { page: "problems" }): Problem =>
  screen.problem ?? "free-will-map";

/** Address of a screen below the site root. */
export function addressOf(screen: Screen): string {
  if (screen.page === "argument") {
    return `/argument/${screen.rejected.length ? `?rejected=${screen.rejected.join("&rejected=")}` : ""}`;
  }
  if (!screen.problem) {
    return "/";
  }
  const topic = screen.topic === "all" ? "" : `topic=${screen.topic}&`;
  const answer = screen.answer ? `&choice=${screen.answer}` : "";
  return `/?${topic}exhibit=${screen.problem}${answer}`;
}

type Remembered = Partial<Record<Problem, Answer>>;
type Context = { history: Screen[]; at: number; remembered: Remembered };
export type State = SnapshotFrom<typeof machine>;
export const screenOf = ({ context }: Pick<State, "context">) => context.history[context.at]!;

/** Longest history that the model follows. */
const depth = 3;

const current = ({ history, at }: Context) => history[at]!;

/** Answers with a mark in the list: earlier ones and the one on the screen. */
export function marked(context: Context): Remembered {
  const screen = current(context);
  return screen.page === "problems" && screen.answer
    ? { ...context.remembered, [shownProblem(screen)]: screen.answer }
    : context.remembered;
}

function visit(context: Context, screen: Screen): Context {
  if (addressOf(screen) === addressOf(current(context))) {
    return context;
  }
  const history = [...context.history.slice(0, context.at + 1), screen];
  return { ...context, history, at: history.length - 1 };
}

function step(context: Context, event: Event): Context | undefined {
  const screen = current(context);
  /** Leaving the page forgets earlier answers. The address still holds its own. */
  const go = (at: number): Context | undefined => {
    const next = context.history[at];
    if (!next) {
      return undefined;
    }
    const remembered = next.page === screen.page ? marked(context) : {};
    return { ...context, at, remembered: next.page === "problems" ? remembered : {} };
  };
  switch (event.type) {
    case "BACK":
      return go(context.at - 1);
    case "FORWARD":
      return go(context.at + 1);
    case "RELOAD":
      return { ...context, remembered: {} };
    case "OPEN": {
      const remembered = screen.page === "problems" && event.page === "problems";
      const next: Screen =
        event.page === "problems"
          ? { page: "problems", topic: "all" }
          : { page: "argument", rejected: [] };
      return visit({ ...context, remembered: remembered ? marked(context) : {} }, next);
    }
    case "TOGGLE": {
      if (screen.page !== "argument") {
        return undefined;
      }
      const { rejected } = screen;
      const next = rejected.includes(event.premise)
        ? rejected.filter((premise) => premise !== event.premise)
        : [...rejected, event.premise].sort();
      const history = context.history.with(context.at, { page: "argument", rejected: next });
      return { ...context, history };
    }
    case "ANSWER":
    case "PICK":
    case "TOPIC":
      break;
  }
  if (screen.page !== "problems") {
    return undefined;
  }
  const remembered = marked(context);
  const problem = shownProblem(screen);
  switch (event.type) {
    case "ANSWER": {
      if (answers[event.answer].problem !== problem) {
        return undefined;
      }
      const answered = { ...screen, problem, answer: event.answer };
      return {
        ...context,
        history: context.history.with(context.at, answered),
        remembered: { ...remembered, [problem]: event.answer },
      };
    }
    case "PICK":
    case "TOPIC": {
      const topic = event.type === "TOPIC" ? event.topic : screen.topic;
      const stays = topic === "all" || problems[problem].topic === topic;
      const shown = stays ? problem : "trolley-switch";
      const next = event.type === "PICK" ? event.problem : shown;
      if (topic !== "all" && problems[next].topic !== topic) {
        return undefined;
      }
      return visit(
        { ...context, remembered },
        { page: "problems", topic, problem: next, answer: remembered[next] },
      );
    }
  }
}

const site = setup({ types: { context: {} as Context, events: {} as Event } });
const act = {
  guard: ({ context, event }: { context: Context; event: Event }) => {
    const next = step(context, event);
    return next !== undefined && next.history.length <= depth;
  },
  actions: site.assign(({ context, event }) => step(context, event) ?? context),
};

export const machine = site.createMachine({
  context: { history: [{ page: "problems", topic: "all" }], at: 0, remembered: {} },
  on: Object.fromEntries(events.map(({ type }) => [type, act])),
});
