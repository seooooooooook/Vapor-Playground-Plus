import { createPropValue } from "./propValues";
import type {
  ComponentCategory,
  ComponentChildMode,
  ComponentDefinition,
  ComponentRendererKey,
  ComponentType,
  PropDefinition,
} from "./types";

const sizeOptions = ["sm", "md", "lg", "xl"];
const colorPaletteOptions = [
  "primary",
  "secondary",
  "success",
  "warning",
  "danger",
  "contrast",
];
const foregroundOptions = [
  "normal-100",
  "normal-200",
  "hint-100",
  "hint-200",
  "primary-100",
  "primary-200",
  "secondary-100",
  "secondary-200",
  "success-100",
  "success-200",
  "warning-100",
  "warning-200",
  "danger-100",
  "danger-200",
  "contrast-100",
  "contrast-200",
  "white",
];
const typographyOptions = [
  "display1",
  "display2",
  "display3",
  "display4",
  "heading1",
  "heading2",
  "heading3",
  "heading4",
  "heading5",
  "heading6",
  "subtitle1",
  "subtitle2",
  "body1",
  "body2",
  "body3",
  "body4",
  "code1",
  "code2",
];
const alignOptions = ["start", "center", "end", "stretch", "baseline"];
const justifyOptions = [
  "start",
  "center",
  "end",
  "space-between",
  "space-around",
  "space-evenly",
];
const layoutDisplayOptions = [
  "block",
  "inline",
  "inline-block",
  "flex",
  "inline-flex",
  "grid",
  "none",
];

function textProp(
  name: string,
  label = name,
  defaultValue = "",
  isPreviewOnly = false,
): PropDefinition {
  return { name, label, type: "text", defaultValue, isPreviewOnly };
}

function booleanProp(
  name: string,
  label = name,
  defaultValue = false,
  isPreviewOnly = false,
): PropDefinition {
  return { name, label, type: "boolean", defaultValue, isPreviewOnly };
}

function numberProp(
  name: string,
  label = name,
  defaultValue = 0,
  isPreviewOnly = false,
): PropDefinition {
  return { name, label, type: "number", defaultValue, isPreviewOnly };
}

function selectProp(
  name: string,
  label: string,
  options: string[],
  defaultValue = "",
  isPreviewOnly = false,
): PropDefinition {
  return { name, label, type: "select", options, defaultValue, isPreviewOnly };
}

function objectProp(name: string, label = name, defaultValue = ""): PropDefinition {
  return { name, label, type: "object", defaultValue };
}

function expressionProp(
  name: string,
  label = name,
  defaultValue = "",
): PropDefinition {
  return { name, label, type: "expression", defaultValue };
}

function arrayProp(name: string, label = name, defaultValue = ""): PropDefinition {
  return { name, label, type: "array", defaultValue };
}

const commonProps = [
  textProp("className", "className"),
  objectProp("$css", "$css"),
];

const layoutSizeProps = [
  textProp("width", "Width"),
  textProp("height", "Height"),
  textProp("padding", "Padding"),
  textProp("margin", "Margin"),
];

const spinnerColorPaletteOptions = ["primary", "inverse"];
const skeletonAnimationOptions = ["none", "shimmer", "pulse"];
const skeletonShapeOptions = ["square", "rounded"];

const interactiveProps = [
  booleanProp("disabled", "Disabled"),
  booleanProp("invalid", "Invalid"),
  booleanProp("required", "Required"),
  booleanProp("readOnly", "Read Only"),
];

const containerDefinitionIds = new Set([
  "box",
  "flex",
  "grid",
  "h-stack",
  "v-stack",
  "card",
]);
const overlayDefinitionIds = new Set([
  "dialog",
  "alert-dialog",
  "drawer",
  "popover",
  "tooltip",
  "toast",
  "sheet",
]);
const dataDisplayDefinitionIds = new Set([
  "table",
  "pagination",
  "tabs",
  "accordion",
  "timeline",
]);

function getDefinitionType(id: string): ComponentType {
  if (containerDefinitionIds.has(id)) {
    return "container";
  }

  if (overlayDefinitionIds.has(id)) {
    return "overlay";
  }

  if (dataDisplayDefinitionIds.has(id)) {
    return "data-display";
  }

  return "basic";
}

