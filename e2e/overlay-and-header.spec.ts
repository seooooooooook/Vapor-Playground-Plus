import { expect, type Page, test } from "@playwright/test";

const componentIdByName: Record<string, string> = {
  AlertDialog: "alert-dialog",
  Dialog: "dialog",
  Drawer: "drawer",
  Popover: "popover",
  Toast: "toast",
  Tooltip: "tooltip",
};

async function addComponent(page: Page, name: keyof typeof componentIdByName) {
  const button = page.getByRole("button", { name: `Add ${name}` });

  await button.scrollIntoViewIfNeeded();
  await button.click();
  await expect(page.getByTestId(`canvas-node-${componentIdByName[name]}`).last()).toBeVisible();
}

async function setBooleanProp(page: Page, label: string, checked: boolean) {
  const checkbox = page.getByLabel(label);

  const isChecked = await checkbox.isChecked();

  if (isChecked === checked) {
    return;
  }

  if (checked) {
    await checkbox.check();
  } else {
    await checkbox.uncheck();
  }
}

async function setTextProp(page: Page, label: string, value: string) {
  await page.getByLabel(label).fill(value);
}

async function setNumberProp(page: Page, label: string, value: number | string) {
  await page.getByLabel(label).fill(String(value));
}

test.describe("Overlay 컴포넌트 인터랙션", () => {
  test("Dialog는 Trigger 클릭으로 열리고 Close 버튼으로 닫혀야 한다", async ({
    page,
  }) => {
    await page.goto("/");
    await addComponent(page, "Dialog");

    await page.getByRole("button", { name: "Open Dialog" }).click();
    await expect(
      page.locator("body").getByRole("dialog", { name: "Dialog" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Close Dialog" }).click();
    await expect(
      page.locator("body").getByRole("dialog", { name: "Dialog" }),
    ).toBeHidden();
  });

  test("Dialog defaultOpen=true에서도 닫기 버튼으로 닫혀야 한다", async ({
    page,
  }) => {
    await page.goto("/");
    await addComponent(page, "Dialog");

    await setBooleanProp(page, "Default Open", true);

    const dialog = page.locator("body").getByRole("dialog", { name: "Dialog" });
    await expect(dialog).toBeVisible();
    await page.getByRole("button", { name: "Close Dialog" }).click();
    await expect(dialog).toBeHidden();
  });

  test("AlertDialog는 Cancel과 Confirm으로 닫혀야 한다", async ({ page }) => {
    await page.goto("/");
    await addComponent(page, "AlertDialog");

    await page.getByRole("button", { name: "Open AlertDialog" }).click();
    await expect(
      page.locator("body").getByRole("alertdialog", { name: "Delete item?" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(
      page.locator("body").getByRole("alertdialog", { name: "Delete item?" }),
    ).toBeHidden();

    await page.getByRole("button", { name: "Open AlertDialog" }).click();
    await expect(
      page.locator("body").getByRole("alertdialog", { name: "Delete item?" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Confirm" }).click();
    await expect(
      page.locator("body").getByRole("alertdialog", { name: "Delete item?" }),
    ).toBeHidden();
  });

  test("AlertDialog defaultOpen=true에서도 Cancel/Confirm 버튼이 동작해야 한다", async ({
    page,
  }) => {
    await page.goto("/");
    await addComponent(page, "AlertDialog");

    await setBooleanProp(page, "Default Open", true);

    const alertDialog = page.locator("body").getByRole("alertdialog", {
      name: "Delete item?",
    });
    await expect(alertDialog).toBeVisible();

    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(alertDialog).toBeHidden();

    await page.getByRole("button", { name: "Open AlertDialog" }).click();
    await expect(alertDialog).toBeVisible();
    await page.getByRole("button", { name: "Confirm" }).click();
    await expect(alertDialog).toBeHidden();
  });

  test("Drawer는 Trigger 클릭으로 열리고 Close 버튼으로 닫혀야 한다", async ({
    page,
  }) => {
    await page.goto("/");
    await addComponent(page, "Drawer");

    await page.getByRole("button", { name: "Open Drawer" }).click();
    await expect(
      page.locator("body").getByRole("dialog", { name: "Drawer title" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Close Drawer" }).click();
    await expect(
      page.locator("body").getByRole("dialog", { name: "Drawer title" }),
    ).toBeHidden();
  });

  test("Popover는 Trigger 클릭으로 열리고 외부 클릭으로 닫혀야 한다", async ({
    page,
  }) => {
    await page.goto("/");
    await addComponent(page, "Popover");

    await page.getByRole("button", { name: "Open Popover" }).click();
    await expect(
      page.locator("body").getByRole("dialog", { name: "Popover" }),
    ).toBeVisible();

    await page.getByTestId("canvas-drop-zone").click({ position: { x: 8, y: 8 } });
    await expect(
      page.locator("body").getByRole("dialog", { name: "Popover" }),
    ).toBeHidden();
  });

  test("Tooltip은 Hover 시 표시되고 Mouse Leave 시 숨겨져야 한다", async ({
    page,
  }) => {
    await page.goto("/");
    await addComponent(page, "Tooltip");

    await page.getByRole("button", { name: "Hover me" }).hover();
    await expect(page.getByRole("tooltip")).toBeVisible();

    await page.mouse.move(20, 20);
    await expect(page.getByRole("tooltip")).toBeHidden();
  });

  test("Toast는 Preview 버튼 클릭 시 표시되어야 한다", async ({ page }) => {
    await page.goto("/");
    await addComponent(page, "Toast");

    await page.getByRole("button", { name: "Show Toast" }).click();
    await expect(
      page.locator("body").getByRole("status", { name: "Toast" }),
    ).toContainText("Saved successfully");
  });

  test("Toast는 Duration 경과 시 자동으로 DOM에서 제거되어야 한다", async ({
    page,
  }) => {
    await page.goto("/");
    await addComponent(page, "Toast");
    await setNumberProp(page, "Duration", 450);

    await page.getByRole("button", { name: "Show Toast" }).click();
    const toast = page.locator("body").getByRole("status", { name: "Toast" });

    await expect(toast).toBeVisible();
    await expect(toast).toBeHidden({ timeout: 1800 });
  });

  test("여러 Toast가 각각 다른 Duration으로 순차적으로 종료되어야 한다", async ({
    page,
  }) => {
    await page.goto("/");

    await addComponent(page, "Toast");
    await setTextProp(page, "Message", "first toast");
    await setNumberProp(page, "Duration", 450);
    await page.getByRole("button", { name: "Show Toast" }).click();

    const firstToast = page
      .locator("body")
      .getByRole("status")
      .filter({ hasText: "first toast" });

    await expect(firstToast).toBeVisible();

    await addComponent(page, "Toast");
    await setTextProp(page, "Message", "second toast");
    await setNumberProp(page, "Duration", 900);
    await page.getByRole("button", { name: "Show Toast" }).last().click();

    const secondToast = page
      .locator("body")
      .getByRole("status")
      .filter({ hasText: "second toast" });

    await expect(secondToast).toBeVisible();
    await expect(firstToast).toBeHidden({ timeout: 1400 });
    await expect(firstToast).toBeHidden();
    await expect(secondToast).toBeVisible();
    await expect(secondToast).toBeHidden({ timeout: 2200 });
  });
});

test.describe("Header 기능", () => {
  test("Github 버튼은 새 탭 속성과 저장소 URL을 가져야 한다", async ({ page }) => {
    await page.goto("/");

    const githubLink = page.getByRole("link", { name: "Github" });

    await expect(githubLink).toBeVisible();
    await expect(githubLink).toHaveAttribute(
      "href",
      "https://github.com/seooooooooook/Vapor-Playground-Plus",
    );
    await expect(githubLink).toHaveAttribute("target", "_blank");
    await expect(githubLink).toHaveAttribute("rel", "noopener noreferrer");
  });
});
