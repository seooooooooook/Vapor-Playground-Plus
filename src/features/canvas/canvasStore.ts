import { create } from "zustand";
import {
  getComponentDefinition,
  getDefaultProps,
} from "../../shared/componentDefinitions";
import { createNodeId } from "../../shared/id";
import type {
  CanvasDocument,
  CanvasNode,
  CanvasNodeId,
  PropValue,
} from "../../shared/types";

const emptyDocument: CanvasDocument = {
  rootIds: [],
  nodesById: {},
};

type ReorderParentId = CanvasNodeId | "root";

type CanvasState = {
  document: CanvasDocument;
  selectedNodeId: CanvasNodeId | null;
  addNode: (definitionId: string, parentId?: CanvasNodeId | null) => void;
  selectNode: (nodeId: CanvasNodeId | null) => void;
  updateNodeProp: (
    nodeId: CanvasNodeId,
    propName: string,
    value: PropValue,
  ) => void;
  updateNodeTextContent: (nodeId: CanvasNodeId, textContent: string) => void;
  duplicateNode: (nodeId: CanvasNodeId) => void;
  reorderNodes: (
    parentId: ReorderParentId,
    activeNodeId: CanvasNodeId,
    overNodeId: CanvasNodeId,
  ) => void;
  moveNode: (
    nodeId: CanvasNodeId,
    targetParentId: ReorderParentId,
    overNodeId?: CanvasNodeId | null,
  ) => void;
  removeNode: (nodeId: CanvasNodeId) => void;
  clearCanvas: () => void;
};

function createCanvasNode(definitionId: string): CanvasNode | null {
  const definition = getComponentDefinition(definitionId);

  if (!definition) {
    return null;
  }

  return {
    id: createNodeId(definitionId),
    definitionId,
    props: getDefaultProps(definition),
    childIds: [],
    textContent: definition.defaultChildren,
  };
}

function canAcceptNodeChildren(node: CanvasNode | undefined) {
  const definition = node ? getComponentDefinition(node.definitionId) : undefined;
  return definition?.childMode === "nodes";
}

function findParentId(document: CanvasDocument, nodeId: CanvasNodeId) {
  if (document.rootIds.includes(nodeId)) {
    return "root";
  }

  return (
    Object.values(document.nodesById).find((node) =>
      node.childIds.includes(nodeId),
    )?.id ?? null
  );
}

function getSiblingIds(document: CanvasDocument, parentId: ReorderParentId) {
  return parentId === "root"
    ? document.rootIds
    : (document.nodesById[parentId]?.childIds ?? []);
}

function setSiblingIds(
  document: CanvasDocument,
  parentId: ReorderParentId,
  siblingIds: CanvasNodeId[],
) {
  if (parentId === "root") {
    return {
      ...document,
      rootIds: siblingIds,
    };
  }

  const parentNode = document.nodesById[parentId];

  if (!parentNode) {
    return document;
  }

  return {
    ...document,
    nodesById: {
      ...document.nodesById,
      [parentId]: {
        ...parentNode,
        childIds: siblingIds,
      },
    },
  };
}

function collectSubtreeIds(
  document: CanvasDocument,
  nodeId: CanvasNodeId,
): CanvasNodeId[] {
  const node = document.nodesById[nodeId];

  if (!node) {
    return [];
  }

  return [
    nodeId,
    ...node.childIds.flatMap((childId) => collectSubtreeIds(document, childId)),
  ];
}

function canMoveToParent(
  document: CanvasDocument,
  nodeId: CanvasNodeId,
  targetParentId: ReorderParentId,
) {
  if (targetParentId === "root") {
    return true;
  }

  const targetParent = document.nodesById[targetParentId];

  if (!canAcceptNodeChildren(targetParent)) {
    return false;
  }

  return !collectSubtreeIds(document, nodeId).includes(targetParentId);
}

function cloneSubtree(
  document: CanvasDocument,
  nodeId: CanvasNodeId,
  nodesById: Record<CanvasNodeId, CanvasNode>,
): CanvasNodeId | null {
  const node = document.nodesById[nodeId];

  if (!node) {
    return null;
  }

  const duplicateId = createNodeId(node.definitionId);
  const childIds = node.childIds
    .map((childId) => cloneSubtree(document, childId, nodesById))
    .filter((childId): childId is CanvasNodeId => Boolean(childId));

  nodesById[duplicateId] = {
    ...node,
    id: duplicateId,
    props: { ...node.props },
    childIds,
  };

  return duplicateId;
}

function getSelectionAfterDelete(
  document: CanvasDocument,
  deletedIds: CanvasNodeId[],
  selectedNodeId: CanvasNodeId | null,
) {
  if (!selectedNodeId || !deletedIds.includes(selectedNodeId)) {
    return selectedNodeId;
  }

  return document.rootIds[0] ?? Object.keys(document.nodesById)[0] ?? null;
}

