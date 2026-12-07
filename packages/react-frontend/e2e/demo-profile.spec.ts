import { expect, test } from "@playwright/test";

test("switches demo roles, creates a team, and manages sample members and invites locally", async ({
  page
}) => {
  const apiRequests: string[] = [];
  await page.route("**/api/**", (route) => {
    apiRequests.push(route.request().url());
    return route.abort();
  });
  await page.goto("/?pipelineDemo=1");
  await page
    .getByRole("button", { name: "Continue as demo editor" })
    .click();
  const profile = page.getByRole("button", {
    name: "Profile & teams"
  });
  const users = page.getByRole("button", {
    name: "Users & Roles"
  });
  await profile.click();

  await expect(
    page.getByRole("heading", { name: "Demo profile" })
  ).toBeVisible();
  await expect(
    page.getByText("demo@example.test")
  ).toBeVisible();
  await expect(users).toHaveCount(0);
  await page.getByLabel("Display name").fill("Demo Lead");
  await page.getByRole("button", { name: "Save name" }).click();
  await page.getByLabel("Preview role").selectOption("admin");
  await expect(users).toBeVisible();

  await page.getByLabel("Team name").fill("Demo test crew");
  await page
    .getByRole("button", { name: "Create team" })
    .click();
  const team = page.getByRole("region", {
    name: "Demo test crew"
  });
  await expect(team.getByText("Demo Lead")).toBeVisible();
  await team
    .getByLabel("Add member to Demo test crew")
    .selectOption({ label: "Sam Rivera" });
  await team
    .getByRole("button", { name: "Add member" })
    .click();
  await expect(team.getByText("Sam Rivera")).toBeVisible();
  await expect(team.getByText("Editor")).toBeVisible();

  await users.click();
  await page
    .getByRole("button", { name: "Change role for Sam Rivera" })
    .click();
  const change = page.getByRole("dialog");
  await change
    .getByRole("radio", { name: /^Operator/ })
    .check();
  await change
    .getByRole("button", { name: "Make operator" })
    .click();
  await expect(
    page.getByText("Sam Rivera is now an operator.")
  ).toBeVisible();

  await page
    .getByRole("button", { name: "Invite member" })
    .click();
  const invite = page.getByRole("dialog");
  await invite
    .getByLabel("Demo email")
    .fill("new-member@example.test");
  await invite
    .getByRole("button", { name: "Save demo invite" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Pending invites" })
  ).toBeVisible();
  await expect(
    page.getByText(
      /Demo invite saved for new-member@example.test/
    )
  ).toBeVisible();

  await profile.click();
  await expect(
    team.getByText("Operator", { exact: true })
  ).toBeVisible();
  await page.getByLabel("Preview role").selectOption("viewer");
  await expect(
    page.getByRole("button", { name: "Create team" })
  ).toHaveCount(0);
  await expect(users).toHaveCount(0);
  await page
    .getByRole("navigation", { name: "Pages" })
    .getByRole("button", { name: "Diagrams" })
    .click();
  await page
    .getByRole("button", { name: "Open live view" })
    .click();
  await expect(
    page.getByText("View only · editing is disabled")
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Save", exact: true })
  ).toHaveCount(0);
  expect(apiRequests).toEqual([]);
});

test("opens the existing Users & Roles screen directly with a sample roster and pending invites", async ({
  page
}) => {
  const apiRequests: string[] = [];
  await page.route("**/api/**", (route) => {
    apiRequests.push(route.request().url());
    return route.abort();
  });

  await page.goto("/?pipelineDemo=1");
  await page
    .getByRole("button", { name: "Continue as demo admin" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Users & Roles" })
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Invite member" })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "What each role can do" })
  ).toBeVisible();
  await expect(page.getByRole("row")).toHaveCount(3);
  await expect(
    page.getByRole("heading", { name: "Pending invites" })
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /^Revoke invite for / })
  ).toHaveCount(2);
  await page
    .getByRole("button", {
      name: "Revoke invite for casey@example.test"
    })
    .click();
  await expect(
    page.getByRole("button", { name: /^Revoke invite for / })
  ).toHaveCount(1);
  expect(apiRequests).toEqual([]);
});
