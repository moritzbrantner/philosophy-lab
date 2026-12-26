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
  await expect(page.locator('fieldset [aria-pressed="true"]')).toHaveCount(0);
});

test("an old link to the argument opens its page", async ({ page }) => {
  await page.goto("./#exhibit");
  await expect(page).toHaveURL(/\/philosophy-lab\/argument\/$/);
});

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
  await page.getByRole("button", { name: "Pull the switch" }).focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(status).toContainText("Rights, constraints on harming");
  // Two pressed states and two texts.
  expect(
    await page.evaluate(() => (window as unknown as { seen: { count: number } }).seen.count),
  ).toBe(4);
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
