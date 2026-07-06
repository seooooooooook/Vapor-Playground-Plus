export type PropValue = string | boolean | number;

export type PropDefinition =
  | {
      name: string;
      label: string;
      type: "text";
      defaultValue: string;
    }
  | {
      name: string;
      label: string;
      type: "boolean";
      defaultValue: boolean;
    }
  | {
      name: string;
      label: string;
      type: "select";
      defaultValue: string;
      options: string[];
    };

export type ComponentDefinition = {
  id: string;
  displayName: string;
  importName: string;
  description: string;
  acceptsChildren: boolean;
  defaultChildren?: string;
  props: PropDefinition[];
};

export type CanvasNode = {
  id: string;
  definitionId: string;
  props: Record<string, PropValue>;
  children?: string;
};
