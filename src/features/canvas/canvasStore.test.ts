import { beforeEach, describe, expect, it } from "vitest";
import { useCanvasStore } from "./canvasStore";

function resetStore() {
  useCanvasStore.setState({
    document: { rootIds: [], nodesById: {} },
    selectedNodeId: null,
  });
}

describe("canvasStore", () => {
  beforeEach(() => {
    resetStore();
  });

  it("adds a node at the root and selects it", () => {
    useCanvasStore.getState().addNode("button");

    const state = useCanvasStore.getState();
    const nodeId = state.document.rootIds[0];

    expect(state.document.rootIds).toHaveLength(1);
    expect(state.document.nodesById[nodeId]).toMatchObject({
      definitionId: "button",
      textContent: "Save",
    });
    expect(state.selectedNodeId).toBe(nodeId);
  });

  it("adds child nodes inside a Card", () => {
    const { addNode } = useCanvasStore.getState();

    addNode("card");
    const cardId = useCanvasStore.getState().document.rootIds[0];

    addNode("button", cardId);

    const state = useCanvasStore.getState();
    const card = state.document.nodesById[cardId];
    const childId = card.childIds[0];

    expect(card.childIds).toHaveLength(1);
    expect(state.document.nodesById[childId]).toMatchObject({
      definitionId: "button",
    });
    expect(state.selectedNodeId).toBe(childId);
  });

  it("reorders root nodes by active and target ids", () => {
    const { addNode, reorderNodes } = useCanvasStore.getState();

    addNode("button");
    addNode("text-input");
    addNode("card");

    const [buttonId, inputId, cardId] = useCanvasStore.getState().document.rootIds;

    reorderNodes("root", cardId, buttonId);

    expect(useCanvasStore.getState().document.rootIds).toEqual([
      cardId,
      buttonId,
      inputId,
    ]);
  });

  it("reorders Card child nodes", () => {
    const { addNode, reorderNodes } = useCanvasStore.getState();

    addNode("card");
    const cardId = useCanvasStore.getState().document.rootIds[0];
    addNode("button", cardId);
    addNode("text-input", cardId);

    const [buttonId, inputId] =
      useCanvasStore.getState().document.nodesById[cardId].childIds;

    reorderNodes(cardId, inputId, buttonId);

    expect(
      useCanvasStore.getState().document.nodesById[cardId].childIds,
    ).toEqual([inputId, buttonId]);
  });

  it("moves a root node into a node container", () => {
    const { addNode, moveNode } = useCanvasStore.getState();

    addNode("flex");
    addNode("text-input");

    const [flexId, inputId] = useCanvasStore.getState().document.rootIds;

    moveNode(inputId, flexId);

    const state = useCanvasStore.getState();
    expect(state.document.rootIds).toEqual([flexId]);
    expect(state.document.nodesById[flexId].childIds).toEqual([inputId]);
    expect(state.selectedNodeId).toBe(inputId);
  });

  it("moves a child node back to the root", () => {
    const { addNode, moveNode } = useCanvasStore.getState();

    addNode("flex");
    const flexId = useCanvasStore.getState().document.rootIds[0];
    addNode("button", flexId);
    addNode("text-input", flexId);
    const [buttonId, inputId] =
      useCanvasStore.getState().document.nodesById[flexId].childIds;

    moveNode(inputId, "root");

    const state = useCanvasStore.getState();
    expect(state.document.nodesById[flexId].childIds).toEqual([buttonId]);
    expect(state.document.rootIds).toEqual([flexId, inputId]);
  });

  it("moves a child node between containers", () => {
    const { addNode, moveNode } = useCanvasStore.getState();

    addNode("box");
    addNode("flex");
    const [boxId, flexId] = useCanvasStore.getState().document.rootIds;
    addNode("button", boxId);
    const buttonId = useCanvasStore.getState().document.nodesById[boxId].childIds[0];

    moveNode(buttonId, flexId);

    const state = useCanvasStore.getState();
    expect(state.document.nodesById[boxId].childIds).toEqual([]);
    expect(state.document.nodesById[flexId].childIds).toEqual([buttonId]);
  });

  it("does not move a node inside its own subtree", () => {
    const { addNode, moveNode } = useCanvasStore.getState();

    addNode("box");
    const boxId = useCanvasStore.getState().document.rootIds[0];
    addNode("flex", boxId);
    const flexId = useCanvasStore.getState().document.nodesById[boxId].childIds[0];

    moveNode(boxId, flexId);

    const state = useCanvasStore.getState();
    expect(state.document.rootIds).toEqual([boxId]);
    expect(state.document.nodesById[boxId].childIds).toEqual([flexId]);
  });

  it("deep duplicates a node after the original and selects the duplicate", () => {
    const { addNode, duplicateNode } = useCanvasStore.getState();

    addNode("card");
    const cardId = useCanvasStore.getState().document.rootIds[0];
    addNode("button", cardId);

    duplicateNode(cardId);

    const state = useCanvasStore.getState();
    const [originalId, duplicateId] = state.document.rootIds;
    const original = state.document.nodesById[originalId];
    const duplicate = state.document.nodesById[duplicateId];

    expect(state.document.rootIds).toHaveLength(2);
    expect(duplicate).toMatchObject({
      definitionId: original.definitionId,
      props: original.props,
    });
    expect(duplicate.id).not.toBe(original.id);
    expect(duplicate.childIds).toHaveLength(1);
    expect(duplicate.childIds[0]).not.toBe(original.childIds[0]);
    expect(state.document.nodesById[duplicate.childIds[0]]).toMatchObject({
      definitionId: "button",
    });
    expect(state.selectedNodeId).toBe(duplicate.id);
  });

  it("deletes a subtree", () => {
    const { addNode, removeNode } = useCanvasStore.getState();

    addNode("card");
    const cardId = useCanvasStore.getState().document.rootIds[0];
    addNode("button", cardId);
    const childId = useCanvasStore.getState().document.nodesById[cardId].childIds[0];

    removeNode(cardId);

    const state = useCanvasStore.getState();
    expect(state.document.rootIds).toEqual([]);
    expect(state.document.nodesById[cardId]).toBeUndefined();
    expect(state.document.nodesById[childId]).toBeUndefined();
  });

  it("moves selection to the first remaining node when deleting selected subtree", () => {
    const { addNode, removeNode, selectNode } = useCanvasStore.getState();

    addNode("button");
    addNode("card");

    const [buttonId, cardId] = useCanvasStore.getState().document.rootIds;
    selectNode(cardId);

    removeNode(cardId);

    expect(useCanvasStore.getState().selectedNodeId).toBe(buttonId);
  });
});
