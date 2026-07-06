import { useDraggable } from "@dnd-kit/core";
import { useMemo, useState } from "react";
import { componentDefinitions } from "../../shared/componentDefinitions";
import type { ComponentCategory, ComponentDefinition } from "../../shared/types";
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
      className="rounded-md border border-slate-200 bg-white p-3 text-left shadow-sm transition hover:border-sky-300 hover:bg-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
      style={style}
      aria-label={`Add ${definition.displayName}`}
      onClick={() => addNode(definition.id)}
      {...listeners}
      {...attributes}
      disabled={isDragging}
    >
      <span className="block text-sm font-medium text-slate-950 dark:text-slate-100">
        {definition.displayName}
      </span>
      <span className="mt-1 block text-xs leading-5 text-slate-600 dark:text-slate-400">
        {definition.description}
      </span>
    </button>
  );
}

export function ComponentPalette() {
  const [searchTerm, setSearchTerm] = useState("");
  const [collapsedCategories, setCollapsedCategories] = useState<
    Set<ComponentCategory>
  >(new Set());
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();
  const groupedDefinitions = useMemo(() => {
    const groups = new Map<ComponentCategory, ComponentDefinition[]>();

    componentDefinitions.forEach((definition) => {
      const matchesSearch =
        !normalizedSearchTerm ||
        definition.displayName.toLowerCase().includes(normalizedSearchTerm) ||
        definition.description.toLowerCase().includes(normalizedSearchTerm);

      if (!matchesSearch) {
        return;
      }

      const existingDefinitions = groups.get(definition.category) ?? [];
      groups.set(definition.category, [...existingDefinitions, definition]);
    });

    return groups;
  }, [normalizedSearchTerm]);
  const categoryOrder: ComponentCategory[] = [
    "Basic",
    "Container",
    "Overlay",
    "Data Display",
  ];

  function isExpanded(category: ComponentCategory) {
    return normalizedSearchTerm ? true : !collapsedCategories.has(category);
  }

  function toggleCategory(category: ComponentCategory) {
    setCollapsedCategories((currentCategories) => {
      const nextCategories = new Set(currentCategories);

      if (nextCategories.has(category)) {
        nextCategories.delete(category);
      } else {
        nextCategories.add(category);
      }

      return nextCategories;
    });
  }

  return (
    <section className="flex min-h-0 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <h2 className="shrink-0 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-300">
        Components
      </h2>
      <label className="mt-4 grid gap-1 text-sm">
        <span className="sr-only">Search components</span>
        <input
          className="h-9 rounded-md border border-slate-300 px-3 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          placeholder="Search components"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </label>
      <div className="mt-4 grid min-h-0 flex-1 content-start gap-3 overflow-y-auto pr-1">
        {categoryOrder.map((category) => {
          const definitions = groupedDefinitions.get(category) ?? [];

          if (definitions.length === 0) {
            return null;
          }

          const expanded = isExpanded(category);

          return (
            <section key={category} className="grid gap-2">
              <button
                type="button"
                className="flex h-8 items-center justify-between rounded-md px-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                onClick={() => toggleCategory(category)}
              >
                <span>{category}</span>
                <span aria-hidden>{expanded ? "−" : "+"}</span>
              </button>
              {expanded ? (
                <div className="grid gap-2">
                  {definitions.map((definition) => (
                    <PaletteItem key={definition.id} definition={definition} />
                  ))}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
    </section>
  );
}
