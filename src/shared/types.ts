export type CanvasNodeId = string;

export type ComponentChildMode = "none" | "text" | "nodes";

export type ComponentType = "basic" | "container" | "overlay" | "data-display";

export type ComponentCategory = "Basic" | "Container" | "Overlay" | "Data Display";

export type ComponentRendererKey =
  | "basic"
  | "container"
  | "overlay"
  | "data-display";

export type ImportSpec = {
  source: string;
  importName: string;
  localName?: string;
};

export type StringValue = {
  type: "string";
  value: string;
};

export type BooleanValue = {
  type: "boolean";
  value: boolean;
};

export type NumberValue = {
  type: "number";
  value: number;
};

export type ExpressionValue = {
  type: "expression";
  value: string;
};

export type ObjectValue = {
  type: "object";
  value: string;
};

export type ArrayValue = {
  type: "array";
  value: string;
};

export type PropValue =
  | StringValue
  | BooleanValue
  | NumberValue
  | ExpressionValue
  | ObjectValue
  | ArrayValue;

export type PropDefinition =
  | {
      name: string;
      label: string;
      type: "text";
      defaultValue: string;
      isPreviewOnly?: boolean;
    }
  | {
      name: string;
      label: string;
      type: "boolean";
      defaultValue: boolean;
      isPreviewOnly?: boolean;
    }
  | {
      name: string;
      label: string;
      type: "select";
      defaultValue: string;
      options: string[];
      isPreviewOnly?: boolean;
    }
  | {
      name: string;
      label: string;
      type: "number";
      defaultValue: number;
      isPreviewOnly?: boolean;
    }
  | {
      name: string;
      label: string;
      type: "expression" | "object" | "array";
      defaultValue: string;
      isPreviewOnly?: boolean;
    };

export type ComponentDefinition = {
  id: string;
  displayName: string;
  importSpec: ImportSpec;
  jsxName?: string;
  description: string;
  type: ComponentType;
  category: ComponentCategory;
  renderer: ComponentRendererKey;
  childMode: ComponentChildMode;
  defaultChildren?: string;
  props: PropDefinition[];
};

export type CanvasNode = {
  id: CanvasNodeId;
  definitionId: string;
  props: Record<string, PropValue>;
  childIds: CanvasNodeId[];
  textContent?: string;
};

export type CanvasDocument = {
  rootIds: CanvasNodeId[];
  nodesById: Record<CanvasNodeId, CanvasNode>;
};
