import { expect, type Locator, type Page, test } from "@playwright/test";

const componentIdByName: Record<string, string> = {
  Box: "box",
  Button: "button",
  Card: "card",
  Flex: "flex",
  TextInput: "text-input",
};

async function addComponent(page: Page, name: keyof typeof componentIdByName) {
  await page.getByRole("button", { name: `Add ${name}` }).scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: `Add ${name}` }).click();
  await expect(page.getByTestId(`canvas-node-${componentIdByName[name]}`).last()).toBeVisible();
}

async function getGeneratedCode(page: Page) {
  await expect(page.getByTestId("generated-code")).toBeVisible();
  return page.getByTestId("generated-code").innerText();
}

async function dragLocatorToLocator(page: Page, source: Locator, target: Locator) {
  await source.scrollIntoViewIfNeeded();
  await target.scrollIntoViewIfNeeded();

  const sourceBox = await source.boundingBox();
  const targetBox = await target.boundingBox();

  expect(sourceBox).not.toBeNull();
  expect(targetBox).not.toBeNull();

  if (!sourceBox || !targetBox) {
    return;
  }

  await page.mouse.move(
    sourceBox.x + sourceBox.width / 2,
    sourceBox.y + sourceBox.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    targetBox.x + targetBox.width / 2,
    targetBox.y + targetBox.height / 2,
    { steps: 12 },
  );
  await page.mouse.up();
}

