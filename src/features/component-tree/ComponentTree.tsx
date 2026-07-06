import { getComponentDefinition } from "../../shared/componentDefinitions";
import { useCanvasStore } from "../canvas/canvasStore";

export function ComponentTree() {
  const nodes = useCanvasStore((state) => state.nodes);
  const selectedNodeId = useCanvasStore((state) => state.selectedNodeId);
  const selectNode = useCanvasStore((state) => state.selectNode);
  const duplicateNode = useCanvasStore((state) => state.duplicateNode);
  const removeNode = useCanvasStore((state) => state.removeNode);

  return (
    <section className="flex min-h-0 flex-col rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
        Component Tree
      </h2>
      {nodes.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">
          Added components will appear here.
        </p>
      ) : (
        <ol className="mt-4 grid min-h-0 gap-1 overflow-auto">
          {nodes.map((node, index) => {
            const definition = getComponentDefinition(node.definitionId);
            const isSelected = selectedNodeId === node.id;

            if (!definition) {
              return null;
            }

            return (
              <li key={node.id}>
                <div
                  className={`flex items-center gap-2 rounded-md border px-2 py-2 ${
                    isSelected
                      ? "border-sky-300 bg-sky-50"
                      : "border-transparent hover:border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <button
                    type="button"
                    className="min-w-0 flex-1 text-left text-sm"
                    onClick={() => selectNode(node.id)}
                  >
                    <span className="mr-2 text-xs text-slate-400">
                      {index + 1}
                    </span>
                    <span className="font-medium text-slate-800">
                      {definition.displayName}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="rounded px-1.5 py-1 text-xs text-slate-500 hover:bg-white hover:text-slate-950"
                    onClick={() => duplicateNode(node.id)}
                  >
                    Copy
                  </button>
                  <button
                    type="button"
                    className="rounded px-1.5 py-1 text-xs text-red-500 hover:bg-white hover:text-red-700"
                    onClick={() => removeNode(node.id)}
                  >
                    Del
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
