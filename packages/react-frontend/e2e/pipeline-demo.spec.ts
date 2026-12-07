import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("demos sign-in, editing, save, export and RiverDash preview without an API", async ({
  page
}) => {
  const apiRequests: string[] = [];
  await page.route("**/api/**", (route) => {
    apiRequests.push(route.request().url());
    return route.abort();
  });

  await page.goto("/?pipelineDemo=1");
  await expect(
    page.getByRole("heading", { name: "DE-Nile demo sign-in" })
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Continue as demo editor" })
    .click();
  await page
    .getByRole("button", {
      name: "Open Sample test-stand diagram",
      exact: true
    })
    .click();

  const pressure = page.locator(
    '.react-flow__node[data-id="pressure-transducer1"]'
  );
  await pressure.locator(".denile-symbol").click();
  await page
    .getByLabel("Label", { exact: true })
    .fill("Demo pressure gauge");
  await page
    .getByText("Telemetry binding", { exact: true })
    .click();
  await page
    .getByLabel("Telemetry topic")
    .fill("demo.Custom.Pressure");
  await page.getByLabel("Unit (optional)").fill("psi");
  await page
    .getByRole("button", { name: "Apply binding" })
    .click();

  await page
    .getByRole("button", { name: "Profile & teams" })
    .click();
  await page
    .getByRole("button", { name: "Keep editing" })
    .click();

  await page
    .getByRole("button", { name: "Save", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Save as v2" })
    .click();
  await expect(
    page.getByText(/Saved Sample test-stand diagram v2/)
  ).toBeVisible();
  await page
    .getByRole("button", { name: "← Diagrams", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: "Open Sample test-stand diagram",
      exact: true
    })
    .click();
  await expect(pressure).toContainText("Demo pressure gauge");

  await page
    .getByRole("button", { name: "Export", exact: true })
    .click();
  await page.getByRole("radio", { name: /JSON/ }).check();
  const pending = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Export JSON" })
    .click();
  const download = await pending;
  await expect(page.getByRole("dialog")).toBeHidden();

  await page
    .getByRole("button", { name: "Preview saved diagram" })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "RiverDash viewer preview"
    })
  ).toBeVisible();
  await expect(pressure).toContainText(/\d+\.\d psi/);
  const path = await download.path();
  expect(path).toBeTruthy();
  await page.getByLabel("Load exported JSON").setInputFiles({
    name: download.suggestedFilename(),
    mimeType: "application/json",
    buffer: await readFile(path!)
  });
  await expect(
    page
      .getByRole("status", { name: "" })
      .filter({ hasText: /^Loaded / })
  ).toBeVisible();
  await expect(pressure).toContainText("Demo pressure gauge");
  const diagramPanel = page.getByRole("region", {
    name: "P&ID",
    exact: true
  });
  await expect(
    diagramPanel.locator(".denile-theme--dark")
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Telemetry overview" })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Time series graph" })
  ).toBeVisible();
  const initialWidth = await diagramPanel
    .locator(".demo-canvas")
    .evaluate((element) => element.clientWidth);
  await page.getByLabel("Theme").selectOption("light");
  await expect(
    diagramPanel.locator(".denile-theme--light")
  ).toBeVisible();
  await page.getByLabel("Panel size").selectOption("compact");
  await expect(diagramPanel.locator(".demo-canvas")).toHaveCSS(
    "height",
    "240px"
  );
  expect(
    await diagramPanel
      .locator(".demo-canvas")
      .evaluate((element) => element.clientWidth)
  ).toBeLessThan(initialWidth);
  await expect(page.getByLabel("Color legend")).toBeVisible();
  expect(apiRequests).toEqual([]);
});
