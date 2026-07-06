import generate from "@babel/generator";
import { parseExpression } from "@babel/parser";
import * as t from "@babel/types";
import { format } from "prettier";
import * as prettierPluginBabel from "prettier/plugins/babel";
import * as prettierPluginEstree from "prettier/plugins/estree";
import {
  componentDefinitions,
  getComponentDefinition,
} from "../../shared/componentDefinitions";
import type {
  CanvasDocument,
  CanvasNode,
  ComponentDefinition,
  ImportSpec,
  PropValue,
} from "../../shared/types";

function getLocalName(importSpec: ImportSpec) {
  return importSpec.localName ?? importSpec.importName;
}

function buildJsxName(name: string): t.JSXIdentifier | t.JSXMemberExpression {
  const segments = name.split(".");

  return segments.slice(1).reduce<t.JSXIdentifier | t.JSXMemberExpression>(
    (object, property) =>
      t.jsxMemberExpression(object, t.jsxIdentifier(property)),
    t.jsxIdentifier(segments[0]),
  );
}

function buildImportDeclarations(importSpecs: ImportSpec[]) {
  const importsBySource = new Map<string, ImportSpec[]>();

  importSpecs.forEach((importSpec) => {
    const existingImports = importsBySource.get(importSpec.source) ?? [];
    importsBySource.set(importSpec.source, [...existingImports, importSpec]);
  });

  return Array.from(importsBySource.entries())
    .sort(([sourceA], [sourceB]) => sourceA.localeCompare(sourceB))
    .map(([source, sourceImports]) => {
      const uniqueImports = Array.from(
        new Map(
          sourceImports.map((importSpec) => [
            `${importSpec.importName}:${getLocalName(importSpec)}`,
            importSpec,
          ]),
        ).values(),
      ).sort((a, b) => a.importName.localeCompare(b.importName));

      return t.importDeclaration(
        uniqueImports.map((importSpec) =>
          t.importSpecifier(
            t.identifier(getLocalName(importSpec)),
            t.identifier(importSpec.importName),
          ),
        ),
        t.stringLiteral(source),
      );
    });
}

function collectImportSpecs(document: CanvasDocument) {
  const usedDefinitionIds = new Set<string>();

  function visit(nodeId: string) {
    const node = document.nodesById[nodeId];

    if (!node) {
      return;
    }

    usedDefinitionIds.add(node.definitionId);
    node.childIds.forEach(visit);
  }

  document.rootIds.forEach(visit);

  return componentDefinitions
    .filter((definition) => usedDefinitionIds.has(definition.id))
    .map((definition) => definition.importSpec);
}

function parseJsxExpression(value: string) {
  return parseExpression(value, {
    plugins: ["jsx", "typescript"],
  });
}

function buildAttributeValue(value: PropValue) {
  if (value.type === "string") {
    return t.stringLiteral(value.value);
  }

  if (value.type === "boolean") {
    return t.jsxExpressionContainer(t.booleanLiteral(value.value));
  }

  if (value.type === "number") {
    return t.jsxExpressionContainer(t.numericLiteral(value.value));
  }

  return t.jsxExpressionContainer(parseJsxExpression(value.value));
}

function shouldIncludeProp(value: PropValue) {
  if (value.type === "string") {
    return value.value !== "";
  }

  if (value.type === "boolean") {
    return value.value;
  }

  return value.value !== "";
}

function buildJsxAttributes(
  props: Record<string, PropValue>,
  definition: ComponentDefinition,
) {
  const propDefinitionsByName = new Map(
    definition.props.map((propDefinition) => [
      propDefinition.name,
      propDefinition,
    ]),
  );

  return Object.entries(props)
    .filter(([name, value]) => {
      if (propDefinitionsByName.get(name)?.isPreviewOnly) {
        return false;
      }

      return shouldIncludeProp(value);
    })
    .map(([name, value]) =>
      t.jsxAttribute(t.jsxIdentifier(name), buildAttributeValue(value)),
    );
}

function buildJsxElement(
  document: CanvasDocument,
  node: CanvasNode,
  definition: ComponentDefinition,
): t.JSXElement {
  const componentName = definition.jsxName ?? getLocalName(definition.importSpec);
  const jsxName = buildJsxName(componentName);
  const attributes = buildJsxAttributes(node.props, definition);
  const openingElement = t.jsxOpeningElement(
    jsxName,
    attributes,
    definition.childMode === "none",
  );
  const closingElement =
    definition.childMode === "none"
      ? null
      : t.jsxClosingElement(jsxName);

  if (definition.childMode === "text") {
    return t.jsxElement(openingElement, closingElement, [
      t.jsxText(node.textContent ?? ""),
    ]);
  }

  if (definition.childMode === "nodes") {
    return t.jsxElement(
      openingElement,
      closingElement,
      node.childIds
        .map((childId) => buildNodeElement(document, childId))
        .filter((child): child is t.JSXElement => Boolean(child)),
    );
  }

  return t.jsxElement(openingElement, closingElement, []);
}

function buildNodeElement(
  document: CanvasDocument,
  nodeId: string,
): t.JSXElement | null {
  const node = document.nodesById[nodeId];
  const definition = node ? getComponentDefinition(node.definitionId) : undefined;

  if (!node || !definition) {
    return null;
  }

  return buildJsxElement(document, node, definition);
}

function buildReturnElement(document: CanvasDocument) {
  if (document.rootIds.length === 0) {
    const emptyExpression = t.jsxEmptyExpression();
    emptyExpression.innerComments = [
      {
        type: "CommentBlock",
        value: " Add components to generate TSX. ",
      },
    ];

    return t.jsxElement(
      t.jsxOpeningElement(t.jsxIdentifier("div"), []),
      t.jsxClosingElement(t.jsxIdentifier("div")),
      [t.jsxExpressionContainer(emptyExpression)],
    );
  }

  return t.jsxElement(
    t.jsxOpeningElement(t.jsxIdentifier("div"), []),
    t.jsxClosingElement(t.jsxIdentifier("div")),
    document.rootIds
      .map((nodeId) => buildNodeElement(document, nodeId))
      .filter((node): node is t.JSXElement => Boolean(node)),
  );
}

function buildGeneratedViewDeclaration(document: CanvasDocument) {
  return t.exportNamedDeclaration(
    t.functionDeclaration(
      t.identifier("GeneratedView"),
      [],
      t.blockStatement([t.returnStatement(buildReturnElement(document))]),
    ),
  );
}

export function buildTsxAst(document: CanvasDocument): t.File {
  return t.file(
    t.program([
      ...buildImportDeclarations(collectImportSpecs(document)),
      buildGeneratedViewDeclaration(document),
    ]),
  );
}

export async function generateTsx(document: CanvasDocument) {
  const ast = buildTsxAst(document);
  const generated = generate(ast, { jsescOption: { minimal: true } }).code;

  return format(generated, {
    parser: "babel-ts",
    plugins: [prettierPluginBabel, prettierPluginEstree],
  });
}
