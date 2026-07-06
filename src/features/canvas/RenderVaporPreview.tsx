import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { getComponentDefinition } from "../../shared/componentDefinitions";
import { normalizeCssLength, normalizeCssToken } from "../../shared/cssValues";
import {
  createMockAccordionItems,
  createMockTableData,
  createMockTabs,
  createMockTimelineItems,
} from "../../shared/mockData";
import { createPropValue, getBooleanValue, getStringValue } from "../../shared/propValues";
import type { CanvasNode, ComponentRendererKey } from "../../shared/types";
import { useCanvasStore } from "./canvasStore";

type Props = {
  node: CanvasNode;
  children?: ReactNode;
  isOver?: boolean;
};

const componentAccent: Record<string, string> = {
  primary: "border-sky-300 bg-sky-50 text-sky-900",
  secondary: "border-slate-300 bg-slate-50 text-slate-900",
  success: "border-emerald-300 bg-emerald-50 text-emerald-900",
  warning: "border-amber-300 bg-amber-50 text-amber-900",
  danger: "border-rose-300 bg-rose-50 text-rose-900",
  contrast: "border-slate-900 bg-slate-900 text-white",
};

const spinnerColorClass: Record<string, string> = {
  primary: "text-sky-500 dark:text-sky-300",
  inverse: "text-current",
};

const breadcrumbMockItems = ["Home", "Products", "Users", "Detail", "Settings", "Edit"];
const selectMockOptions = ["React", "TypeScript", "Vapor UI"];
const menuMockItems = ["Profile", "Settings", "Share", "Delete"];