function getCategory(type: ComponentType): ComponentCategory {
  if (type === "container") {
    return "Container";
  }

  if (type === "overlay") {
    return "Overlay";
  }

  if (type === "data-display") {
    return "Data Display";
  }

  return "Basic";
}

function getRenderer(type: ComponentType): ComponentRendererKey {
  return type;
}

function defineComponent(config: {
  id: string;
  displayName: string;
  description: string;
  type?: ComponentType;
  category?: ComponentCategory;
  renderer?: ComponentRendererKey;
  childMode?: ComponentChildMode;
  defaultChildren?: string;
  importName?: string;
  localName?: string;
  jsxName?: string;
  props?: PropDefinition[];
}): ComponentDefinition {
  const type = config.type ?? getDefinitionType(config.id);

  return {
    id: config.id,
    displayName: config.displayName,
    importSpec: {
      source: "@vapor-ui/core",
      importName: config.importName ?? config.displayName,
      localName: config.localName,
    },
    jsxName: config.jsxName,
    description: config.description,
    type,
    category: config.category ?? getCategory(type),
    renderer: config.renderer ?? getRenderer(type),
    childMode: config.childMode ?? "none",
    defaultChildren: config.defaultChildren,
    props: [...(config.props ?? []), ...commonProps],
  };
}