async function dragLocatorToPoint(
  page: Page,
  source: Locator,
  point: { x: number; y: number },
) {
  await source.scrollIntoViewIfNeeded();
  const sourceBox = await source.boundingBox();

  expect(sourceBox).not.toBeNull();

  if (!sourceBox) {
    return;
  }

  await page.mouse.move(
    sourceBox.x + sourceBox.width / 2,
    sourceBox.y + sourceBox.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(point.x, point.y, { steps: 12 });
  await page.mouse.up();
}

async function dragPaletteComponentIntoFirstContainer(page: Page, name: string) {
  const source = page.getByRole("button", { name: `Add ${name}` });
  const target = page.locator('[data-testid^="node-drop-zone-"]').first();

  await dragLocatorToLocator(page, source, target);
}

async function selectCanvasNode(page: Page, componentName: string) {
  await page.getByTestId(`canvas-node-${componentIdByName[componentName]}`).last().click();
}

function dragHandle(page: Page, componentName: string) {
  return page.locator(`button[aria-label="Drag ${componentName}"]`);
}

async function childCount(container: Locator, childTestId: string) {
  return container.locator(`[data-testid="${childTestId}"]`).count();
}

async function directRootNodeIds(page: Page) {
  return page.getByTestId("canvas-drop-zone").evaluate((element) =>
    Array.from(element.children)
      .map((child) => child.getAttribute("data-testid"))
      .filter(Boolean),
  );
}

async function nestedNodeIds(container: Locator) {
  return container.evaluate((element) =>
    Array.from(element.querySelectorAll('[data-testid^="canvas-node-"]')).map(
      (child) => child.getAttribute("data-testid"),
    ),
  );
}

test.describe("Generated TSX", () => {
  test("Button, TextInput, Card 추가 후 생성 실패 메시지가 없어야 한다", async ({
    page,
  }) => {
    await page.goto("/");

    await addComponent(page, "Button");
    await addComponent(page, "TextInput");
    await addComponent(page, "Card");

    const code = await getGeneratedCode(page);

    expect(code).not.toContain("Unable to generate");
    expect(code).toContain("import {");
    expect(code).toContain("Button");
    expect(code).toContain("TextInput");
    expect(code).toContain("VaporCard");
    expect(code).toContain("export function GeneratedView()");
  });
});

test.describe("숫자 Props 입력", () => {
  test("Flex gap, width, height 숫자 입력은 Canvas에서 CSS length로 적용되어야 한다", async ({
    page,
  }) => {
    await page.goto("/");

    await addComponent(page, "Flex");

    await page.getByLabel("Gap").fill("16");

    const widthControlCount = await page.getByLabel("Width").count();
    const heightControlCount = await page.getByLabel("Height").count();
    expect.soft(widthControlCount, "Flex Props에 Width 입력이 있어야 한다").toBeGreaterThan(0);
    expect
      .soft(heightControlCount, "Flex Props에 Height 입력이 있어야 한다")
      .toBeGreaterThan(0);

    if (widthControlCount > 0) {
      await page.getByLabel("Width").fill("320");
    }

    if (heightControlCount > 0) {
      await page.getByLabel("Height").fill("120");
    }

    const flexPreview = page.getByTestId("canvas-node-flex").first();
    const computedStyle = await flexPreview.evaluate((element) => {
      const style = window.getComputedStyle(element);
      return {
        gap: style.gap,
        width: style.width,
        height: style.height,
      };
    });

    expect(computedStyle.gap).toBe("16px");

    if (widthControlCount > 0) {
      expect(computedStyle.width).toBe("320px");
    }

    if (heightControlCount > 0) {
      expect(computedStyle.height).toBe("120px");
    }
  });
});

test.describe("컨테이너 Drag & Drop", () => {
  test("Root 컴포넌트를 Flex 내부로 이동할 수 있어야 한다", async ({ page }) => {
    await page.goto("/");

    await addComponent(page, "Flex");
    await addComponent(page, "TextInput");

    await selectCanvasNode(page, "TextInput");
    await dragLocatorToLocator(
      page,
      dragHandle(page, "TextInput"),
      page.locator('[data-testid^="node-drop-zone-"]').first(),
    );

    await expect
      .poll(() => childCount(page.getByTestId("canvas-node-flex"), "canvas-node-text-input"))
      .toBeGreaterThan(0);
  });

  test("Flex 내부 컴포넌트를 Root Canvas로 이동할 수 있어야 한다", async ({ page }) => {
    await page.goto("/");

    await addComponent(page, "Flex");
    await dragPaletteComponentIntoFirstContainer(page, "Button");
    await dragPaletteComponentIntoFirstContainer(page, "TextInput");

    await selectCanvasNode(page, "TextInput");
    const canvasBox = await page.getByTestId("canvas-drop-zone").boundingBox();
    expect(canvasBox).not.toBeNull();

    if (!canvasBox) {
      return;
    }

    await dragLocatorToPoint(page, dragHandle(page, "TextInput"), {
      x: canvasBox.x + canvasBox.width / 2,
      y: canvasBox.y + canvasBox.height - 32,
    });

    await expect
      .poll(() => childCount(page.getByTestId("canvas-node-flex"), "canvas-node-text-input"))
      .toBe(0);
    await expect.poll(() => directRootNodeIds(page)).toContain("canvas-node-text-input");
  });

  test("Container A 내부 컴포넌트를 Container B 내부로 이동할 수 있어야 한다", async ({
    page,
  }) => {
    await page.goto("/");

    await addComponent(page, "Box");
    await addComponent(page, "Flex");

    const boxDropZone = page.locator('[data-testid^="node-drop-zone-"]').first();
    const flexDropZone = page.locator('[data-testid^="node-drop-zone-"]').nth(1);
    await dragLocatorToLocator(page, page.getByRole("button", { name: "Add Button" }), boxDropZone);

    await selectCanvasNode(page, "Button");
    await dragLocatorToLocator(
      page,
      dragHandle(page, "Button"),
      flexDropZone,
    );

    await expect
      .poll(() => childCount(page.getByTestId("canvas-node-box"), "canvas-node-button"))
      .toBe(0);
    await expect
      .poll(() => childCount(page.getByTestId("canvas-node-flex"), "canvas-node-button"))
      .toBeGreaterThan(0);
  });

  test("같은 Container 내부에서 순서를 변경할 수 있어야 한다", async ({ page }) => {
    await page.goto("/");

    await addComponent(page, "Flex");
    await dragPaletteComponentIntoFirstContainer(page, "Button");
    await dragPaletteComponentIntoFirstContainer(page, "TextInput");

    await selectCanvasNode(page, "TextInput");
    await dragLocatorToLocator(
      page,
      dragHandle(page, "TextInput"),
      page.getByTestId("canvas-node-button").first(),
    );

    await expect.poll(() => nestedNodeIds(page.getByTestId("canvas-node-flex"))).toEqual([
      "canvas-node-text-input",
      "canvas-node-button",
    ]);
  });
});
