import { describe, expect, it } from "vitest";
import type { CanvasNode } from "../../shared/types";
import { generateJsx } from "./generateJsx";

describe("generateJsx", () => {
  it("returns an empty string for an empty canvas", () => {
    expect(generateJsx([])).toBe("");
  });

  it("generates JSX for a component with children and props", () => {
    const nodes: CanvasNode[] = [
      {
        id: "button-1",
        definitionId: "button",
        props: { variant: "primary", disabled: false },
        children: "Save",
      },
    ];

    expect(generateJsx(nodes)).toContain(
      '<Button variant="primary">Save</Button>',
    );
  });

  it("generates JSX for self-closing components", () => {
    const nodes: CanvasNode[] = [
      {
        id: "input-1",
        definitionId: "input",
        props: { placeholder: "Email", disabled: true },
      },
    ];

    expect(generateJsx(nodes)).toContain(
      '<Input placeholder="Email" disabled={true} />',
    );
  });

  it("sorts unique imports from selected components", () => {
    const nodes: CanvasNode[] = [
      { id: "input-1", definitionId: "input", props: { placeholder: "Name" } },
      {
        id: "button-1",
        definitionId: "button",
        props: { variant: "ghost" },
        children: "Submit",
      },
    ];

    expect(generateJsx(nodes)).toContain(
      'import { Button, Input } from "@vapor-ui/core";',
    );
  });
});
