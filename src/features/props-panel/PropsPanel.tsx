import { getComponentDefinition } from "../../shared/componentDefinitions";
import { normalizeCssLength } from "../../shared/cssValues";
import { createPropValue, getStringValue } from "../../shared/propValues";
import type { PropDefinition, PropValue } from "../../shared/types";
import { useCanvasStore } from "../canvas/canvasStore";

const cssLengthPropNames = new Set([
  "gap",
  "width",
  "height",
  "padding",
  "margin",
]);

function getEditableValue(value: PropValue | undefined) {
  return value ? String(value.value) : "";
}

function getNextStringPropValue(propName: string, value: string) {
  return cssLengthPropNames.has(propName) ? normalizeCssLength(value) : value;
}

type PropFieldProps = {
  nodeId: string;
  prop: PropDefinition;
  value: PropValue | undefined;
};

function PropField({ nodeId, prop, value }: PropFieldProps) {
  const updateNodeProp = useCanvasStore((state) => state.updateNodeProp);

  if (
    prop.type === "expression" ||
    prop.type === "object" ||
    prop.type === "array"
  ) {
    return (
      <label className="grid gap-1 text-sm">
        <span className="font-medium text-slate-700 dark:text-slate-300">{prop.label}</span>
        <textarea
          className="min-h-24 resize-y rounded-md border border-slate-300 bg-white p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          value={getEditableValue(value)}
          onChange={(event) =>
            updateNodeProp(nodeId, prop.name, {
              type: prop.type,
              value: event.target.value,
            })
          }
        />
      </label>
    );
  }

  if (prop.type === "boolean") {
    return (
      <label className="flex items-center justify-between gap-3 rounded-md border border-slate-200 p-3 text-sm">
        <span className="font-medium text-slate-700 dark:text-slate-300">{prop.label}</span>
        <input
          type="checkbox"
          checked={value?.type === "boolean" ? value.value : false}
          onChange={(event) =>
            updateNodeProp(
              nodeId,
              prop.name,
              createPropValue(event.currentTarget.checked),
            )
          }
        />
      </label>
    );
  }

  if (prop.type === "select") {
    return (
      <label className="grid gap-1 text-sm">
        <span className="font-medium text-slate-700 dark:text-slate-300">{prop.label}</span>
        <select
          className="h-10 rounded-md border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          value={getStringValue(value)}
          onChange={(event) =>
            updateNodeProp(nodeId, prop.name, createPropValue(event.target.value))
          }
        >
          {prop.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (prop.type === "number") {
    return (
      <label className="grid gap-1 text-sm">
        <span className="font-medium text-slate-700 dark:text-slate-300">{prop.label}</span>
        <input
          type="number"
          className="h-10 rounded-md border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          value={value?.type === "number" ? value.value : prop.defaultValue}
          onChange={(event) =>
            updateNodeProp(
              nodeId,
              prop.name,
              createPropValue(Number(event.target.value)),
            )
          }
        />
      </label>
    );
  }

  return (
      <label className="grid gap-1 text-sm">
        <span className="font-medium text-slate-700 dark:text-slate-300">{prop.label}</span>
        <input
          className="h-10 rounded-md border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          value={getStringValue(value)}
        onChange={(event) =>
          updateNodeProp(
            nodeId,
            prop.name,
            createPropValue(
              getNextStringPropValue(prop.name, event.target.value),
            ),
          )
        }
      />
    </label>
  );
}

export function PropsPanel() {
  const document = useCanvasStore((state) => state.document);
  const selectedNodeId = useCanvasStore((state) => state.selectedNodeId);
  const updateNodeTextContent = useCanvasStore(
    (state) => state.updateNodeTextContent,
  );
  const node = selectedNodeId ? document.nodesById[selectedNodeId] : undefined;
  const definition = node ? getComponentDefinition(node.definitionId) : undefined;

  return (
    <aside className="flex min-h-0 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <h2 className="shrink-0 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
        Props
      </h2>
      {!node || !definition ? (
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          Select a component on the canvas to edit its props.
        </p>
      ) : (
        <div className="mt-4 grid min-h-0 flex-1 content-start gap-4 overflow-y-auto pr-1">
          <div>
            <h3 className="text-base font-semibold text-slate-950 dark:text-slate-100">
              {definition.displayName}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {definition.description}
            </p>
          </div>
          {definition.props.map((prop) => (
            <PropField
              key={prop.name}
              nodeId={node.id}
              prop={prop}
              value={node.props[prop.name]}
            />
          ))}
          {definition.childMode === "text" ? (
              <label className="grid gap-1 text-sm">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Text
                </span>
                <textarea
                className="min-h-24 resize-y rounded-md border border-slate-300 bg-white p-3 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                value={node.textContent ?? ""}
                onChange={(event) =>
                  updateNodeTextContent(node.id, event.target.value)
                }
              />
            </label>
          ) : null}
        </div>
      )}
    </aside>
  );
}
