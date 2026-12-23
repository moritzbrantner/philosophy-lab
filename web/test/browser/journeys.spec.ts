import { type Page, expect, test } from "@playwright/test";

import {
  type Event,
  type State,
  addressOf,
  answers,
  marked,
  nameOf,
  premises,
  problems,
  screenOf,
  shownProblem,
  topics,
} from "../journeys/model.ts";
import { after, planJourneys, start } from "../journeys/plan.ts";

const { journeys } = planJourneys();
const picker = (page: Page) => page.getByRole("combobox", { name: "Problem" });

async function act(page: Page, event: Event) {
  switch (event.type) {
    case "OPEN": {
      const name = event.page === "problems" ? "Problems" : "Argument";
      return page.getByRole("banner").getByRole("link", { name, exact: true }).click();
    }
    case "PICK":
      if (await picker(page).isVisible()) {
        return picker(page).selectOption(event.problem);
      }
      return page
        .getByRole("navigation", { name: "Problems" })
        .getByRole("button", { name: problems[event.problem].title })
        .click();
    case "TOPIC":
      return page.getByRole("button", { name: topics[event.topic], exact: true }).click();
    case "ANSWER":
      return page.getByRole("button", { name: answers[event.answer].label }).click();
    case "TOGGLE":
      return page.getByRole("switch", { name: premises[event.premise] }).click();
    case "BACK":
      return page.goBack();
    case "FORWARD":
      return page.goForward();
    case "RELOAD":
      return page.reload();
  }
}

async function expectState(page: Page, state: State) {
  const screen = screenOf(state);
  await expect(page).toHaveURL(
    (url) => url.pathname + url.search === `/philosophy-lab${addressOf(screen)}`,
  );
  const main = page.getByRole("main");
  if (screen.page === "argument") {
    await expect(main.locator("[data-support]")).toHaveAttribute(
      "data-support",
      screen.rejected.length ? "unsupported" : "supported",
    );
    for (const [premise, name] of Object.entries(premises)) {
      const toggle = page.getByRole("switch", { name });
      await expect(toggle).toBeChecked({ checked: !screen.rejected.some((id) => id === premise) });
    }
    return;
  }
  const problem = main.getByRole("region", { name: problems[shownProblem(screen)].title });
  await expect(problem).toBeVisible();
  await expect(
    main.getByRole("group", { name: "Topic" }).locator('[aria-pressed="true"]'),
  ).toHaveText(topics[screen.topic]);
  const pressed = problem.locator('[aria-pressed="true"]');
  if (screen.answer) {
    await expect(pressed).toContainText(answers[screen.answer].label);
    await expect(problem.getByRole("status")).toContainText("What this commits you to");
  } else {
    await expect(pressed).toHaveCount(0);
  }
  const visible = Object.keys(marked(state.context)).filter(
    (id) => screen.topic === "all" || problems[id as keyof typeof problems].topic === screen.topic,
  );
  await expect(
    (await picker(page).isVisible())
      ? page.locator("option", { hasText: "(answered)" })
      : page.getByRole("navigation", { name: "Problems" }).getByLabel("answered"),
  ).toHaveCount(visible.length);
}

test.describe.configure({ mode: "parallel" });

for (const [index, journey] of journeys.entries()) {
  test(`journey ${index + 1} of ${journeys.length}`, async ({ page }) => {
    const failures: string[] = [];
    page.on("pageerror", (error) => failures.push(error.message));
    await page.goto("./");
    let state = start;
    await expectState(page, state);
    for (const event of journey) {
      state = after(state, event);
      await test.step(nameOf(event), async () => {
        await act(page, event);
        await expectState(page, state);
      });
    }
    expect(failures).toEqual([]);
  });
}
