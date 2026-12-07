import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import {
  parseDiagram,
  type Diagram
} from "@de-nile/pid-viewer";
import { canvasToDiagram } from "../src/diagram/diagramFormat";
import { createStarterCanvas } from "../src/diagram/starterDiagram";

test("reopens and exports equipment orientation, pipe styling and telemetry rules", async ({
  page
}) => {
  const user = {
    id: "editor",
    name: "Test Editor",
    email: "editor@example.test",
    role: "editor"
  };
  let signedIn = false;
  const id = "editor-test";
  const name = "Editor test";
  let diagram = canvasToDiagram(createStarterCanvas(), {
    id,
    name
  });
  let version = 1;

  await page.route("**/api/auth/me", (route) =>
    signedIn
      ? route.fulfill({ json: { user } })
      : route.fulfill({ status: 401, json: {} })
  );
  await page.route("**/api/auth/login", (route) => {
    signedIn = true;
    return route.fulfill({ json: { user } });
  });
  await page.route(`**/api/diagrams/${id}`, (route) => {
    if (route.request().method() === "PUT") {
      const body = route.request().postDataJSON() as {
        diagram: Diagram;
        version: number;
      };
      expect(body.version).toBe(version);
      diagram = parseDiagram(body.diagram);
      version += 1;
    }
    return route.fulfill({
      json: {
        diagram: { id, name, version, diagram, active: false }
      }
    });
  });

  await page.goto(`/#diagram/${id}`);
  await page
    .getByLabel("Email", { exact: true })
    .fill(user.email);
  await page
    .getByLabel("Password", { exact: true })
    .fill("test-password");
  await page
    .getByRole("button", { name: "Sign in", exact: true })
    .click();

  const valve = page.locator(
    '.react-flow__node[data-id="pneumatic-valve1"]'
  );
  await valve.locator(".denile-symbol").click();
  await page
    .getByLabel("Rotation", { exact: true })
    .selectOption("90");
  await expect(
    page.getByRole("button", { name: "Save", exact: true })
  ).toBeEnabled();
  await page
    .getByRole("button", { name: "Mirror flip" })
    .click();
  const port = valve.locator('[data-handleid="left-source"]');
  const portSide = await port.getAttribute("data-handlepos");
  expect(portSide).toMatch(/^(top|bottom)$/);

  await page
    .getByText("Telemetry binding", { exact: true })
    .click();
  await page.getByLabel("Equipment tag ID").fill("PV999");
  await expect(page.getByLabel("Telemetry topic")).toHaveValue(
    "demo.valve.pv101"
  );
  await page
    .getByLabel("Telemetry topic")
    .fill("stand.Valve.One");
  await page.getByLabel("Value type").selectOption("boolean");
  await page
    .getByRole("button", { name: "Apply binding" })
    .click();
  await expect(page.getByRole("alert")).toContainText(
    "Enter a valid boolean value."
  );
  const open = page.getByRole("group", { name: "State 1" });
  const closed = page.getByRole("group", { name: "State 2" });
  await open.getByLabel("Incoming value").selectOption("true");
  await open.getByLabel("Display label").fill("Valve passing");
  await closed
    .getByLabel("Incoming value")
    .selectOption("false");
  await page
    .getByRole("button", { name: "Apply binding" })
    .click();
  await expect(
    page.getByText("stand.Valve.One", { exact: true })
  ).toBeVisible();

  const pipe = page.locator(
    '.react-flow__edge[data-id="pt101-line"]'
  );
  await pipe.locator(".react-flow__edge-interaction").click();
  await page
    .getByLabel("Pipe legend label")
    .fill("Instrumentation");
  await page.getByLabel("Pipe width (px)").fill("5");
  await page.getByLabel("Pipe width (px)").press("Tab");

  await page
    .getByRole("button", { name: "Save", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Save as v2" })
    .click();
  await expect(
    page.getByText("Saved Editor test v2.")
  ).toBeVisible();
  await page.reload();

  await expect(valve).toContainText("PV999");
  await expect(valve.locator("[data-flipped]")).toHaveAttribute(
    "data-flipped",
    "true"
  );
  await expect(port).toHaveAttribute(
    "data-handlepos",
    portSide!
  );
  await expect(
    pipe.locator(".react-flow__edge-path")
  ).toHaveCSS("stroke-width", "5px");
  const viewport = page.locator(".react-flow__viewport");
  const beforeResize = await viewport.getAttribute("style");
  await page.setViewportSize({ width: 980, height: 700 });
  await expect(viewport).not.toHaveAttribute(
    "style",
    beforeResize!
  );
  await expect(
    pipe.locator(".react-flow__edge-path")
  ).toBeVisible();

  await page
    .getByRole("button", { name: "Export", exact: true })
    .click();
  await page.getByRole("radio", { name: /JSON/ }).check();
  const pending = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Export JSON" })
    .click();
  const download = await pending;
  const exported = parseDiagram(
    await readFile((await download.path())!, "utf8")
  );
  expect(
    exported.equipment.find(
      (item) => item.id === "pneumatic-valve1"
    )
  ).toMatchObject({
    orientation: { rotation: 270, flipX: true },
    binding: {
      topic: "stand.Valve.One",
      valueType: "boolean",
      states: [
        {
          value: true,
          label: "Valve passing",
          visualState: "open"
        },
        {
          value: false,
          label: "Closed",
          visualState: "closedPV1"
        }
      ]
    }
  });
  expect(
    exported.connections.find(
      (item) => item.id === "pt101-line"
    )
  ).toMatchObject({
    targetHandle: "bottom-target",
    legendLabel: "Instrumentation",
    strokeWidth: 5
  });
});
