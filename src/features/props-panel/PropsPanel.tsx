import { getComponentDefinition } from "../../shared/componentDefinitions";
import type { PropDefinition, PropValue } from "../../shared/types";
import { useCanvasStore } from "../canvas/canvasStore";

function getInputValue(value: PropValue | undefined) {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

type PropFieldProps = {
  nodeId: string;
  prop: PropDefinition;
  value: PropValue | undefined;
};

function PropField({ nodeId, prop, value }: PropFieldProps) {
  const updateNodeProp = useCanvasStore((state) => state.updateNodeProp);

  if (prop.type === "boolean") {
    return (
      <label className="flex items-center justify-between gap-3 rounded-md border border-slate-200 p-3 text-sm">
        <span className="font-medium text-slate-700">{prop.label}</span>
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) =>
            updateNodeProp(nodeId, prop.name, event.currentTarget.checked)
          }
        />
      </label>
    );
  }

  if (prop.type === "select") {
    return (
      <label className="grid gap-1 text-sm">
        <span className="font-medium text-slate-700">{prop.label}</span>
        <select
          className="h-10 rounded-md border border-slate-300 px-3"
          value={getInputValue(value)}
          onChange={(event) => updateNodeProp(nodeId, prop.name, event.target.value)}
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

  return (
    <label className="grid gap-1 text-sm">
      <span className="font-medium text-slate-700">{prop.label}</span>
      <input
        className="h-10 rounded-md border border-slate-300 px-3"
        value={getInputValue(value)}
        onChange={(event) => updateNodeProp(nodeId, prop.name, event.target.value)}
      />
    </label>
  );
}

export function PropsPanel() {
  const nodes = useCanvasStore((state) => state.nodes);
  const selectedNodeId = useCanvasStore((state) => state.selectedNodeId);
  const updateNodeChildren = useCanvasStore((state) => state.updateNodeChildren);
  const node = nodes.find((candidate) => candidate.id === selectedNodeId);
  const definition = node ? getComponentDefinition(node.definitionId) : undefined;

  return (
    <aside className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
        Props
      </h2>
      {!node || !definition ? (
        <p className="mt-4 text-sm text-slate-500">
          Select a component on the canvas to edit its props.
        </p>
      ) : (
        <div className="mt-4 grid gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-950">
              {definition.displayName}
            </h3>
            <p className="text-sm text-slate-500">{definition.description}</p>
          </div>
          {definition.props.map((prop) => (
            <PropField
              key={prop.name}
              nodeId={node.id}
              prop={prop}
              value={node.props[prop.name]}
            />
          ))}
          {definition.acceptsChildren ? (
            <label className="grid gap-1 text-sm">
              <span className="font-medium text-slate-700">Children</span>
              <textarea
                className="min-h-24 resize-y rounded-md border border-slate-300 p-3"
                value={node.children ?? ""}
                onChange={(event) =>
                  updateNodeChildren(node.id, event.target.value)
                }
              />
            </label>
          ) : null}
        </div>
      )}
    </aside>
  );
}
