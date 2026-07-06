import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { Canvas } from "./features/canvas/Canvas";
import { useCanvasStore } from "./features/canvas/canvasStore";
import { CodePanel } from "./features/code-generator/CodePanel";
import { ComponentPalette } from "./features/component-palette/ComponentPalette";
import { ComponentTree } from "./features/component-tree/ComponentTree";
import { PropsPanel } from "./features/props-panel/PropsPanel";

export function App() {
  const nodes = useCanvasStore((state) => state.nodes);
  const addNode = useCanvasStore((state) => state.addNode);
  const reorderNodes = useCanvasStore((state) => state.reorderNodes);
  const sensors = useSensors(useSensor(PointerSensor));

  function handleDragEnd(event: DragEndEvent) {
    const activeId = String(event.active.id);
    const overId = event.over ? String(event.over.id) : null;
    const definitionId = event.active.data.current?.definitionId;
    const isCanvasTarget =
      overId === "canvas-drop-zone" || nodes.some((node) => node.id === overId);

    if (
      typeof definitionId === "string" &&
      isCanvasTarget
    ) {
      addNode(definitionId);
      return;
    }

    if (overId && activeId !== overId && overId !== "canvas-drop-zone") {
      reorderNodes(activeId, overId);
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <main className="flex min-h-screen flex-col bg-slate-50">
        <header className="border-b border-slate-200 bg-white px-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold text-slate-950">
                Vapor Playground Plus
              </h1>
              <p className="text-sm text-slate-600">
                Assemble Vapor UI components and export JSX.
              </p>
            </div>
          </div>
        </header>

        <section className="grid flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-[260px_minmax(0,1fr)_320px]">
          <aside className="grid gap-4 lg:grid-rows-[auto_minmax(220px,1fr)]">
            <ComponentPalette />
            <ComponentTree />
          </aside>
          <div className="flex min-h-[520px] flex-col gap-4">
            <Canvas />
            <CodePanel />
          </div>
          <PropsPanel />
        </section>
      </main>
    </DndContext>
  );
}
