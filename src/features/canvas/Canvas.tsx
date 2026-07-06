import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { getComponentDefinition } from "../../shared/componentDefinitions";
import type { CanvasNode, CanvasNodeId } from "../../shared/types";
import { useCanvasStore } from "./canvasStore";
import { getLayoutStyle, RenderVaporPreview } from "./RenderVaporPreview";

type CanvasNodeListProps = {
  nodeIds: CanvasNodeId[];
  parentId: CanvasNodeId | "root";
};

type CanvasItemProps = {
  node: CanvasNode;
  parentId: CanvasNodeId | "root";
};

function CanvasNodeList({ nodeIds, parentId }: CanvasNodeListProps) {
  const nodesById = useCanvasStore((state) => state.document.nodesById);

  return (
    <SortableContext items={nodeIds} strategy={verticalListSortingStrategy}>
      {nodeIds.map((nodeId) => {
        const node = nodesById[nodeId];

        if (!node) {
          return null;
        }

        return <CanvasItem key={node.id} node={node} parentId={parentId} />;
      })}
    </SortableContext>
  );
}

function CanvasItem({ node, parentId }: CanvasItemProps) {
  const selectedNodeId = useCanvasStore((state) => state.selectedNodeId);
  const selectNode = useCanvasStore((state) => state.selectNode);
  const removeNode = useCanvasStore((state) => state.removeNode);
  const duplicateNode = useCanvasStore((state) => state.duplicateNode);
  const definition = getComponentDefinition(node.definitionId);
  const isSelected = selectedNodeId === node.id;
  const dropZoneId = `card-drop-${node.id}`;
  const { isOver, setNodeRef: setDropNodeRef } = useDroppable({
    id: dropZoneId,
    data: { type: "node-children", parentId: node.id },
    disabled: definition?.childMode !== "nodes",
  });
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: node.id,
    data: { type: "canvas-node", parentId },
  });
  const style = {
    ...getLayoutStyle(node),
    transform: CSS.Transform.toString(transform),
    transition,
  };

  if (!definition) {
    return null;
  }

  return (
    <div
      ref={setNodeRef}
      data-testid={`canvas-node-${node.definitionId}`}
      className={`group relative rounded-md border border-transparent p-2 transition ${
        isSelected
          ? "border-sky-500 ring-2 ring-sky-100"
          : "hover:border-sky-400 hover:ring-2 hover:ring-sky-50 dark:hover:border-sky-700 dark:hover:ring-sky-900"
      } ${isDragging ? "opacity-60" : ""}`}
      style={style}
      onClick={(event) => {
        event.stopPropagation();
        selectNode(node.id);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectNode(node.id);
        }
      }}
      tabIndex={0}
    >
      {isSelected ? (
        <div
          className="absolute right-2 top-2 z-10 flex items-center gap-1 rounded-md border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-700 dark:bg-slate-900"
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            className="h-8 rounded px-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
            onClick={() => duplicateNode(node.id)}
          >
            Copy
          </button>
          <button
            type="button"
            className="h-8 rounded px-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-slate-700"
            onClick={() => removeNode(node.id)}
          >
            Delete
          </button>
          <button
            type="button"
            className="h-8 cursor-grab rounded px-2 text-xs font-medium text-slate-600 hover:bg-slate-100 active:cursor-grabbing dark:text-slate-300 dark:hover:bg-slate-700"
            aria-label={`Drag ${definition.displayName}`}
            {...attributes}
            {...listeners}
          >
            Drag
          </button>
        </div>
      ) : null}
      {definition.childMode === "nodes" ? (
        <div ref={setDropNodeRef} data-testid={`node-drop-zone-${node.id}`}>
          <RenderVaporPreview node={node} isOver={isOver}>
            <CanvasNodeList nodeIds={node.childIds} parentId={node.id} />
          </RenderVaporPreview>
        </div>
      ) : (
        <RenderVaporPreview node={node} />
      )}
    </div>
  );
}

export function Canvas() {
  const rootIds = useCanvasStore((state) => state.document.rootIds);
  const { isOver, setNodeRef } = useDroppable({
    id: "canvas-drop-zone",
    data: { type: "root" },
  });

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div
        ref={setNodeRef}
        data-testid="canvas-drop-zone"
        className={`grid min-h-0 flex-1 content-start gap-3 overflow-auto p-6 ${
          isOver ? "bg-sky-50" : "bg-white dark:bg-slate-800"
        }`}
      >
        {rootIds.length === 0 ? (
          <div className="flex min-h-[260px] items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300">
            Drop Vapor UI components to start composing.
          </div>
        ) : (
          <CanvasNodeList nodeIds={rootIds} parentId="root" />
        )}
      </div>
    </section>
  );
}
