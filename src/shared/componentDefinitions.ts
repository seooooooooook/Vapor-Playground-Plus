import type { ComponentDefinition } from "./types";

export const componentDefinitions: ComponentDefinition[] = [
  {
    id: "button",
    displayName: "Button",
    importName: "Button",
    description: "Primary action or secondary command.",
    acceptsChildren: true,
    defaultChildren: "Create project",
    props: [
      {
        name: "variant",
        label: "Variant",
        type: "select",
        defaultValue: "primary",
        options: ["primary", "secondary", "ghost"],
      },
      {
        name: "disabled",
        label: "Disabled",
        type: "boolean",
        defaultValue: false,
      },
    ],
  },
  {
    id: "input",
    displayName: "Input",
    importName: "Input",
    description: "Single-line text field.",
    acceptsChildren: false,
    props: [
      {
        name: "placeholder",
        label: "Placeholder",
        type: "text",
        defaultValue: "Enter value",
      },
      {
        name: "disabled",
        label: "Disabled",
        type: "boolean",
        defaultValue: false,
      },
    ],
  },
  {
    id: "select",
    displayName: "Select",
    importName: "Select",
    description: "Compact option picker.",
    acceptsChildren: false,
    props: [
      {
        name: "placeholder",
        label: "Placeholder",
        type: "text",
        defaultValue: "Choose an option",
      },
      {
        name: "disabled",
        label: "Disabled",
        type: "boolean",
        defaultValue: false,
      },
    ],
  },
  {
    id: "checkbox",
    displayName: "Checkbox",
    importName: "Checkbox",
    description: "Binary preference control.",
    acceptsChildren: true,
    defaultChildren: "Enable notifications",
    props: [
      {
        name: "checked",
        label: "Checked",
        type: "boolean",
        defaultValue: false,
      },
    ],
  },
  {
    id: "card",
    displayName: "Card",
    importName: "Card",
    description: "Container for related content.",
    acceptsChildren: true,
    defaultChildren: "Card content",
    props: [
      {
        name: "title",
        label: "Title",
        type: "text",
        defaultValue: "Project overview",
      },
    ],
  },
];

export function getComponentDefinition(definitionId: string) {
  return componentDefinitions.find((definition) => definition.id === definitionId);
}

export function getDefaultProps(definition: ComponentDefinition) {
  return Object.fromEntries(
    definition.props.map((prop) => [prop.name, prop.defaultValue]),
  );
}