export const useCanvasStore = create<CanvasState>((set) => ({
  document: emptyDocument,
  selectedNodeId: null,
  addNode: (definitionId, parentId) =>
    set((state) => {
      const node = createCanvasNode(definitionId);

      if (!node) {
        return state;
      }

      if (parentId) {
        const parentNode = state.document.nodesById[parentId];

        if (!canAcceptNodeChildren(parentNode)) {
          return state;
        }

        return {
          document: {
            ...state.document,
            nodesById: {
              ...state.document.nodesById,
              [node.id]: node,
              [parentId]: {
                ...parentNode,
                childIds: [...parentNode.childIds, node.id],
              },
            },
          },
          selectedNodeId: node.id,
        };
      }

      return {
        document: {
          rootIds: [...state.document.rootIds, node.id],
          nodesById: {
            ...state.document.nodesById,
            [node.id]: node,
          },
        },
        selectedNodeId: node.id,
      };
    }),
  selectNode: (nodeId) => set({ selectedNodeId: nodeId }),
  updateNodeProp: (nodeId, propName, value) =>
    set((state) => {
      const node = state.document.nodesById[nodeId];

      if (!node) {
        return state;
      }

      return {
        document: {
          ...state.document,
          nodesById: {
            ...state.document.nodesById,
            [nodeId]: {
              ...node,
              props: { ...node.props, [propName]: value },
            },
          },
        },
      };
    }),
  updateNodeTextContent: (nodeId, textContent) =>
    set((state) => {
      const node = state.document.nodesById[nodeId];

      if (!node) {
        return state;
      }

      return {
        document: {
          ...state.document,
          nodesById: {
            ...state.document.nodesById,
            [nodeId]: { ...node, textContent },
          },
        },
      };
    }),
  duplicateNode: (nodeId) =>
    set((state) => {
      const parentId = findParentId(state.document, nodeId);

      if (!parentId) {
        return state;
      }

      const siblingIds = getSiblingIds(state.document, parentId);
      const currentIndex = siblingIds.indexOf(nodeId);

      if (currentIndex < 0) {
        return state;
      }

      const nodesById = { ...state.document.nodesById };
      const duplicateId = cloneSubtree(state.document, nodeId, nodesById);

      if (!duplicateId) {
        return state;
      }

      const nextSiblingIds = [...siblingIds];
      nextSiblingIds.splice(currentIndex + 1, 0, duplicateId);

      return {
        document: setSiblingIds(
          { ...state.document, nodesById },
          parentId,
          nextSiblingIds,
        ),
        selectedNodeId: duplicateId,
      };
    }),
  reorderNodes: (parentId, activeNodeId, overNodeId) =>
    set((state) => {
      const siblingIds = getSiblingIds(state.document, parentId);
      const activeIndex = siblingIds.indexOf(activeNodeId);
      const overIndex = siblingIds.indexOf(overNodeId);

      if (activeIndex < 0 || overIndex < 0 || activeIndex === overIndex) {
        return state;
      }

      const nextSiblingIds = [...siblingIds];
      const [nodeId] = nextSiblingIds.splice(activeIndex, 1);
      nextSiblingIds.splice(overIndex, 0, nodeId);

      return {
        document: setSiblingIds(state.document, parentId, nextSiblingIds),
      };
    }),
  moveNode: (nodeId, targetParentId, overNodeId) =>
    set((state) => {
      const sourceParentId = findParentId(state.document, nodeId);

      if (
        !sourceParentId ||
        !state.document.nodesById[nodeId] ||
        !canMoveToParent(state.document, nodeId, targetParentId)
      ) {
        return state;
      }

      const sourceSiblingIds = getSiblingIds(
        state.document,
        sourceParentId,
      ).filter((candidateId) => candidateId !== nodeId);
      const documentWithoutSource = setSiblingIds(
        state.document,
        sourceParentId,
        sourceSiblingIds,
      );
      const targetSiblingIds = getSiblingIds(
        documentWithoutSource,
        targetParentId,
      ).filter((candidateId) => candidateId !== nodeId);
      const overIndex =
        overNodeId && overNodeId !== nodeId
          ? targetSiblingIds.indexOf(overNodeId)
          : -1;
      const insertIndex = overIndex >= 0 ? overIndex : targetSiblingIds.length;
      const nextTargetSiblingIds = [...targetSiblingIds];

      nextTargetSiblingIds.splice(insertIndex, 0, nodeId);

      return {
        document: setSiblingIds(
          documentWithoutSource,
          targetParentId,
          nextTargetSiblingIds,
        ),
        selectedNodeId: nodeId,
      };
    }),
  removeNode: (nodeId) =>
    set((state) => {
      const parentId = findParentId(state.document, nodeId);

      if (!parentId) {
        return state;
      }

      const deletedIds = collectSubtreeIds(state.document, nodeId);
      const deletedIdSet = new Set(deletedIds);
      const nodesById = Object.fromEntries(
        Object.entries(state.document.nodesById).filter(
          ([candidateId]) => !deletedIdSet.has(candidateId),
        ),
      );
      const siblingIds = getSiblingIds(state.document, parentId).filter(
        (candidateId) => candidateId !== nodeId,
      );
      const document = setSiblingIds(
        {
          ...state.document,
          nodesById,
        },
        parentId,
        siblingIds,
      );

      return {
        document,
        selectedNodeId: getSelectionAfterDelete(
          document,
          deletedIds,
          state.selectedNodeId,
        ),
      };
    }),
  clearCanvas: () => set({ document: emptyDocument, selectedNodeId: null }),
}));
