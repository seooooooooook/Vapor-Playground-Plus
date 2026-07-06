import { getComponentDefinition } from "../../shared/componentDefinitions";
import type { CanvasNodeId } from "../../shared/types";
import { useCanvasStore } from "../canvas/canvasStore";

type TreeNodeListProps = {
  nodeIds: CanvasNodeId[];
  depth?: number;
};

function TreeNodeList({ nodeIds, depth = 0 }: TreeNodeListProps) {
  const nodesById = useCanvasStore((state) => state.document.nodesById);
  const selectedNodeId = useCanvasStore((state) => state.selectedNodeId);
  const selectNode = useCanvasStore((state) => state.selectNode);
  const duplicateNode = useCanvasStore((state) => state.duplicateNode);
  const removeNode = useCanvasStore((state) => state.removeNode);

  return (
    <ol className={depth === 0 ? "grid gap-1" : "mt-1 grid gap-1"}>
      {nodeIds.map((nodeId, index) => {
        const node = nodesById[nodeId];
        const definition = node ? getComponentDefinition(node.definitionId) : undefined;
        const isSelected = selectedNodeId === nodeId;

        if (!node || !definition) {
          return null;
        }

        return (
          <li key={node.id}>
            <div
              className={`flex items-center gap-2 rounded-md border px-2 py-2 ${
                isSelected
                  ? "border-sky-300 bg-sky-50"
                  : "border-transparent hover:border-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
              style={{ marginLeft: depth * 16 }}
            >
              <button
                type="button"
                className="min-w-0 flex-1 text-left text-sm"
                onClick={() => selectNode(node.id)}
              >
                <span className="mr-2 text-xs text-slate-400">{index + 1}</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {definition.displayName}
                </span>
              </button>
              <button
                type="button"
                className="rounded px-1.5 py-1 text-xs text-slate-500 hover:bg-white hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100"
                onClick={() => duplicateNode(node.id)}
              >
                Copy
              </button>
              <button
                type="button"
                className="rounded px-1.5 py-1 text-xs text-red-500 hover:bg-white hover:text-red-700 dark:hover:bg-slate-700"
                onClick={() => removeNode(node.id)}
              >
                Del
              </button>
            </div>
            {node.childIds.length > 0 ? (
              <TreeNodeList nodeIds={node.childIds} depth={depth + 1} />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

export function ComponentTree() {
  const rootIds = useCanvasStore((state) => state.document.rootIds);

  return (
    <section className="flex min-h-0 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <h2 className="shrink-0 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
        Component Tree
      </h2>
      {rootIds.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          Added components will appear here.
        </p>
      ) : (
        <div className="mt-4 min-h-0 flex-1 overflow-auto pr-1">
          <TreeNodeList nodeIds={rootIds} />
        </div>
      )}
    </section>
  );
}
