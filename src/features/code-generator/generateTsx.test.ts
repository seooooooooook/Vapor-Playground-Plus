import { parse } from "@babel/parser";
import { describe, expect, it } from "vitest";
import type { CanvasDocument } from "../../shared/types";
import { buildTsxAst, generateTsx } from "./generateTsx";

function createDocument(document: CanvasDocument) {
  return document;
}

describe("generateTsx", () => {
  it("generates a full TSX file for an empty canvas", async () => {
    const code = await generateTsx(createDocument({ rootIds: [], nodesById: {} }));

    expect(code).toContain("export function GeneratedView()");
    expect(code).toContain("Add components to generate TSX.");
  });

  it("generates nested Card, Button, and TextInput TSX", async () => {
    const code = await generateTsx(
      createDocument({
        rootIds: ["card-1"],
        nodesById: {
          "card-1": {
            id: "card-1",
            definitionId: "card",
            props: { title: { type: "string", value: "Project overview" } },
            childIds: ["button-1", "text-input-1"],
          },
          "button-1": {
            id: "button-1",
            definitionId: "button",
            props: {
              variant: { type: "string", value: "primary" },
              disabled: { type: "boolean", value: false },
            },
            childIds: [],
            textContent: "Save",
          },
          "text-input-1": {
            id: "text-input-1",
            definitionId: "text-input",
            props: {
              placeholder: { type: "string", value: "Email" },
              disabled: { type: "boolean", value: true },
            },
            childIds: [],
          },
        },
      }),
    );

    expect(code).toContain(
      'import { Button, Card as VaporCard, TextInput } from "@vapor-ui/core";',
    );
    expect(code).toContain('<VaporCard title="Project overview">');
    expect(code).toContain('<Button variant="primary">Save</Button>');
    expect(code).toContain('<TextInput placeholder="Email" disabled={true} />');
  });

  it("generates expression, object, and array props", async () => {
    const code = await generateTsx(
      createDocument({
        rootIds: ["button-1"],
        nodesById: {
          "button-1": {
            id: "button-1",
            definitionId: "button",
            props: {
              variant: { type: "expression", value: "buttonVariant" },
              disabled: { type: "boolean", value: true },
              count: { type: "number", value: 3 },
              style: { type: "object", value: "({ color: 'red' })" },
              items: { type: "array", value: "['one', 'two']" },
            },
            childIds: [],
            textContent: "Submit",
          },
        },
      }),
    );

    expect(code).toContain("variant={buttonVariant}");
    expect(code).toContain("disabled={true}");
    expect(code).toContain("count={3}");
    expect(code).toContain("style={{");
    expect(code).toContain('color: "red"');
    expect(code).toContain('items={["one", "two"]}');
  });

  it("builds a TSX AST that can be generated", () => {
    const ast = buildTsxAst(createDocument({ rootIds: [], nodesById: {} }));

    expect(ast.type).toBe("File");
  });

  it("generates parseable TSX", async () => {
    const code = await generateTsx(
      createDocument({
        rootIds: ["checkbox-1"],
        nodesById: {
          "checkbox-1": {
            id: "checkbox-1",
            definitionId: "checkbox",
            props: { checked: { type: "boolean", value: true } },
            childIds: [],
            textContent: "Enable notifications",
          },
        },
      }),
    );

    expect(() =>
      parse(code, {
        sourceType: "module",
        plugins: ["jsx", "typescript"],
      }),
    ).not.toThrow();
  });

  it("excludes preview-only props from generated TSX", async () => {
    const code = await generateTsx(
      createDocument({
        rootIds: ["dialog-1", "table-1"],
        nodesById: {
          "dialog-1": {
            id: "dialog-1",
            definitionId: "dialog",
            props: {
              defaultOpen: { type: "boolean", value: true },
              modal: { type: "boolean", value: true },
            },
            childIds: [],
          },
          "table-1": {
            id: "table-1",
            definitionId: "table",
            props: {
              rows: { type: "number", value: 10 },
              columns: { type: "number", value: 4 },
              striped: { type: "boolean", value: true },
            },
            childIds: [],
          },
        },
      }),
    );

    expect(code).not.toContain("defaultOpen");
    expect(code).not.toContain("rows=");
    expect(code).not.toContain("columns=");
    expect(code).toContain("modal={true}");
    expect(code).toContain("striped={true}");
  });
});
