import { useDraggable } from "@dnd-kit/core";
import { componentDefinitions } from "../../shared/componentDefinitions";
import type { ComponentDefinition } from "../../shared/types";
import { useCanvasStore } from "../canvas/canvasStore";

type PaletteItemProps = {
  definition: ComponentDefinition;
};

function PaletteItem({ definition }: PaletteItemProps) {
  const addNode = useCanvasStore((state) => state.addNode);
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `palette-${definition.id}`,
    data: { definitionId: definition.id },
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <button
      ref={setNodeRef}
      type="button"
      className="rounded-md border border-slate-200 bg-white p-3 text-left shadow-sm transition hover:border-sky-300 hover:bg-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-60"
      style={style}
      aria-label={`Add ${definition.displayName}`}
      onClick={() => addNode(definition.id)}
      {...listeners}
      {...attributes}
      disabled={isDragging}
    >
      <span className="block text-sm font-medium text-slate-950">
        {definition.displayName}
      </span>
      <span className="mt-1 block text-xs leading-5 text-slate-600">
        {definition.description}
      </span>
    </button>
  );
}

export function ComponentPalette() {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
        Components
      </h2>
      <div className="mt-4 grid gap-3">
        {componentDefinitions.map((definition) => (
          <PaletteItem key={definition.id} definition={definition} />
        ))}
      </div>
    </section>
  );
}
