import { expect, type Locator, type Page, test } from "@playwright/test";

const componentIdByName = {
  Flex: "flex",
  Box: "box",
  Card: "card",
  Grid: "grid",
  Spinner: "spinner",
  Skeleton: "skeleton",
};

const containerNames = ["Flex", "Box", "Card", "Grid"] as const;

type ComponentName = keyof typeof componentIdByName;
type ContainerName = (typeof containerNames)[number];

type ChildName = Extract<ComponentName, "Spinner" | "Skeleton">;

async function addComponent(page: Page, name: ComponentName) {
  const addButton = page.getByRole("button", { name: `Add ${name}` });

  await addButton.scrollIntoViewIfNeeded();
  await addButton.click();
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

async function setTextProp(page: Page, label: string, value: string) {
  await page.getByLabel(label).fill(value);
}

async function setSelectValue(page: Page, label: string, value: string) {
  await page.getByLabel(label).selectOption(value);
}

async function getDropZoneForContainer(page: Page, containerName: ContainerName) {
  const containerNode = page
    .getByTestId(`canvas-node-${componentIdByName[containerName]}`)
    .last();
  return containerNode.locator('[data-testid^="node-drop-zone-"]').first();
}

async function addChildToContainer(
  page: Page,
  containerName: ContainerName,
  childName: ChildName,
) {
  await addComponent(page, containerName);

  const dropZone = await getDropZoneForContainer(page, containerName);
  await dragLocatorToLocator(
    page,
    page.getByRole("button", { name: `Add ${childName}` }),
    dropZone,
  );

  await expect(
    page.getByTestId(`canvas-node-${componentIdByName[childName]}`).last(),
  ).toBeVisible();

  await page
    .getByTestId(`canvas-node-${componentIdByName[childName]}`)
    .last()
    .click();
}

async function getNumericComputedValue(node: Locator, property: string) {
  const value = await node.evaluate((element, propertyName) => {
    return window.getComputedStyle(element).getPropertyValue(propertyName);
  }, property);

  return parseFloat(value);
}

test("Spinner: Root Canvas 추가·속성 변경·JSX 생성", async ({ page }) => {
  await page.goto("/");

  await addComponent(page, "Spinner");

  await setSelectValue(page, "Size", "lg");
  await setSelectValue(page, "Color Palette", "inverse");

  const spinner = page
    .getByTestId("canvas-node-spinner")
    .last()
    .locator("[role=status]")
    .first();

  const width = await getNumericComputedValue(spinner, "width");
  const height = await getNumericComputedValue(spinner, "height");

  expect(width).toBeGreaterThan(20);
  expect(height).toBeGreaterThan(20);

  const code = await getGeneratedCode(page);
  expect(code).toContain("<Spinner");
  expect(code).toContain('size="lg"');
  expect(code).toContain('colorPalette="inverse"');
});

test("Skeleton: Root Canvas 추가·속성 변경·JSX 생성", async ({ page }) => {
  await page.goto("/");

  await addComponent(page, "Skeleton");

  await setSelectValue(page, "Shape", "square");
  await setSelectValue(page, "Animation", "pulse");
  await setSelectValue(page, "Size", "xl");
  await setTextProp(page, "$css", "{ width: '220px', height: '38px' }");

  const skeleton = page
    .getByTestId("canvas-node-skeleton")
    .last()
    .locator("div")
    .first();

  const width = await getNumericComputedValue(skeleton, "width");
  const height = await getNumericComputedValue(skeleton, "height");
  const className = (await skeleton.getAttribute("class")) ?? "";
  const borderRadius = await skeleton.evaluate(
    (element) => getComputedStyle(element).borderRadius,
  );

  expect(width).toBe(220);
  expect(height).toBe(38);
  expect(className).toContain("animate-pulse");
  expect(borderRadius).toBe("0px");

  const code = await getGeneratedCode(page);
  expect(code).toContain("<Skeleton");
  expect(code).toContain('shape="square"');
  expect(code).toContain('animation="pulse"');
  expect(code).toContain('size="xl"');
  expect(code).toMatch(/\$css=\{\{[^}]*220px[^}]*\}\}/);
});

containerNames.forEach((containerName) => {
  test(`${containerName} 내부에서 Spinner가 깨짐 없이 렌더링되어야 한다`, async ({ page }) => {
    await page.goto("/");

    await addChildToContainer(page, containerName, "Spinner");

    const spinner = page
      .getByTestId("canvas-node-spinner")
      .last()
      .locator("[role=status]")
      .first();

    const defaultWidth = await getNumericComputedValue(spinner, "width");
    expect(defaultWidth).toBeGreaterThan(0);

    await setSelectValue(page, "Size", "xl");
    const xlWidth = await getNumericComputedValue(spinner, "width");

    expect(xlWidth).toBeGreaterThan(defaultWidth);
  });

  test(`${containerName} 내부에서 Skeleton이 폭/높이 조절과 애니메이션을 유지해야 한다`, async ({ page }) => {
    await page.goto("/");

    await addChildToContainer(page, containerName, "Skeleton");

    await setTextProp(page, "$css", "{ width: '180px', height: '28px' }");
    await setSelectValue(page, "Shape", "rounded");
    await setSelectValue(page, "Animation", "shimmer");

    const skeleton = page
      .getByTestId("canvas-node-skeleton")
      .last()
      .locator("div")
      .first();
    const width = await getNumericComputedValue(skeleton, "width");
    const className = (await skeleton.getAttribute("class")) ?? "";

    expect(width).toBe(180);
    expect(className).toContain("bg-gradient-to-r");
    expect(className).toContain("animate-pulse");

    const code = await getGeneratedCode(page);
    expect(code).toContain("<Skeleton");
    expect(code).toContain('animation="shimmer"');
    expect(code).toMatch(/\$css=\{\{[^}]*180px[^}]*\}\}/);
  });
});
