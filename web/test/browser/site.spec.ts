import { expect, test } from "@playwright/test";

import { choiceExhibits } from "../../lib/exhibits.ts";

let failures: string[];
test.beforeEach(({ page }) => {
  failures = [];
  page.on("console", (message) => {
    if (message.type() === "error") {
      failures.push(message.text());
    }
  });
  page.on("pageerror", (error) => failures.push(error.message));
});
test.afterEach(() => expect(failures).toEqual([]));

test("every answer of every problem opens from a link and fits the screen", async ({ page }) => {
  for (const exhibit of choiceExhibits) {
    const option = exhibit.options.at(-1)!;
    await page.goto(`./?exhibit=${exhibit.id}&choice=${option.id}`);
    const problem = page.getByRole("region", { name: exhibit.title });
    await expect(problem.getByRole("status")).toContainText(option.challenge);
    await expect(problem.getByRole("link", { name: exhibit.reference.label })).toHaveAttribute(
      "href",
      exhibit.reference.url,
    );
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, exhibit.id).toBeLessThanOrEqual(0);
  }
});

test("a broken link shows the first problem without an answer", async ({ page }) => {
  await page.goto("./?exhibit=nope&choice=pull&topic=nope");
  await expect(page.getByRole("region", { name: choiceExhibits[0]!.title })).toBeVisible();
  await expect(page.getByRole("radio")).toHaveCount(choiceExhibits[0]!.options.length);
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
});

test("an old link to the argument opens its page", async ({ page }) => {
  await page.goto("./#exhibit");
  await expect(page).toHaveURL(/\/philosophy-lab\/argument\/$/);
});

const [firstProblem] = choiceExhibits;
const firstAnswer = firstProblem!.options[0]!;
const early = [
  ["./", "radio", firstAnswer.label, `?exhibit=${firstProblem!.id}&choice=${firstAnswer.id}`],
  ["argument/", "switch", "Accept Premise 1: All humans are mortal.", "?rejected=p1"],
] as const;
for (const [address, role, name, query] of early) {
  test(`a choice made before the scripts arrive is kept: ${role}`, async ({ page }) => {
    // As on a slow connection, the page is only its HTML until its scripts are let through.
    let deliver = () => {};
    const late = new Promise<void>((resolve) => (deliver = resolve));
    await page.route(/\.js$/, async (route) => {
      await late;
      await route.continue();
    });
    await page.goto(address, { waitUntil: "commit" });
    const control = page.getByRole("main").getByRole(role, { name, exact: true });
    // The visitor chooses at once. The control may make them wait for the scripts, but not forget.
    const chosen = control.click();
    await Promise.race([chosen, expect(control).toBeDisabled()]);
    deliver();
    await chosen;
    await expect(page).toHaveURL((url) => url.search === query);
    await expect(control).toHaveAttribute("aria-checked", String(role === "radio"));
  });
}

test("answering works with the keyboard and changes little of the page", async ({ page }) => {
  await page.goto("./?exhibit=trolley-switch&choice=pull");
  const status = page.getByRole("status", { name: "Your answer" });
  await expect(status).toContainText("Consequences carry");
  await page.evaluate(() => {
    const seen = { count: 0 };
    Object.assign(window, { seen });
    new MutationObserver((records) => (seen.count += records.length)).observe(
      document.querySelector("main")!,
      { subtree: true, childList: true, attributes: true, characterData: true },
    );
  });
  await page.getByRole("radio", { name: "Pull the switch" }).focus();
  // Radix selects on focus only while the key is down, as it is for a person.
  await page.keyboard.press("ArrowDown", { delay: 100 });
  await expect(page.getByRole("radio", { name: "Do not pull" })).toBeFocused();
  await expect(status).toContainText("Rights, constraints on harming");
  // The states of two radio buttons, two texts, one of the compared answers and the summary.
  expect(
    await page.evaluate(() => (window as unknown as { seen: { count: number } }).seen.count),
  ).toBe(17);
});

test("a visitor walks through the problems, finds the answers again and clears them", async ({
  page,
}) => {
  const [first, second, third] = choiceExhibits;
  const steps = page.getByRole("navigation", { name: "Previous and next problem" });
  const summary = page.getByRole("region", { name: /^Your answers/ });
  await page.goto("./");
  await expect(page.getByText("Problem 1 of 18: Free will & responsibility")).toBeVisible();
  await expect(steps.getByRole("link")).toHaveCount(1);
  await page.getByRole("radio", { name: first!.options[1]!.label }).click();

  await steps.getByRole("link", { name: `Next: ${second!.title}` }).click();
  await expect(page.getByText("Problem 2 of 18: Free will & responsibility")).toBeVisible();
  await expect(page.getByRole("heading", { name: second!.title })).toBeFocused();
  await expect(page.getByRole("heading", { name: second!.title })).toBeInViewport();
  await page.getByRole("radio", { name: second!.options[0]!.label, exact: true }).click();
  await page.getByText("Compare with the other answers").click();
  await expect(page.getByText(second!.options[1]!.commitment)).toBeVisible();
  await steps.getByRole("link", { name: `Next: ${third!.title}` }).click();

  await page.goto("./");
  await expect(page.getByRole("radio", { checked: true })).toHaveAccessibleName(
    first!.options[1]!.label,
  );
  await expect(summary.getByRole("listitem")).toHaveCount(2);
  await summary.getByRole("link", { name: second!.title }).click();
  await expect(page.getByRole("radio", { checked: true })).toHaveAccessibleName(
    second!.options[0]!.label,
  );

  await summary.getByRole("button", { name: "Clear my answers" }).click();
  await expect(summary.getByRole("listitem")).toHaveCount(0);
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  await page.goto("./");
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
});

test("each page names itself and the lab and has an icon and a preview image", async ({ page }) => {
  for (const [path, title] of [
    ["./", "Classic problems · Philosophy Lab"],
    ["./argument/", "What an argument supports · Philosophy Lab"],
  ] as const) {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
    await expect(page.locator('link[rel="icon"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /philosophy-lab\.png$/,
    );
  }
});

test("the page links to the other labs", async ({ page }) => {
  await page.goto("./");
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: /Belief Lab/ }),
  ).toHaveAttribute("href", /belief-lab/);
});
