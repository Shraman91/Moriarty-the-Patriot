import { expect, test } from "@playwright/test";

for (const language of ["JavaScript", "Python"] as const) {
  test(`@${language.toLowerCase()} Study stops a busy program and runs again`, async ({ page }) => {
    await page.goto("/study");
    await page.getByLabel("Language").selectOption({ label: language });
    await page.getByLabel("Plain text editor").check();

    const code = page.getByRole("textbox", { name: "Your code" });
    const run = page.getByRole("button", { name: "Run code" });
    const output = page.getByRole("region", { name: "Workshop output" });
    const executing = output.getByText("Running your code…", { exact: true });
    const unavailable = output.getByText(/The workshop could not (load Python|start JavaScript)/);
    await output.evaluate((region) => {
      let started: number | undefined;
      const observer = new MutationObserver(() => {
        const contents = region.textContent ?? "";
        if (contents.includes("Running your code…")) started ??= performance.now();
        if (started !== undefined && contents.includes("I stopped the program")) {
          region.setAttribute("data-execution-ms", String(performance.now() - started));
          observer.disconnect();
        }
      });
      observer.observe(region, { childList: true, characterData: true, subtree: true });
    });
    await code.fill(language === "Python" ? "while True:\n    pass" : "while (true) {}");
    await run.click();
    await expect(executing.or(unavailable)).toBeVisible({ timeout: 30_000 });
    await expect(unavailable, "The browser should load the language runtime").toBeHidden({ timeout: 500 });
    await expect(output.getByText(/I stopped the program/)).toBeVisible({ timeout: 8_000 });
    const executionMs = Number(await output.getAttribute("data-execution-ms"));
    expect(executionMs, "Time from active execution to timeout feedback").toBeGreaterThan(0);
    expect(executionMs, "Time from active execution to timeout feedback").toBeLessThan(3_000);

    await code.fill(language === "Python" ? "print('Back on the case')" : "console.log('Back on the case')");
    await run.click();
    await expect(output.getByText("Back on the case")).toBeVisible({ timeout: 30_000 });
  });
}
