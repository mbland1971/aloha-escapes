import { test, expect } from "@playwright/test";

test.describe("Navigation", () => {
  test("page loads with correct title", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Aloha Escapes/);
  });

  test("nav links scroll to correct sections", async ({ page }) => {
    for (const [href, id] of [
      ["#islands", "islands"],
      ["#experiences", "experiences"],
      ["#how", "how"],
      ["#stories", "stories"],
    ]) {
      await page.goto("/");
      const link = page.locator(`.nav__links a[href="${href}"]`);
      // On mobile the nav is hidden behind a toggle
      if (!(await link.isVisible())) {
        await page.locator("#nav-toggle").click();
        await page.waitForTimeout(200);
      }
      await link.click();
      await expect(page.locator(`#${id}`)).toBeInViewport({ ratio: 0.05 });
    }
  });

  test("primary CTA scrolls to plan section", async ({ page }) => {
    await page.goto("/");
    await page.click('a[href="#plan"].btn-primary');
    await expect(page.locator("#plan")).toBeInViewport({ ratio: 0.1 });
  });

  test("email form accepts input", async ({ page }) => {
    await page.goto("/");
    await page.locator("#plan").scrollIntoViewIfNeeded();
    const input = page.locator('form input[type="email"]');
    await input.fill("test@example.com");
    await expect(input).toHaveValue("test@example.com");
  });

  test("mobile nav opens and closes", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");

    const toggle = page.locator("#nav-toggle");
    await expect(toggle).toBeVisible();

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");

    // Close via a nav link
    await page.locator(".nav__links a").first().click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  test("nav CTA button is keyboard focusable", async ({ page }) => {
    // Tab through from the top of the page, recording each focused element.
    const tabToCta = async (key) => {
      await page.goto("/");
      const trail = [];
      for (let i = 0; i < 10; i++) {
        await page.keyboard.press(key);
        const focused = await page.evaluate(() => {
          const el = document.activeElement;
          return `${el?.tagName}${el?.className ? "." + el.className : ""} "${el?.textContent?.trim().slice(0, 20)}"`;
        });
        trail.push(focused);
        if (focused.includes("Plan Your Trip")) return { found: true, trail };
      }
      return { found: false, trail };
    };

    const tab = await tabToCta("Tab");
    // Alt+Tab is Safari's shortcut for including links in the tab order.
    const result = tab.found ? tab : await tabToCta("Alt+Tab");
    expect(
      result.found,
      `Tab: ${tab.trail.join(" > ")}\nAlt+Tab: ${result.trail.join(" > ")}`
    ).toBe(true);
  });
});
