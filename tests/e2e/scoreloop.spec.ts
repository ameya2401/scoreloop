import { expect, test } from "@playwright/test";

test.describe("ScoreLoop end-to-end journeys", () => {
  test("completes full custom profile journey, action centre, progress tracking, refresh, and reset", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        name: /Don't just check your score\. Fix what is holding it back\./i,
      }),
    ).toBeVisible();

    // Start onboarding
    await page.getByRole("button", { name: "Build my credit action plan" }).click();

    // Validate negative limit blocks progression
    await page.getByLabel("Credit card total limit (₹)").fill("-500");
    await page.getByLabel("Current outstanding card amount (₹)").fill("1000");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(
      page.getByText("Enter a valid total credit card limit (0 or more)."),
    ).toBeVisible();

    // Step 1 valid inputs
    await page.getByLabel("Current credit score (optional)").fill("695");
    await page.getByLabel("Credit card total limit (₹)").fill("50000");
    await page.getByLabel("Current outstanding card amount (₹)").fill("40000");
    await page.getByRole("button", { name: "Continue" }).click();

    // Step 2
    await page.getByLabel("Recent credit enquiries (last 6 months)").fill("2");
    await page.getByRole("button", { name: "Continue" }).click();

    // Step 3
    await page
      .getByRole("radio", { name: /Fully repaid loan still showing active/i })
      .check();
    await page.getByLabel("Account type (optional)").fill("Personal Loan");
    await page.getByLabel("Reported outstanding ₹ (optional)").fill("12000");
    await page
      .getByLabel("Brief summary of what looks wrong (optional)")
      .fill("Repaid in full last month.");
    await page.getByRole("button", { name: "Run credit diagnosis" }).click();

    // Diagnosis verification
    await expect(page.getByText("80%").first()).toBeVisible();
    await expect(
      page.getByText("Possible reporting discrepancy: repaid loan still showing active"),
    ).toBeVisible();

    // Open Action Centre
    await page.getByRole("button", { name: "Open Action Centre" }).click();
    await expect(
      page.getByRole("heading", { name: "Execute your credit action plan" }),
    ).toBeVisible();

    // Update first action status
    await page
      .locator("select")
      .first()
      .selectOption("in_progress");

    // Adjust utilisation target to 20%
    await page.getByRole("button", { name: "20%" }).click();
    await expect(page.getByText("₹10,000", { exact: true })).toBeVisible();
    await expect(page.getByText("₹30,000", { exact: true })).toBeVisible();
    await expect(
      page.getByText(
        /Do not borrow money or compromise essential expenses just to meet a utilisation target/i,
      ),
    ).toBeVisible();

    // Edit & reset dispute draft + record submission date
    await page
      .getByLabel("Lender or credit bureau name")
      .fill("TransUnion CIBIL");
    const draftArea = page.getByLabel("Editable dispute message");
    await expect(draftArea).toContainText("TransUnion CIBIL");
    await draftArea.fill("Custom edited draft");
    await page.getByRole("button", { name: "Reset message" }).click();
    await expect(draftArea).toContainText("TransUnion CIBIL");

    // Record submission date
    await page
      .getByLabel("Record dispute submission date")
      .fill("2026-12-01");

    // Open Progress Tracker
    await page.getByRole("button", { name: "Open follow-up tracker" }).click();
    await expect(
      page.getByRole("heading", {
        name: /Follow-through & report verification/i,
      }),
    ).toBeVisible();
    await expect(page.getByText("30-day checkpoint: 2026-12-31")).toBeVisible();

    // Record report re-check
    await page.getByLabel("Date you checked the new report").fill("2026-12-17");
    const yesButtons = page.getByRole("button", { name: "Yes" });
    await yesButtons.nth(0).click();
    await yesButtons.nth(1).click();
    await yesButtons.nth(2).click();
    await page.getByRole("button", { name: "Record report check" }).click();
    await expect(page.getByText("Issue corrected on report")).toBeVisible();

    // Refresh page and confirm persistence
    await page.reload();
    await expect(page.getByText("80%").first()).toBeVisible();
    await page
      .getByRole("navigation", { name: "Workspace modules" })
      .getByRole("button", { name: "Progress Tracker" })
      .click();
    await expect(page.getByText("Issue corrected on report")).toBeVisible();
    await expect(page.getByText("30-day checkpoint: 2026-12-31")).toBeVisible();

    // Reset workspace
    await page.getByRole("button", { name: "Reset data" }).click();
    await page.getByRole("button", { name: "Confirm reset" }).click();
    await expect(
      page.getByRole("button", { name: "Build my credit action plan" }),
    ).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test("explores Rohan demo profile with official reference links and no score-point predictions", async ({
    page,
  }) => {
    await page.goto("/");
    await page
      .getByRole("button", { name: "Explore demo profile (Rohan)" })
      .click();

    await expect(
      page.getByText("Exploring fictional demo profile: Rohan"),
    ).toBeVisible();
    await expect(page.getByText("682").first()).toBeVisible();
    await expect(page.getByText("85%").first()).toBeVisible();
    await expect(page.getByText("₹27,500").first()).toBeVisible();

    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toMatch(/\+\d+\s*points?/i);

    await page.getByRole("button", { name: "Open Action Centre" }).click();
    await expect(
      page.getByRole("link", { name: "Official CIBIL dispute resolution guide" }),
    ).toHaveAttribute(
      "href",
      "https://www.cibil.com/blog/a-guide-to-cibil-dispute-resolution-process",
    );
  });

  test("handles zero credit limit and renders cleanly on 375px mobile viewport", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");

    await page.getByRole("button", { name: "Build my credit action plan" }).click();
    await page.getByLabel("Credit card total limit (₹)").fill("0");
    await page.getByLabel("Current outstanding card amount (₹)").fill("0");
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("button", { name: "Run credit diagnosis" }).click();

    await expect(page.getByText("N/A").first()).toBeVisible();
    await expect(
      page.getByText("No immediate issues detected from your inputs"),
    ).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasOverflow).toBe(false);
  });
});
