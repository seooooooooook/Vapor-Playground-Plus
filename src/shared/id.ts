export function createNodeId(definitionId: string) {
  return `${definitionId}-${crypto.randomUUID()}`;
}
