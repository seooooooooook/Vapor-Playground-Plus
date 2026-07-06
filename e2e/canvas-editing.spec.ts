import { expect, type Page, test } from "@playwright/test";

const componentIdByName: Record<string, string> = {
  Text: "text",
  Textarea: "textarea",
  Breadcrumb: "breadcrumb",
  Switch: "switch",
  Spinner: "spinner",
};

async function addComponent(page: Page, name: keyof typeof componentIdByName) {
  const button = page.getByRole("button", { name: `Add ${name}` });

  await button.scrollIntoViewIfNeeded();
  await button.click();
  await expect(page.getByTestId(`canvas-node-${componentIdByName[name]}`).last()).toBeVisible();
}

async function getGeneratedCode(page: Page) {
  await expect(page.getByTestId("generated-code")).toBeVisible();
  return page.getByTestId("generated-code").innerText();
}

test("Text를 캔버스에서 직접 편집하면 Props와 Generated JSX가 즉시 동기화된다", async ({
  page,
}) => {
  await page.goto("/");

  await addComponent(page, "Text");

  const canvasText = page.getByTestId("canvas-node-text").first();
  await canvasText.click();
  const editInput = canvasText.getByRole("textbox");

  await expect(editInput).toBeVisible();
  await editInput.fill("Hello from canvas");
  await editInput.blur();

  await expect(page.getByLabel("Text")).toHaveValue("Hello from canvas");

  const code = await getGeneratedCode(page);
  expect(code).toContain("<Text>Hello from canvas</Text>");
});

test("Textarea를 캔버스에서 편집하면 value Prop와 Generated JSX가 즉시 동기화된다", async ({
  page,
}) => {
  await page.goto("/");

  await addComponent(page, "Textarea");

  const canvasTextarea = page
    .getByTestId("canvas-node-textarea")
    .locator("textarea");

  await expect(canvasTextarea).toBeVisible();
  await canvasTextarea.fill("Hello World");

  await expect(page.getByLabel("Value")).toHaveValue("Hello World");

  const code = await getGeneratedCode(page);
  expect(code).toContain('<Textarea value="Hello World" />');
});

