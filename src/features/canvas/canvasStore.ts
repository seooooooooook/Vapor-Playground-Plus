import { create } from "zustand";
import {
  getComponentDefinition,
  getDefaultProps,
} from "../../shared/componentDefinitions";
import { createNodeId } from "../../shared/id";
import type { CanvasNode, PropValue } from "../../shared/types";

type CanvasState = {
  nodes: CanvasNode[];
  selectedNodeId: string | null;
  addNode: (definitionId: string) => void;
  selectNode: (nodeId: string | null) => void;
  updateNodeProp: (nodeId: string, propName: string, value: PropValue) => void;
  updateNodeChildren: (nodeId: string, children: string) => void;
  duplicateNode: (nodeId: string) => void;
  reorderNodes: (activeNodeId: string, overNodeId: string) => void;
  removeNode: (nodeId: string) => void;
  clearCanvas: () => void;
};

export const useCanvasStore = create<CanvasState>((set) => ({
  nodes: [],
  selectedNodeId: null,
  addNode: (definitionId) =>
    set((state) => {
      const definition = getComponentDefinition(definitionId);

      if (!definition) {
        return state;
      }

      const node: CanvasNode = {
        id: createNodeId(definitionId),
        definitionId,
        props: getDefaultProps(definition),
        children: definition.defaultChildren,
      };

      return {
        nodes: [...state.nodes, node],
        selectedNodeId: node.id,
      };
    }),
  selectNode: (nodeId) => set({ selectedNodeId: nodeId }),
  updateNodeProp: (nodeId, propName, value) =>
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === nodeId
          ? { ...node, props: { ...node.props, [propName]: value } }
          : node,
      ),
    })),
  updateNodeChildren: (nodeId, children) =>
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === nodeId ? { ...node, children } : node,
      ),
    })),
  duplicateNode: (nodeId) =>
    set((state) => {
      const currentIndex = state.nodes.findIndex((node) => node.id === nodeId);

      if (currentIndex < 0) {
        return state;
      }

      const node = state.nodes[currentIndex];
      const duplicate: CanvasNode = {
        ...node,
        id: createNodeId(node.definitionId),
        props: { ...node.props },
      };
      const nodes = [...state.nodes];
      nodes.splice(currentIndex + 1, 0, duplicate);

      return {
        nodes,
        selectedNodeId: duplicate.id,
      };
    }),
  reorderNodes: (activeNodeId, overNodeId) =>
    set((state) => {
      const activeIndex = state.nodes.findIndex((node) => node.id === activeNodeId);
      const overIndex = state.nodes.findIndex((node) => node.id === overNodeId);

      if (
        activeIndex < 0 ||
        overIndex < 0 ||
        activeIndex === overIndex
      ) {
        return state;
      }

      const nodes = [...state.nodes];
      const [node] = nodes.splice(activeIndex, 1);
      nodes.splice(overIndex, 0, node);

      return { nodes };
    }),
  removeNode: (nodeId) =>
    set((state) => {
      const nodes = state.nodes.filter((node) => node.id !== nodeId);
      return {
        nodes,
        selectedNodeId:
          state.selectedNodeId === nodeId ? (nodes[0]?.id ?? null) : state.selectedNodeId,
      };
    }),
  clearCanvas: () => set({ nodes: [], selectedNodeId: null }),
}));