export const componentDefinitions: ComponentDefinition[] = [
  defineComponent({
    id: "box",
    displayName: "Box",
    description: "레이아웃과 스타일링을 위한 기본 컨테이너 컴포넌트입니다.",
    childMode: "nodes",
    props: [
      selectProp("display", "Display", layoutDisplayOptions),
      ...layoutSizeProps,
    ],
  }),
  defineComponent({
    id: "flex",
    displayName: "Flex",
    description: "플렉스박스 레이아웃을 구현하는 컨테이너입니다.",
    childMode: "nodes",
    props: [
      selectProp("direction", "Direction", ["row", "column", "row-reverse", "column-reverse"]),
      selectProp("alignItems", "Align Items", alignOptions),
      selectProp("justifyContent", "Justify Content", justifyOptions),
      textProp("gap", "Gap", "$150"),
      ...layoutSizeProps,
      booleanProp("inline", "Inline"),
      booleanProp("reverse", "Reverse"),
    ],
  }),
  defineComponent({
    id: "grid",
    displayName: "Grid",
    description: "CSS Grid 기반의 레이아웃 컴포넌트입니다.",
    childMode: "nodes",
    props: [
      textProp("templateColumns", "Template Columns", "repeat(2, 1fr)"),
      textProp("templateRows", "Template Rows"),
      textProp("gap", "Gap", "$150"),
      ...layoutSizeProps,
    ],
  }),
  defineComponent({
    id: "h-stack",
    displayName: "HStack",
    description: "수평으로 아이템을 배치하는 레이아웃 컴포넌트입니다.",
    childMode: "nodes",
    props: [
      textProp("gap", "Gap", "$150"),
      selectProp("alignItems", "Align Items", alignOptions),
      ...layoutSizeProps,
      booleanProp("inline", "Inline"),
      booleanProp("reverse", "Reverse"),
    ],
  }),
  defineComponent({
    id: "v-stack",
    displayName: "VStack",
    description: "수직으로 아이템을 배치하는 레이아웃 컴포넌트입니다.",
    childMode: "nodes",
    props: [
      textProp("gap", "Gap", "$150"),
      selectProp("alignItems", "Align Items", alignOptions),
      ...layoutSizeProps,
      booleanProp("inline", "Inline"),
      booleanProp("reverse", "Reverse"),
    ],
  }),
  defineComponent({
    id: "avatar",
    displayName: "Avatar",
    importName: "Avatar",
    jsxName: "Avatar.Root",
    description: "프로필 이미지 혹은 텍스트를 표시합니다.",
    props: [
      textProp("alt", "Alt", "Vapor"),
      textProp("src", "Src"),
      selectProp("shape", "Shape", ["square", "circle"], "circle"),
      selectProp("size", "Size", ["xs", "sm", "md", "lg", "xl"], "md"),
      textProp("name", "Name", "VP"),
    ],
  }),
  defineComponent({
    id: "badge",
    displayName: "Badge",
    description: "상태 또는 분류를 시각적으로 표시합니다.",
    childMode: "text",
    defaultChildren: "Active",
    props: [
      selectProp("variant", "Variant", ["fill", "outline", "subtle"], "fill"),
      selectProp("colorPalette", "Color Palette", colorPaletteOptions, "primary"),
      selectProp("size", "Size", sizeOptions, "md"),
    ],
  }),
  defineComponent({
    id: "breadcrumb",
    displayName: "Breadcrumb",
    importName: "Breadcrumb",
    jsxName: "Breadcrumb.Root",
    description: "현재 페이지 위치와 이동 경로를 표시합니다.",
    childMode: "none",
    props: [
      selectProp("size", "Size", sizeOptions, "md"),
      numberProp("itemCount", "Item Count", 3),
      textProp("currentItem", "Current Item", "Detail"),
      textProp("separator", "Separator", "/"),
    ],
  }),
  defineComponent({
    id: "button",
    displayName: "Button",
    description: "사용자가 주요 작업을 수행하도록 돕는 핵심 상호작용 요소입니다.",
    childMode: "text",
    defaultChildren: "Save",
    props: [
      selectProp("variant", "Variant", ["fill", "outline", "ghost"], "fill"),
      selectProp("colorPalette", "Color Palette", colorPaletteOptions, "primary"),
      selectProp("size", "Size", sizeOptions, "md"),
      booleanProp("disabled", "Disabled"),
      expressionProp("onClick", "onClick"),
    ],
  }),
  defineComponent({
    id: "callout",
    displayName: "Callout",
    description: "중요한 정보를 강조하여 전달하는 메시지 컴포넌트입니다.",
    childMode: "text",
    defaultChildren: "Important information",
    props: [
      selectProp("colorPalette", "Color Palette", colorPaletteOptions, "primary"),
      selectProp("size", "Size", sizeOptions, "md"),
      textProp("title", "Title", "Notice"),
    ],
  }),
  defineComponent({
    id: "card",
    displayName: "Card",
    localName: "VaporCard",
    description: "이미지와 텍스트, 액션을 담는 콘텐츠 컨테이너입니다.",
    childMode: "nodes",
    props: [
      textProp("title", "Title", "Project overview"),
      selectProp("variant", "Variant", ["outline", "surface", "ghost"], "outline"),
    ],
  }),
  defineComponent({
    id: "checkbox",
    displayName: "Checkbox",
    description: "복수 선택을 가능하게 하는 입력 컴포넌트입니다.",
    childMode: "text",
    defaultChildren: "Enable notifications",
    props: [
      booleanProp("checked", "Checked"),
      booleanProp("defaultChecked", "Default Checked"),
      ...interactiveProps,
    ],
  }),
  defineComponent({
    id: "collapsible",
    displayName: "Collapsible",
    importName: "Collapsible",
    jsxName: "Collapsible.Root",
    description: "콘텐츠를 접었다 펼칠 수 있는 대화형 컴포넌트입니다.",
    childMode: "nodes",
    props: [
      booleanProp("open", "Open"),
      booleanProp("defaultOpen", "Default Open", true),
    ],
  }),
  defineComponent({
    id: "dialog",
    displayName: "Dialog",
    importName: "Dialog",
    jsxName: "Dialog.Root",
    description: "모달 형태로 정보를 표시하거나 작업을 수행합니다.",
    childMode: "nodes",
    props: [
      booleanProp("defaultOpen", "Default Open", false, true),
      booleanProp("modal", "Modal", true),
    ],
  }),
  defineComponent({
    id: "alert-dialog",
    displayName: "AlertDialog",
    importName: "AlertDialog",
    jsxName: "AlertDialog.Root",
    description: "확인이 필요한 중요한 작업을 오버레이로 표시합니다.",
    childMode: "nodes",
    props: [
      booleanProp("defaultOpen", "Default Open", false, true),
      textProp("title", "Title", "Delete item?"),
      textProp("message", "Message", "This action cannot be undone."),
    ],
  }),
  defineComponent({
    id: "drawer",
    displayName: "Drawer",
    importName: "Drawer",
    jsxName: "Drawer.Root",
    description: "화면 가장자리에서 열리는 패널 오버레이입니다.",
    childMode: "nodes",
    props: [
      booleanProp("defaultOpen", "Default Open", false, true),
      selectProp("side", "Side", ["left", "right"], "right", true),
      textProp("title", "Title", "Drawer title"),
    ],
  }),
  defineComponent({
    id: "field",
    displayName: "Field",
    importName: "Field",
    jsxName: "Field.Root",
    description: "폼 요소와 라벨, 설명, 상태 메시지를 묶습니다.",
    childMode: "nodes",
    props: [
      textProp("name", "Name"),
      booleanProp("invalid", "Invalid"),
      booleanProp("required", "Required"),
      booleanProp("disabled", "Disabled"),
    ],
  }),
  defineComponent({
    id: "floating-bar",
    displayName: "FloatingBar",
    description: "하단 고정 주요 액션 바입니다.",
    childMode: "nodes",
    props: [
      selectProp("position", "Position", ["bottom", "top"], "bottom"),
      selectProp("align", "Align", ["start", "center", "end"], "center"),
    ],
  }),
  defineComponent({
    id: "form",
    displayName: "Form",
    importName: "Form",
    jsxName: "Form.Root",
    description: "사용자 입력을 수집하는 폼 컨테이너입니다.",
    childMode: "nodes",
    props: [
      expressionProp("onSubmit", "onSubmit"),
      textProp("id", "Id"),
    ],
  }),
  defineComponent({
    id: "icon-button",
    displayName: "IconButton",
    description: "아이콘만으로 특정 작업을 나타내는 버튼입니다.",
    childMode: "none",
    props: [
      textProp("aria-label", "Aria Label", "Action"),
      selectProp("variant", "Variant", ["fill", "outline", "ghost"], "ghost"),
      selectProp("colorPalette", "Color Palette", colorPaletteOptions, "primary"),
      selectProp("size", "Size", sizeOptions, "md"),
      booleanProp("disabled", "Disabled"),
    ],
  }),
  defineComponent({
    id: "input-group",
    displayName: "InputGroup",
    importName: "InputGroup",
    jsxName: "InputGroup.Root",
    description: "입력 필드와 관련 요소를 그룹화합니다.",
    childMode: "nodes",
    props: [numberProp("maxLength", "Max Length", 100)],
  }),
  defineComponent({
    id: "menu",
    displayName: "Menu",
    importName: "Menu",
    jsxName: "Menu.Root",
    description: "드롭다운 메뉴와 컨텍스트 메뉴를 제공합니다.",
    childMode: "nodes",
    props: [
      booleanProp("open", "Open"),
      booleanProp("defaultOpen", "Default Open"),
    ],
  }),
  defineComponent({
    id: "multi-select",
    displayName: "MultiSelect",
    description: "여러 옵션을 다중 선택할 수 있는 드롭다운입니다.",
    childMode: "none",
    props: [
      textProp("placeholder", "Placeholder", "Choose options"),
      arrayProp("items", "Items"),
      booleanProp("disabled", "Disabled"),
      booleanProp("invalid", "Invalid"),
    ],
  }),
  defineComponent({
    id: "navigation-menu",
    displayName: "NavigationMenu",
    importName: "NavigationMenu",
    jsxName: "NavigationMenu.Root",
    description: "여러 콘텐츠 섹션 간 전환을 돕는 네비게이션입니다.",
    childMode: "nodes",
    props: [selectProp("orientation", "Orientation", ["horizontal", "vertical"], "horizontal")],
  }),
  defineComponent({
    id: "pagination",
    displayName: "Pagination",
    importName: "Pagination",
    jsxName: "Pagination.Root",
    description: "페이지 단위 탐색 네비게이션입니다.",
    childMode: "none",
    props: [
      numberProp("currentPage", "Current Page", 1),
      numberProp("totalPages", "Total Pages", 8),
      numberProp("siblingCount", "Sibling Count", 1),
      numberProp("boundaryCount", "Boundary Count", 1),
    ],
  }),
  defineComponent({
    id: "popover",
    displayName: "Popover",
    importName: "Popover",
    jsxName: "Popover.Root",
    description: "트리거 근처에 부가 정보나 상호작용 콘텐츠를 표시합니다.",
    childMode: "nodes",
    props: [
      booleanProp("defaultOpen", "Default Open", false, true),
      textProp("content", "Content", "Popover content"),
      selectProp("placement", "Placement", ["top", "right", "bottom", "left"], "bottom", true),
    ],
  }),
  defineComponent({
    id: "radio-card",
    displayName: "RadioCard",
    importName: "RadioCard",
    jsxName: "RadioCard.Root",
    description: "카드 형태의 라디오 선택지를 표현합니다.",
    childMode: "text",
    defaultChildren: "Option",
    props: [
      textProp("value", "Value", "option"),
      booleanProp("disabled", "Disabled"),
      booleanProp("checked", "Checked"),
    ],
  }),
  defineComponent({
    id: "radio",
    displayName: "Radio",
    description: "여러 옵션 중 하나만 선택하는 입력 컴포넌트입니다.",
    childMode: "text",
    defaultChildren: "Option",
    props: [
      textProp("value", "Value", "option"),
      booleanProp("checked", "Checked"),
      booleanProp("defaultChecked", "Default Checked"),
      booleanProp("disabled", "Disabled"),
    ],
  }),
  defineComponent({
    id: "segmented-control",
    displayName: "SegmentedControl",
    importName: "SegmentedControl",
    jsxName: "SegmentedControl.Root",
    description: "보기 방식이나 필터를 제어하는 세그먼트 컨트롤입니다.",
    childMode: "nodes",
    props: [
      selectProp("size", "Size", sizeOptions, "md"),
      textProp("value", "Value"),
      textProp("defaultValue", "Default Value", "list"),
    ],
  }),
  defineComponent({
    id: "select",
    displayName: "Select",
    importName: "Select",
    jsxName: "Select.Root",
    description: "여러 옵션 중 하나를 선택하는 드롭다운입니다.",
    childMode: "nodes",
    props: [
      textProp("placeholder", "Placeholder", "Choose an option"),
      selectProp("size", "Size", sizeOptions, "md"),
      booleanProp("disabled", "Disabled"),
      booleanProp("invalid", "Invalid"),
    ],
  }),
  defineComponent({
    id: "sheet",
    displayName: "Sheet",
    importName: "Sheet",
    jsxName: "Sheet.Root",
    description: "화면 가장자리에서 슬라이드되는 오버레이입니다.",
    childMode: "nodes",
    props: [
      booleanProp("defaultOpen", "Default Open", false, true),
      selectProp("side", "Side", ["top", "right", "bottom", "left"], "right", true),
    ],
  }),
  defineComponent({
    id: "skeleton",
    displayName: "Skeleton",
    description: "로딩 중 콘텐츠 플레이스홀더입니다.",
    childMode: "none",
    props: [
      selectProp("animation", "Animation", skeletonAnimationOptions, "shimmer"),
      selectProp("shape", "Shape", skeletonShapeOptions, "rounded"),
      selectProp("size", "Size", sizeOptions, "md"),
      expressionProp("render", "Render"),
    ],
  }),
  defineComponent({
    id: "spinner",
    displayName: "Spinner",
    description: "콘텐츠나 데이터 로딩 대기 상태를 표시합니다.",
    childMode: "none",
    props: [
      selectProp("size", "Size", ["md", "lg", "xl"], "md"),
      selectProp("colorPalette", "Color Palette", spinnerColorPaletteOptions, "primary"),
      expressionProp("render", "Render"),
    ],
  }),
  defineComponent({
    id: "switch",
    displayName: "Switch",
    description: "설정을 on/off로 전환하는 토글 컴포넌트입니다.",
    childMode: "text",
    defaultChildren: "Enable",
    props: [
      booleanProp("checked", "Checked"),
      booleanProp("defaultChecked", "Default Checked"),
      booleanProp("disabled", "Disabled"),
      selectProp("size", "Size", sizeOptions, "md"),
    ],
  }),
  defineComponent({
    id: "table",
    displayName: "Table",
    importName: "Table",
    jsxName: "Table.Root",
    description: "데이터를 행과 열로 구조화하여 표시합니다.",
    childMode: "none",
    props: [
      numberProp("rows", "Rows", 5, true),
      numberProp("columns", "Columns", 4, true),
      booleanProp("striped", "Striped"),
      booleanProp("hoverable", "Hoverable", true),
      booleanProp("dense", "Dense"),
    ],
  }),
  defineComponent({
    id: "tabs",
    displayName: "Tabs",
    importName: "Tabs",
    jsxName: "Tabs.Root",
    description: "관련 콘텐츠를 탭 형태로 구성합니다.",
    childMode: "none",
    props: [
      numberProp("tabCount", "Tab Count", 3, true),
      numberProp("defaultTab", "Default Tab", 1, true),
      selectProp("variant", "Variant", ["line", "enclosed", "subtle"], "line"),
      selectProp("size", "Size", sizeOptions, "md"),
    ],
  }),
  defineComponent({
    id: "accordion",
    displayName: "Accordion",
    importName: "Accordion",
    jsxName: "Accordion.Root",
    description: "관련 정보를 접고 펼칠 수 있는 목록으로 표시합니다.",
    childMode: "none",
    props: [
      numberProp("itemCount", "Item Count", 4, true),
      numberProp("defaultExpanded", "Default Expanded", 1, true),
    ],
  }),
  defineComponent({
    id: "timeline",
    displayName: "Timeline",
    description: "시간 순서의 이벤트를 시각적으로 표시합니다.",
    childMode: "none",
    props: [numberProp("itemCount", "Item Count", 4, true)],
  }),
  defineComponent({
    id: "text-input",
    displayName: "TextInput",
    description: "텍스트, 숫자 등 다양한 형식의 입력 필드를 제공합니다.",
    childMode: "none",
    props: [
      textProp("placeholder", "Placeholder", "Enter text"),
      selectProp("size", "Size", sizeOptions, "md"),
      selectProp("type", "Type", ["text", "email", "password", "number", "search"], "text"),
      textProp("defaultValue", "Default Value"),
      ...interactiveProps,
    ],
  }),
  defineComponent({
    id: "text",
    displayName: "Text",
    description: "시멘틱 태그와 타이포그래피, 색상 토큰을 조합합니다.",
    childMode: "text",
    defaultChildren: "Hello World",
    props: [
      selectProp("typography", "Typography", typographyOptions, "body2"),
      selectProp("foreground", "Foreground", foregroundOptions, "normal-200"),
      selectProp("textAlign", "Text Align", ["left", "right", "center", "start", "end", "justify"]),
      expressionProp("render", "Render"),
    ],
  }),
  defineComponent({
    id: "textarea",
    displayName: "Textarea",
    description: "여러 줄 텍스트 입력 필드입니다.",
    childMode: "none",
    props: [
      textProp("placeholder", "Placeholder", "여러 줄 텍스트를 입력하세요..."),
      selectProp("size", "Size", sizeOptions, "md"),
      textProp("value", "Value"),
      textProp("defaultValue", "Default Value"),
      booleanProp("autoResize", "Auto Resize"),
      ...interactiveProps,
    ],
  }),
  defineComponent({
    id: "toast",
    displayName: "Toast",
    importName: "Toast",
    jsxName: "Toast.Root",
    description: "일시적인 알림 메시지를 표시합니다.",
    childMode: "text",
    defaultChildren: "Saved successfully",
    props: [
      selectProp("variant", "Variant", ["solid", "subtle", "outline"], "solid"),
      numberProp("duration", "Duration", 3000, true),
      textProp("message", "Message", "Saved successfully", true),
    ],
  }),
  defineComponent({
    id: "tooltip",
    displayName: "Tooltip",
    importName: "Tooltip",
    jsxName: "Tooltip.Root",
    description: "요소에 대한 추가 정보를 제공하는 툴팁입니다.",
    childMode: "nodes",
    props: [
      booleanProp("defaultOpen", "Default Open", false, true),
      textProp("content", "Content", "Tooltip content"),
      selectProp("placement", "Placement", ["top", "right", "bottom", "left"], "top", true),
    ],
  }),
];

export function getComponentDefinition(definitionId: string) {
  return componentDefinitions.find((definition) => definition.id === definitionId);
}

export function getDefaultProps(definition: ComponentDefinition) {
  return Object.fromEntries(
    definition.props.map((prop) => [
      prop.name,
      createPropValue(
        prop.defaultValue,
        prop.type === "expression" || prop.type === "object" || prop.type === "array"
          ? prop.type
          : undefined,
      ),
    ]),
  );
}