function parseCssObject(value: string) {
  const style: Record<string, string> = {};
  const body = value
    .trim()
    .replace(/^\(?\s*\{/, "")
    .replace(/\}\s*\)?$/, "");

  body.split(",").forEach((entry) => {
    const [rawKey, ...rawValueParts] = entry.split(":");
    const rawValue = rawValueParts.join(":");

    if (!rawKey || !rawValue) {
      return;
    }

    const key = rawKey.trim().replace(/^["']|["']$/g, "");
    const parsedValue = rawValue.trim().replace(/^["']|["']$/g, "");

    if (key && parsedValue) {
      style[key] = normalizeCssToken(parsedValue);
    }
  });

  return style;
}

function parseTextList(raw: string, fallback: string[]) {
  const value = raw.trim();

  if (!value) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(value);

    if (Array.isArray(parsed)) {
      const list = parsed
        .map((entry) => {
          if (typeof entry === "string") {
            return entry.trim();
          }

          if (entry && typeof entry === "object" && "label" in entry) {
            return String((entry as { label: unknown }).label).trim();
          }

          if (entry && typeof entry === "object" && "value" in entry) {
            return String((entry as { value: unknown }).value).trim();
          }

          return "";
        })
        .filter(Boolean);

      if (list.length > 0) {
        return list;
      }
    }
  } catch (_error) {
    // keep fallback behavior below
  }

  const splitValues = value
    .split(/[,\n]/)
    .map((entry) => entry.trim())
    .filter(Boolean);

  return splitValues.length > 0 ? splitValues : fallback;
}

function getMenuItems(node: CanvasNode) {
  return parseTextList(getStringValue(node.props.items), menuMockItems);
}

function getSelectItems(node: CanvasNode) {
  return parseTextList(
    getStringValue(node.props.items) || getStringValue(node.props.value),
    selectMockOptions,
  );
}

function getToastStyle(node: CanvasNode) {
  const variant = getStringValue(node.props.variant);

  if (variant === "outline") {
    return "border border-slate-200 text-slate-900 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";
  }

  if (variant === "subtle") {
    return "border border-sky-200/70 bg-sky-50 text-slate-900 dark:border-sky-200/40 dark:bg-sky-950/40";
  }

  return "border border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900";
}

function getCssStyle(node: CanvasNode) {
  const cssValue = node.props.$css;

  if (cssValue?.type !== "object" || !cssValue.value.trim()) {
    return {};
  }

  return parseCssObject(cssValue.value);
}

export function getLayoutStyle(node: CanvasNode): CSSProperties {
  const display = getStringValue(node.props.display);
  const direction = getStringValue(node.props.direction);
  const alignItems = getStringValue(node.props.alignItems);
  const justifyContent = getStringValue(node.props.justifyContent);
  const gap = getStringValue(node.props.gap);
  const width = getStringValue(node.props.width);
  const height = getStringValue(node.props.height);
  const padding = getStringValue(node.props.padding);
  const margin = getStringValue(node.props.margin);
  const templateColumns = getStringValue(node.props.templateColumns);
  const templateRows = getStringValue(node.props.templateRows);
  const textAlign = getStringValue(node.props.textAlign);
  const side = getStringValue(node.props.side);
  const style: CSSProperties = {
    ...getCssStyle(node),
  };

  if (
    node.definitionId === "flex" ||
    node.definitionId === "h-stack" ||
    node.definitionId === "v-stack"
  ) {
    style.display = "flex";
  }

  if (node.definitionId === "grid") {
    style.display = "grid";
  }

  if (node.definitionId === "h-stack" && !direction) {
    style.flexDirection = "row";
  }

  if (node.definitionId === "v-stack" && !direction) {
    style.flexDirection = "column";
  }

  if (display) {
    style.display = display;
  }

  if (direction) {
    style.flexDirection = direction as CSSProperties["flexDirection"];
  }

  if (alignItems) {
    style.alignItems = alignItems;
  }

  if (justifyContent) {
    style.justifyContent = justifyContent;
  }

  if (gap) {
    style.gap = normalizeCssLength(gap);
  }

  if (width) {
    style.width = normalizeCssLength(width);
  }

  if (height) {
    style.height = normalizeCssLength(height);
  }

  if (padding) {
    style.padding = normalizeCssLength(padding);
  }

  if (margin) {
    style.margin = normalizeCssLength(margin);
  }

  if (templateColumns) {
    style.display = "grid";
    style.gridTemplateColumns = templateColumns;
  }

  if (templateRows) {
    style.display = "grid";
    style.gridTemplateRows = templateRows;
  }

  if (textAlign) {
    style.textAlign = textAlign as CSSProperties["textAlign"];
  }

  if (side === "left" || side === "right") {
    style.maxWidth = "18rem";
  }

  return style;
}

function getAccent(node: CanvasNode) {
  const colorPalette = getStringValue(node.props.colorPalette);
  return componentAccent[colorPalette] ?? componentAccent.primary;
}

function getSizeClass(node: CanvasNode) {
  const size = getStringValue(node.props.size);

  if (size === "sm" || size === "xs") {
    return "min-h-8 px-2 py-1 text-xs";
  }

  if (size === "lg") {
    return "min-h-11 px-4 py-2 text-base";
  }

  if (size === "xl") {
    return "min-h-12 px-5 py-3 text-base";
  }

  return "min-h-10 px-3 py-2 text-sm";
}

function getClassName(node: CanvasNode) {
  return getStringValue(node.props.className);
}

function getVariantClass(node: CanvasNode) {
  const variant = getStringValue(node.props.variant);

  if (variant === "ghost") {
    return "border-transparent bg-transparent";
  }

  if (variant === "outline") {
    return "bg-white dark:bg-slate-900";
  }

  if (variant === "subtle" || variant === "surface") {
    return "bg-slate-100";
  }

  return "";
}

function getSpinnerStyle(node: CanvasNode) {
  const size = getStringValue(node.props.size);
  if (size === "lg") {
    return { size: 28, borderWidth: 3 };
  }

  if (size === "xl") {
    return { size: 34, borderWidth: 3.5 };
  }

  return { size: 22, borderWidth: 2.5 };
}

function getSkeletonHeight(node: CanvasNode) {
  const size = getStringValue(node.props.size);

  if (size === "sm") {
    return "0.625rem";
  }

  if (size === "lg") {
    return "1rem";
  }

  if (size === "xl") {
    return "1.25rem";
  }

  return "0.75rem";
}

function getBreadcrumbItems(node: CanvasNode) {
  const itemCount = Math.max(1, getNumberValue(node.props.itemCount, 3));
  const currentItem = getStringValue(node.props.currentItem) || "Detail";
  const baseItems = breadcrumbMockItems.slice(0, Math.max(0, itemCount - 1));

  return [...baseItems.slice(0, Math.max(0, itemCount - 1)), currentItem];
}

function getStateClass(node: CanvasNode) {
  return [
    getBooleanValue(node.props.disabled) ? "opacity-50 grayscale" : "",
    getBooleanValue(node.props.invalid) ? "ring-2 ring-rose-200" : "",
    getBooleanValue(node.props.open) || getBooleanValue(node.props.defaultOpen)
      ? "ring-2 ring-sky-100"
      : "",
  ]
    .filter(Boolean)
    .join(" ");
}

function getToastDurationMs(node: CanvasNode) {
  const durationValue = getNumberValue(node.props.duration, 3000);

  if (!Number.isFinite(durationValue) || durationValue <= 0) {
    return null;
  }

  return durationValue;
}

function getNumberValue(value: CanvasNode["props"][string], fallback: number) {
  return value?.type === "number" ? value.value : fallback;
}

export function ContainerRenderer({
  node,
  children,
  isOver = false,
}: Props) {
  const definition = getComponentDefinition(node.definitionId);

  if (!definition) {
    return null;
  }

  const style = getLayoutStyle(node);

  return (
    <div
      className={`min-h-16 rounded-md bg-white dark:bg-slate-900 ${getClassName(
        node,
      )} ${getStateClass(node)}`}
      style={style}
    >
      <div
        className={`min-h-16 rounded-md p-3 ${
          isOver ? "outline outline-2 outline-sky-300" : ""
        }`}
      >
        {children}
      </div>
    </div>
  );
}

export function BasicRenderer({ node, children }: Props) {
  const definition = getComponentDefinition(node.definitionId);
  const updateNodeTextContent = useCanvasStore(
    (state) => state.updateNodeTextContent,
  );
  const updateNodeProp = useCanvasStore((state) => state.updateNodeProp);
  const [isEditingText, setIsEditingText] = useState(false);
  const [isSelectOpen, setIsSelectOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMultiSelectOpen, setIsMultiSelectOpen] = useState(false);
  const [activeMenuItem, setActiveMenuItem] = useState("");
  const textInputRef = useRef<HTMLInputElement>(null);
  const activeTextStyle = getLayoutStyle(node);

  useEffect(() => {
    if (isEditingText && textInputRef.current) {
      textInputRef.current.focus();
      textInputRef.current.select();
    }
  }, [isEditingText]);

  if (!definition) {
    return null;
  }

  if (
    node.definitionId === "text-input"
  ) {
    const placeholder = getStringValue(node.props.placeholder);
    const disabled = getBooleanValue(node.props.disabled);
    const invalid = getBooleanValue(node.props.invalid);

    return (
      <input
        className={`${getSizeClass(node)} w-full rounded-md border ${
          invalid ? "border-rose-400" : "border-slate-300"
        } bg-white text-slate-800 disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:disabled:bg-slate-700 ${getClassName(node)} ${getStateClass(
          node,
        )}`}
        style={getLayoutStyle(node)}
        placeholder={placeholder}
        disabled={disabled}
        readOnly
      />
    );
  }

  if (node.definitionId === "textarea") {
    const placeholder = getStringValue(node.props.placeholder);
    const disabled = getBooleanValue(node.props.disabled);
    const invalid = getBooleanValue(node.props.invalid);
    const value = getStringValue(node.props.value);

    return (
      <textarea
        className={`${getSizeClass(node)} w-full rounded-md border ${
          invalid ? "border-rose-400" : "border-slate-300"
        } bg-white text-slate-800 disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:disabled:bg-slate-700 ${getClassName(
          node,
        )} ${getStateClass(node)} min-h-24`}
        style={getLayoutStyle(node)}
        placeholder={placeholder}
        value={value}
        disabled={disabled}
        onChange={(event) =>
          updateNodeProp(node.id, "value", createPropValue(event.target.value))
        }
      />
    );
  }

  if (node.definitionId === "select") {
    const isInvalid = getBooleanValue(node.props.invalid);
    const isDisabled = getBooleanValue(node.props.disabled);
    const placeholder = getStringValue(node.props.placeholder);
    const options = getSelectItems(node);
    const selected = options[0] ?? "Select";

    return (
      <div className="grid gap-2" style={getLayoutStyle(node)}>
        <button
          type="button"
          className={`${getSizeClass(node)} inline-flex w-full items-center justify-between rounded-md border bg-white px-3 py-2 text-sm ${
            isInvalid ? "border-rose-500" : "border-slate-300"
          } ${isDisabled ? "opacity-50 cursor-not-allowed" : ""} ${getClassName(
            node,
          )} ${getStateClass(node)} dark:bg-slate-900`}
          onClick={(event) => {
            event.stopPropagation();
            if (!isDisabled) {
              setIsSelectOpen((open) => !open);
            }
          }}
          aria-expanded={isSelectOpen}
        >
          <span>{placeholder || selected}</span>
          <span aria-hidden="true">{isSelectOpen ? "▴" : "▾"}</span>
        </button>
        {isSelectOpen ? (
          <ul className="w-full overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            {options.map((option, index) => (
              <li
                key={`${node.id}-select-option-${option}-${index}`}
                className={`px-3 py-2 text-sm ${
                  index === 0
                    ? "bg-slate-100 dark:bg-slate-800"
                    : "hover:bg-slate-50 dark:hover:bg-slate-800/80"
                }`}
              >
                <button
                  type="button"
                  className="w-full text-left text-slate-700 dark:text-slate-200"
                  onClick={() => setIsSelectOpen(false)}
                >
                  {option}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    );
  }

  if (node.definitionId === "multi-select") {
    const isInvalid = getBooleanValue(node.props.invalid);
    const isDisabled = getBooleanValue(node.props.disabled);
    const placeholder = getStringValue(node.props.placeholder);
    const options = getSelectItems(node);

    return (
      <div className="grid gap-2" style={getLayoutStyle(node)}>
        <button
          type="button"
          className={`${getSizeClass(node)} inline-flex w-full items-center justify-between rounded-md border bg-white px-3 py-2 text-sm ${
            isInvalid ? "border-rose-500" : "border-slate-300"
          } ${isDisabled ? "opacity-50 cursor-not-allowed" : ""} ${getClassName(
            node,
          )} ${getStateClass(node)} dark:bg-slate-900`}
          onClick={(event) => {
            event.stopPropagation();
            if (!isDisabled) {
              setIsMultiSelectOpen((open) => !open);
            }
          }}
          aria-expanded={isMultiSelectOpen}
        >
          <span>{placeholder || "Select multiple options"}</span>
          <span aria-hidden="true">{isMultiSelectOpen ? "▴" : "▾"}</span>
        </button>
        {isMultiSelectOpen ? (
          <ul className="w-full space-y-1 rounded-md border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            {options.map((option, index) => (
              <li
                key={`${node.id}-multi-option-${option}-${index}`}
                className="flex items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <input type="checkbox" readOnly />
                <span className="text-slate-700 dark:text-slate-200">
                  {option}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    );
  }

  if (node.definitionId === "menu") {
    const isOpen = getBooleanValue(node.props.open) || getBooleanValue(node.props.defaultOpen);
    const isDisabled = getBooleanValue(node.props.disabled);
    const menuItems = getMenuItems(node);
    const hasChildren = Boolean(node.childIds.length);

    return (
      <div className="grid gap-2" style={getLayoutStyle(node)}>
        <button
          type="button"
          className={`${getSizeClass(node)} inline-flex w-full items-center justify-between rounded-md border bg-white px-3 py-2 text-left text-sm ${
            isDisabled ? "opacity-50 cursor-not-allowed" : ""
          } ${getClassName(node)} ${getStateClass(node)} border-slate-300`}
          onClick={(event) => {
            event.stopPropagation();
            if (!isDisabled) {
              setIsMenuOpen((currentOpen) => !currentOpen);
            }
          }}
          aria-expanded={isMenuOpen}
        >
          <span>Menu</span>
          <span aria-hidden="true">⋯</span>
        </button>
        {(isOpen || isMenuOpen) ? (
          <div className="w-52 rounded-md border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            {hasChildren ? (
              <div className="grid gap-1">{children}</div>
            ) : (
              menuItems.map((item, index) => (
                <button
                  type="button"
                  key={`${node.id}-menu-item-${item}-${index}`}
                  className={`flex w-full items-center gap-2 rounded px-2 py-2 text-left text-sm text-slate-700 ${
                    item === activeMenuItem
                      ? "bg-slate-100 font-semibold"
                      : "hover:bg-slate-100"
                  } dark:text-slate-200 dark:hover:bg-slate-800`}
                  onClick={() => setActiveMenuItem(item)}
                >
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  {item}
                </button>
              ))
            )}
          </div>
        ) : null}
      </div>
    );
  }

  if (
    node.definitionId === "checkbox" ||
    node.definitionId === "radio"
  ) {
    const checked =
      getBooleanValue(node.props.checked) ||
      getBooleanValue(node.props.defaultChecked);
    const type = node.definitionId === "radio" ? "radio" : "checkbox";

    return (
      <label
        className={`inline-flex items-center gap-2 text-sm text-slate-700 ${getClassName(
          node,
        )} ${getStateClass(node)} dark:text-slate-200`}
        style={getLayoutStyle(node)}
      >
        <input type={type} checked={checked} readOnly />
        {node.textContent}
      </label>
    );
  }

  if (node.definitionId === "switch") {
    const disabled = getBooleanValue(node.props.disabled);
    const checked = getBooleanValue(node.props.checked);

    return (
      <button
        type="button"
        className={`inline-flex items-center gap-2 rounded-md ${getClassName(
          node,
        )} ${getStateClass(node)}`}
        style={getLayoutStyle(node)}
        onClick={(event) => {
          event.stopPropagation();
          if (disabled) {
            return;
          }
          updateNodeProp(
            node.id,
            "checked",
            createPropValue(!checked),
          );
        }}
        aria-pressed={checked}
      >
        <span
          className={`inline-flex h-6 w-11 items-center rounded-full p-0.5 transition ${
            disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
          } ${
            checked
              ? "bg-slate-900 dark:bg-slate-100"
              : "bg-slate-300 dark:bg-slate-700"
          }`}
          aria-hidden="true"
        >
          <span
            className={`h-5 w-5 rounded-full bg-white transition ${
              checked ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </span>
        <span className="text-sm text-slate-800 dark:text-slate-100">
          {(node.textContent || "Switch").trim()} {checked ? "ON" : "OFF"}
        </span>
      </button>
    );
  }

  if (node.definitionId === "spinner") {
    const { size, borderWidth } = getSpinnerStyle(node);
    const colorClass =
      spinnerColorClass[getStringValue(node.props.colorPalette)] ??
      spinnerColorClass.primary;

    return (
      <div
        role="status"
        aria-label="Loading"
        className={`inline-block animate-spin rounded-full border-solid border-current border-r-transparent ${colorClass} ${getClassName(
          node,
        )}`}
        style={{
          width: size,
          height: size,
          borderWidth,
          borderColor: "currentColor",
          ...getLayoutStyle(node),
        }}
      />
    );
  }

  if (node.definitionId === "breadcrumb") {
    const items = getBreadcrumbItems(node);
    const separator = getStringValue(node.props.separator) || "/";

    return (
      <nav aria-label="Breadcrumb" style={getLayoutStyle(node)}>
        <ol className={`inline-flex items-center gap-2 text-sm ${getClassName(node)}`}>
          {items.map((item, index) => {
            const isCurrent = index === items.length - 1;

            return (
              <li
                key={`${node.id}-breadcrumb-${item}-${index}`}
                className="inline-flex items-center gap-2"
              >
                <button
                  type="button"
                  className={`rounded px-1 ${isCurrent ? "font-semibold text-slate-900 dark:text-slate-100" : "text-slate-600 hover:underline dark:text-slate-300"}`}
                  onClick={(event) => event.stopPropagation()}
                >
                  {item}
                </button>
                {isCurrent ? null : <span aria-hidden="true">{separator}</span>}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  }

  if (node.definitionId === "skeleton") {
    const animation = getStringValue(node.props.animation) || "shimmer";
    const shape = getStringValue(node.props.shape);
    const shapeClass = shape === "square" ? "rounded-none" : "rounded-md";
    const isShimmer = animation === "shimmer";
    const isPulse = animation === "pulse";

    const layoutStyle = getLayoutStyle(node);
    const height = layoutStyle.height ?? getSkeletonHeight(node);
    const width = layoutStyle.width ?? "100%";

    return (
      <div
        className={`block bg-slate-200 ${shapeClass} ${isShimmer ? "bg-gradient-to-r from-slate-200 via-slate-50 to-slate-200" : ""} ${
          isPulse || isShimmer ? "animate-pulse" : ""
        } ${getClassName(node)}`}
        style={{
          ...layoutStyle,
          width,
          height,
        }}
      />
    );
  }

  if (node.definitionId === "avatar") {
    const label = getStringValue(node.props.name) || "VP";
    const shape = getStringValue(node.props.shape);

    return (
      <div
        className={`${getSizeClass(node)} inline-flex aspect-square items-center justify-center bg-slate-800 font-semibold text-white ${
          shape === "square" ? "rounded-md" : "rounded-full"
        } ${getClassName(node)} ${getStateClass(node)}`}
        style={getLayoutStyle(node)}
      >
        {label.slice(0, 2)}
      </div>
    );
  }

  if (node.definitionId === "text") {
    const foreground = getStringValue(node.props.foreground);
    const displayText = node.textContent ?? "";

    return isEditingText ? (
      <input
        ref={textInputRef}
        type="text"
        className={`w-full rounded bg-transparent text-sm outline-none ${getClassName(node)} ${getStateClass(
          node,
        )}`}
        value={displayText}
        onChange={(event) => updateNodeTextContent(node.id, event.target.value)}
        onBlur={() => setIsEditingText(false)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            textInputRef.current?.blur();
          }
        }}
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
      />
    ) : (
      <p
        className={`text-sm font-medium ${
          foreground.includes("danger")
            ? "text-rose-700"
            : foreground.includes("success")
              ? "text-emerald-700"
              : foreground.includes("warning")
                ? "text-amber-700"
                : foreground.includes("primary")
                  ? "text-sky-700"
                  : "text-slate-800"
        } ${getClassName(node)} ${getStateClass(node)}`}
        onClick={(event) => {
          event.stopPropagation();
          setIsEditingText(true);
        }}
        onDoubleClick={(event) => {
          event.stopPropagation();
          setIsEditingText(true);
        }}
        style={activeTextStyle}
      >
        {displayText}
      </p>
    );
  }

  if (node.definitionId === "button" || node.definitionId === "icon-button") {
    return (
      <span
        className={`${getSizeClass(node)} inline-flex items-center justify-center rounded-md border font-medium ${getAccent(
          node,
        )} ${getVariantClass(node)} ${getClassName(node)} ${getStateClass(node)}`}
        style={getLayoutStyle(node)}
      >
        {node.definitionId === "icon-button" ? "Icon" : node.textContent}
      </span>
    );
  }

  return (
    <div
      className={`${getSizeClass(node)} inline-flex items-center rounded-md border ${getAccent(
        node,
      )} ${getVariantClass(node)} ${getClassName(node)} ${getStateClass(node)}`}
      style={getLayoutStyle(node)}
    >
      <span>{node.textContent || definition.displayName}</span>
    </div>
  );
}

export function OverlayRenderer({ node, children }: Props) {
  const defaultOpen = getBooleanValue(node.props.defaultOpen);
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [isTooltipHovered, setIsTooltipHovered] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const content = getStringValue(node.props.content);
  const message =
    getStringValue(node.props.message) || node.textContent || "Saved successfully";
  const title = getStringValue(node.props.title) || "Preview";
  const side = getStringValue(node.props.side) || "right";
  useEffect(() => {
    if (defaultOpen) {
      setIsOpen(true);
    }
  }, [defaultOpen]);

  useEffect(() => {
    if (node.definitionId !== "toast") {
      return;
    }

    const duration = getToastDurationMs(node);

    if (!duration) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setIsOpen(false);
    }, duration);

    return () => window.clearTimeout(timeout);
  }, [isOpen, node.definitionId, node.props.duration]);

  useEffect(() => {
    if (node.definitionId !== "popover" || !isOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);

    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen, node.definitionId]);

  if (node.definitionId === "toast") {
    return (
      <div className="min-h-16">
        <button
          type="button"
          className={`rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white ${
            getBooleanValue(node.props.disabled) ? "opacity-50 cursor-not-allowed" : ""
          }`}
          onClick={(event) => {
            event.stopPropagation();
            setIsOpen(true);
          }}
        >
          Show Toast
        </button>
        {isOpen
          ? createPortal(
              <div className="pointer-events-none fixed inset-0 z-40">
                <div className="pointer-events-auto absolute right-4 top-4 flex w-72 flex-col gap-2">
                  <div
                    role="status"
                    aria-label="Toast"
                    className={`rounded-md p-4 text-sm shadow-lg dark:border-slate-700 ${getToastStyle(node)} ${
                      getStringValue(node.props.variant) === "solid" ? "dark:bg-slate-900" : ""
                    }`}
                  >
                    <p className="text-sm font-semibold">
                      {message}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Duration {getNumberValue(node.props.duration, 3000)}ms
                    </p>
                  </div>
                </div>
              </div>,
              document.body,
            )
          : null}
      </div>
    );
  }

  if (node.definitionId === "tooltip") {
    const tooltipVisible = defaultOpen || isTooltipHovered;

    return (
      <div
        className="relative inline-flex"
        onMouseEnter={() => setIsTooltipHovered(true)}
        onMouseLeave={() => {
          if (!defaultOpen) {
            setIsTooltipHovered(false);
          }
        }}
      >
        <button
          type="button"
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          Hover me
        </button>
        {tooltipVisible ? (
          <div
            role="tooltip"
            className="absolute -top-10 left-1/2 z-10 -translate-x-1/2 rounded bg-slate-950 px-2 py-1 text-xs text-white shadow"
          >
            {content || "Tooltip content"}
          </div>
        ) : null}
      </div>
    );
  }

  if (node.definitionId === "popover") {
    return (
      <div ref={popoverRef} className="inline-grid gap-2">
        <button
          type="button"
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
          onClick={(event) => {
            event.stopPropagation();
            setIsOpen((currentOpen) => !currentOpen);
          }}
        >
          Open Popover
        </button>
        {isOpen ? (
          <div
          role="dialog"
          aria-label="Popover"
          className="w-64 rounded-md border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-700 dark:bg-slate-900"
        >
          <p className="text-sm font-medium text-slate-950 dark:text-slate-100">
            {content || "Popover content"}
          </p>
            <div className="mt-3">{children}</div>
          </div>
        ) : null}
      </div>
    );
  }

  if (node.definitionId === "drawer" || node.definitionId === "sheet") {
    return (
      <div className="relative min-h-16">
        {!isOpen ? (
          <button
            type="button"
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm"
            onClick={(event) => {
              event.stopPropagation();
              setIsOpen(true);
            }}
          >
            Open Drawer
          </button>
        ) : null}
        {isOpen ? (
          <div
            className="relative min-h-56 overflow-hidden rounded-md bg-slate-100"
            onClick={() => {
              setIsOpen(false);
            }}
          >
            <div
              role="dialog"
              aria-label={title}
              className={`absolute top-0 h-full w-72 bg-white p-5 shadow-xl dark:bg-slate-900 ${
                side === "left" ? "left-0" : "right-0"
              }`}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="grid gap-3">
                <h3 className="text-base font-semibold text-slate-950 dark:text-slate-100">
                  {title}
                </h3>
                <button
                  type="button"
                  className="w-fit rounded-md border border-slate-200 px-2 py-1 text-xs"
                  onClick={() => setIsOpen(false)}
                >
                  Close Drawer
                </button>
              </div>
              <div className="mt-4 grid gap-3">{children}</div>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  const isAlertDialog = node.definitionId === "alert-dialog";
  const triggerLabel = isAlertDialog ? "Open AlertDialog" : "Open Dialog";
  const dialogLabel = isAlertDialog ? title : "Dialog";

  return (
    <div className="relative min-h-16">
      {!isOpen ? (
        <button
          type="button"
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm"
          onClick={(event) => {
            event.stopPropagation();
            setIsOpen(true);
          }}
        >
          {triggerLabel}
        </button>
      ) : null}
      {isOpen
        ? createPortal(
            <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/25">
          <div
            role={isAlertDialog ? "alertdialog" : "dialog"}
            aria-label={dialogLabel}
            className="mx-auto w-[92%] max-w-md rounded-lg bg-white p-5 shadow-xl dark:bg-slate-900 dark:text-slate-100"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-slate-950 dark:text-slate-100">
                {dialogLabel}
              </h3>
              {!isAlertDialog ? (
                <button
                  type="button"
                  className="rounded-md border border-slate-200 px-2 py-1 text-xs"
                  onClick={() => setIsOpen(false)}
                >
                  Close Dialog
                </button>
              ) : null}
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {getStringValue(node.props.message) || "Overlay preview content"}
            </p>
            <div className="mt-4 grid gap-3">{children}</div>
            {isAlertDialog ? (
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  className="rounded-md border border-slate-200 px-3 py-2 text-sm"
                  onClick={() => setIsOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white"
                  onClick={() => setIsOpen(false)}
                >
                  Confirm
                </button>
              </div>
            ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

function buildPageList(
  currentPage: number,
  totalPages: number,
  siblingCount: number,
  boundaryCount: number,
) {
  const pages = new Set<number>();

  for (let page = 1; page <= Math.min(boundaryCount, totalPages); page += 1) {
    pages.add(page);
  }

  for (
    let page = Math.max(1, currentPage - siblingCount);
    page <= Math.min(totalPages, currentPage + siblingCount);
    page += 1
  ) {
    pages.add(page);
  }

  for (
    let page = Math.max(1, totalPages - boundaryCount + 1);
    page <= totalPages;
    page += 1
  ) {
    pages.add(page);
  }

  return Array.from(pages).sort((a, b) => a - b);
}

export function DataDisplayRenderer({ node }: Props) {
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    const normalizedDefaultTab = getNumberValue(node.props.defaultTab, 1);
    const requestedIndex = Math.max(0, normalizedDefaultTab - 1);
    setActiveTab(requestedIndex);
  }, [node.props.defaultTab]);

  if (node.definitionId === "table") {
    const rowCount = getNumberValue(node.props.rows, 5);
    const columnCount = getNumberValue(node.props.columns, 4);
    const { columns, rows } = createMockTableData(rowCount, columnCount);
    const striped = getBooleanValue(node.props.striped);
    const hoverable = getBooleanValue(node.props.hoverable);
    const dense = getBooleanValue(node.props.dense);

    return (
      <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[22rem] border-collapse text-left text-sm">
            <caption className="px-3 py-2 text-left text-xs text-slate-500">
              Mock data table preview
            </caption>
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className={`${dense ? "px-3 py-2" : "px-4 py-3"} font-semibold`}
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr
                  key={row.id}
                  className={`${striped && rowIndex % 2 ? "bg-slate-50" : "bg-white"} ${
                    hoverable ? "hover:bg-sky-50" : ""
                  }`}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`${dense ? "px-3 py-2" : "px-4 py-3"} border-t border-slate-100 text-slate-700`}
                    >
                      {String(row[column.key as keyof typeof row])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
          <span>{rowCount} rows</span>
          <span>{columnCount} columns</span>
        </div>
      </div>
    );
  }

  if (node.definitionId === "pagination") {
    const currentPage = getNumberValue(node.props.currentPage, 1);
    const totalPages = getNumberValue(node.props.totalPages, 8);
    const siblingCount = getNumberValue(node.props.siblingCount, 1);
    const boundaryCount = getNumberValue(node.props.boundaryCount, 1);

    return (
      <nav className="inline-flex items-center gap-1">
        {buildPageList(currentPage, totalPages, siblingCount, boundaryCount).map(
          (page) => (
            <button
              key={page}
              type="button"
              className={`h-9 min-w-9 rounded-md border px-3 text-sm ${
                page === currentPage
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700"
              }`}
            >
              {page}
            </button>
          ),
        )}
      </nav>
    );
  }

  if (node.definitionId === "tabs") {
    const tabCount = getNumberValue(node.props.tabCount, 3);
    const size = getStringValue(node.props.size);
    const variant = getStringValue(node.props.variant);
    const tabs = createMockTabs(tabCount);
    const activeTabData = tabs[Math.max(0, Math.min(activeTab, tabs.length - 1))];
    const tabPadding =
      size === "sm" ? "px-3 py-2" : size === "lg" ? "px-5 py-3" : "px-4 py-2";
    const contentPadding = size === "sm" ? "p-3" : "p-4";
    const variantClass =
      variant === "enclosed"
        ? "rounded-t-md border-b-0 bg-slate-100 text-slate-900"
        : variant === "subtle"
          ? "border-b border-transparent text-slate-600"
          : "";

    return (
      <div className="rounded-md border border-slate-200 bg-white">
        <div className="flex border-b border-slate-200 bg-white">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id - 1)}
              className={`${tabPadding} text-sm ${
                tab.id - 1 === activeTab
                  ? `border-b-2 border-slate-900 font-semibold text-slate-950 ${variantClass}`
                  : "text-slate-500"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className={`${contentPadding} text-sm text-slate-700`}>
          {activeTabData.content}
          <div className="mt-2 text-xs text-slate-500">Tab {activeTabData.id} panel</div>
        </div>
      </div>
    );
  }

  if (node.definitionId === "accordion") {
    const itemCount = getNumberValue(node.props.itemCount, 4);
    const defaultExpanded = getNumberValue(node.props.defaultExpanded, 1);

    return (
      <div className="divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">
        {createMockAccordionItems(itemCount).map((item) => (
          <section key={item.id} className="p-4">
            <h3 className="text-sm font-semibold text-slate-950">
              {item.title}
            </h3>
            {item.id === defaultExpanded ? (
              <p className="mt-2 text-sm text-slate-600">{item.content}</p>
            ) : null}
          </section>
        ))}
      </div>
    );
  }

  const itemCount = getNumberValue(node.props.itemCount, 4);

  return (
    <ol className="grid gap-3">
      {createMockTimelineItems(itemCount).map((item) => (
        <li key={item.id} className="grid grid-cols-[12px_1fr] gap-3">
          <span className="mt-1 h-3 w-3 rounded-full bg-slate-900" />
          <span>
            <span className="block text-sm font-semibold text-slate-950">
              {item.title}
            </span>
            <span className="block text-sm text-slate-600">
              {item.description}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}

const rendererByKey: Record<ComponentRendererKey, (props: Props) => ReactNode> = {
  basic: BasicRenderer,
  container: ContainerRenderer,
  overlay: OverlayRenderer,
  "data-display": DataDisplayRenderer,
};

export function RenderVaporPreview(props: Props) {
  const definition = getComponentDefinition(props.node.definitionId);
  const Renderer = definition ? rendererByKey[definition.renderer] : BasicRenderer;

  return <Renderer {...props} />;
}
