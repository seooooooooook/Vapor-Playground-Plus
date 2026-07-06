import { beforeEach, describe, expect, it } from "vitest";
import { useCanvasStore } from "./canvasStore";

describe("canvasStore", () => {
  beforeEach(() => {
    useCanvasStore.setState({ nodes: [], selectedNodeId: null });
  });

  it("duplicates a node after the original and selects the duplicate", () => {
    const { addNode, duplicateNode } = useCanvasStore.getState();

    addNode("button");
    const original = useCanvasStore.getState().nodes[0];

    duplicateNode(original.id);

    const state = useCanvasStore.getState();
    expect(state.nodes).toHaveLength(2);
    expect(state.nodes[1]).toMatchObject({
      definitionId: original.definitionId,
      props: original.props,
      children: original.children,
    });
    expect(state.nodes[1].id).not.toBe(original.id);
    expect(state.selectedNodeId).toBe(state.nodes[1].id);
  });

  it("reorders nodes by active and target ids", () => {
    const { addNode, reorderNodes } = useCanvasStore.getState();

    addNode("button");
    addNode("input");
    addNode("card");

    const [button, input, card] = useCanvasStore.getState().nodes;

    reorderNodes(card.id, button.id);

    expect(useCanvasStore.getState().nodes.map((node) => node.id)).toEqual([
      card.id,
      button.id,
      input.id,
    ]);
  });

  it("moves selection to the first remaining node when deleting the selected node", () => {
    const { addNode, removeNode } = useCanvasStore.getState();

    addNode("button");
    addNode("input");

    const [button, input] = useCanvasStore.getState().nodes;
    expect(useCanvasStore.getState().selectedNodeId).toBe(input.id);

    removeNode(input.id);

    expect(useCanvasStore.getState().selectedNodeId).toBe(button.id);
  });
});
