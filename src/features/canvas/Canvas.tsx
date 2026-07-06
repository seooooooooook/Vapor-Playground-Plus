import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { getComponentDefinition } from "../../shared/componentDefinitions";
import type { CanvasNode } from "../../shared/types";
import { useCanvasStore } from "./canvasStore";
import { RenderVaporPreview } from "./RenderVaporPreview";

type CanvasItemProps = {
  node: CanvasNode;
};

function CanvasItem({ node }: CanvasItemProps) {
  const selectedNodeId = useCanvasStore((state) => state.selectedNodeId);
  const selectNode = useCanvasStore((state) => state.selectNode);
  const removeNode = useCanvasStore((state) => state.removeNode);
  const duplicateNode = useCanvasStore((state) => state.duplicateNode);
  const definition = getComponentDefinition(node.definitionId);
  const isSelected = selectedNodeId === node.id;
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: node.id,
    data: { type: "canvas-node" },
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  if (!definition) {
    return null;
  }

  return (
    <div
      ref={setNodeRef}
      className={`group relative rounded-md border border-transparent p-2 transition ${
        isSelected
          ? "border-sky-500 ring-2 ring-sky-100"
          : "hover:border-sky-400 hover:ring-2 hover:ring-sky-50"
      } ${isDragging ? "opacity-60" : ""}
      `}
      style={style}
      onClick={() => selectNode(node.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectNode(node.id);
        }
      }}
      role="button"
      tabIndex={0}
    >
      {isSelected ? (
        <div
          className="absolute right-2 top-2 z-10 flex items-center gap-1 rounded-md border border-slate-200 bg-white p-1 shadow-sm"
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            className="h-8 rounded px-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
            onClick={() => duplicateNode(node.id)}
          >
            Copy
          </button>
          <button
            type="button"
            className="h-8 rounded px-2 text-xs font-medium text-red-600 hover:bg-red-50"
            onClick={() => removeNode(node.id)}
          >
            Delete
          </button>
          <button
            type="button"
            className="h-8 cursor-grab rounded px-2 text-xs font-medium text-slate-600 hover:bg-slate-100 active:cursor-grabbing"
            aria-label={`Drag ${definition.displayName}`}
            {...attributes}
            {...listeners}
          >
            Drag
          </button>
        </div>
      ) : null}
      <RenderVaporPreview node={node} />
    </div>
  );
}

export function Canvas() {
  const nodes = useCanvasStore((state) => state.nodes);
  const { isOver, setNodeRef } = useDroppable({ id: "canvas-drop-zone" });

  return (
    <section className="flex flex-1 flex-col rounded-lg border border-slate-200 bg-white shadow-sm">
      <div
        ref={setNodeRef}
        className={`grid flex-1 content-start gap-3 p-6 ${
          isOver ? "bg-sky-50" : "bg-white"
        }`}
      >
        {nodes.length === 0 ? (
          <div className="flex min-h-[260px] items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500">
            Drop Vapor UI components to start composing.
          </div>
        ) : (
          <SortableContext
            items={nodes.map((node) => node.id)}
            strategy={verticalListSortingStrategy}
          >
            {nodes.map((node) => (
              <CanvasItem key={node.id} node={node} />
            ))}
          </SortableContext>
        )}
      </div>
    </section>
  );
}
