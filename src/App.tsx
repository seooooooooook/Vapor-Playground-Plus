import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { DarkIcon, LightIcon } from "@vapor-ui/icons";
import { Canvas } from "./features/canvas/Canvas";
import { useCanvasStore } from "./features/canvas/canvasStore";
import { CodePanel } from "./features/code-generator/CodePanel";
import { ComponentPalette } from "./features/component-palette/ComponentPalette";
import { ComponentTree } from "./features/component-tree/ComponentTree";
import { PropsPanel } from "./features/props-panel/PropsPanel";
import { useTheme } from "./features/theme/ThemeContext";
import { HStack } from "./shared/ui/HStack";
import { IconButton } from "./shared/ui/IconButton";
import { Tooltip } from "./shared/ui/Tooltip";
import { GitHubIcon } from "./shared/icons/GitHubIcon";
import { VaporLogoIcon } from "./shared/icons/VaporLogoIcon";

export function App() {
  const canvasDocument = useCanvasStore((state) => state.document);
  const addNode = useCanvasStore((state) => state.addNode);
  const reorderNodes = useCanvasStore((state) => state.reorderNodes);
  const moveNode = useCanvasStore((state) => state.moveNode);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 4 },
    }),
  );
  const { theme, toggleTheme } = useTheme();

  function handleDragEnd(event: DragEndEvent) {
    const activeId = String(event.active.id);
    const overId = event.over ? String(event.over.id) : null;
    const activeDefinitionId = event.active.data.current?.definitionId;
    const definitionId =
      typeof activeDefinitionId === "string"
        ? activeDefinitionId
        : activeId.startsWith("palette-")
          ? activeId.replace("palette-", "")
          : undefined;
    const activeType = event.active.data.current?.type;
    const overType = event.over?.data.current?.type;
    const overParentId = event.over?.data.current?.parentId;
    const activeParentId = event.active.data.current?.parentId;
    const isCanvasTarget =
      overId === "canvas-drop-zone" || typeof overParentId === "string";

    if (
      typeof definitionId === "string" &&
      isCanvasTarget
    ) {
      addNode(
        definitionId,
        typeof overParentId === "string" && overParentId !== "root"
          ? overParentId
          : undefined,
      );
      return;
    }

    if (!overId || activeId === overId || activeType !== "canvas-node") {
      return;
    }

    const parentId =
      typeof activeParentId === "string"
        ? activeParentId
        : canvasDocument.rootIds.includes(activeId)
          ? "root"
          : null;

    const targetParentId =
      overId === "canvas-drop-zone"
        ? "root"
        : typeof overParentId === "string"
          ? overParentId
          : null;
    const overNodeId = overType === "canvas-node" ? overId : null;

    if (!parentId || !targetParentId) {
      return;
    }

    if (parentId === targetParentId && overNodeId) {
      reorderNodes(parentId, activeId, overId);
      return;
    }

    if (parentId === targetParentId && overType === "node-children") {
      const siblingIds =
        parentId === "root"
          ? canvasDocument.rootIds
          : (canvasDocument.nodesById[parentId]?.childIds ?? []);
      const targetSiblingIds = siblingIds.filter((nodeId) => nodeId !== activeId);
      const targetNodeId = event.delta.y < 0 ? targetSiblingIds[0] : null;

      moveNode(activeId, targetParentId, targetNodeId);

      return;
    }

    moveNode(activeId, targetParentId, overNodeId);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <main className="flex h-screen min-h-0 flex-col overflow-hidden bg-slate-100 dark:bg-slate-950">
        <header className="shrink-0 border-b border-slate-200 bg-white px-6 py-4 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold text-slate-950 dark:text-slate-100">
                Vapor Playground Plus
              </h1>
            </div>
            <HStack gap={2}>
              <Tooltip.Root>
                <Tooltip.Trigger
                  render={
                    <IconButton
                      as="a"
                      href="https://vapor-ui.goorm.io/docs/getting-started"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Vapor UI Documentation"
                      className="pl-1 pr-1 w-20"
                    >
                      <VaporLogoIcon className="h-4 w-20" />
                    </IconButton>
                  }
                />
                <Tooltip.Popup>Vapor UI Documentation</Tooltip.Popup>
              </Tooltip.Root>
              <Tooltip.Root>
                <Tooltip.Trigger
                  render={
                    <IconButton
                      onClick={toggleTheme}
                      aria-label={theme === "dark" ? "Light Mode" : "Dark Mode"}
                    >
                      {theme === "dark" ? (
                        <LightIcon className="h-4 w-4" />
                      ) : (
                        <DarkIcon className="h-4 w-4" />
                      )}
                    </IconButton>
                  }
                />
                <Tooltip.Popup>
                  {theme === "dark" ? "Light Mode" : "Dark Mode"}
                </Tooltip.Popup>
              </Tooltip.Root>
              <Tooltip.Root>
                <Tooltip.Trigger
                  render={
                    <IconButton
                      as="a"
                      href="https://github.com/seooooooooook/Vapor-Playground-Plus"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="View on GitHub"
                    >
                      <GitHubIcon className="h-4 w-4" />
                    </IconButton>
                  }
                />
                <Tooltip.Popup>View on GitHub</Tooltip.Popup>
              </Tooltip.Root>
            </HStack>
          </div>
        </header>

        <section
            className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-hidden p-4 lg:grid-cols-[260px_minmax(0,1fr)_320px]">
          <aside className="grid min-h-0 gap-4 overflow-hidden lg:grid-rows-[minmax(0,1fr)_minmax(180px,38%)]">
            <ComponentPalette/>
            <ComponentTree/>
          </aside>
          <div className="flex min-h-0 flex-col gap-4 overflow-hidden">
            <Canvas/>
            <CodePanel/>
          </div>
          <PropsPanel/>
        </section>
      </main>
    </DndContext>
  );
}
