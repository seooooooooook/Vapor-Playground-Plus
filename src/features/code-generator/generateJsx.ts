import { componentDefinitions } from "../../shared/componentDefinitions";
import type { CanvasNode, ComponentDefinition, PropValue } from "../../shared/types";

function formatPropValue(value: PropValue) {
  if (typeof value === "boolean") {
    return value ? "{true}" : "{false}";
  }

  if (typeof value === "number") {
    return `{${value}}`;
  }

  return JSON.stringify(value);
}

function formatProps(props: Record<string, PropValue>) {
  return Object.entries(props)
    .filter(([, value]) => value !== "" && value !== false)
    .map(([name, value]) => `${name}=${formatPropValue(value)}`)
    .join(" ");
}

function formatNode(node: CanvasNode, definition: ComponentDefinition) {
  const props = formatProps(node.props);
  const propSegment = props ? ` ${props}` : "";

  if (definition.acceptsChildren) {
    return `  <${definition.importName}${propSegment}>${node.children ?? ""}</${definition.importName}>`;
  }

  return `  <${definition.importName}${propSegment} />`;
}

export function generateJsx(nodes: CanvasNode[]) {
  if (nodes.length === 0) {
    return "";
  }

  const imports = new Set<string>();
  const body = nodes
    .map((node) => {
      const definition = componentDefinitions.find(
        (candidate) => candidate.id === node.definitionId,
      );

      if (!definition) {
        return null;
      }

      imports.add(definition.importName);
      return formatNode(node, definition);
    })
    .filter((line): line is string => Boolean(line));

  if (body.length === 0) {
    return "";
  }

  const importLine = `import { ${Array.from(imports).sort().join(", ")} } from "@vapor-ui/core";`;

  return `${importLine}

export function GeneratedView() {
  return (
    <div>
${body.join("\n")}
    </div>
  );
}`;
}
