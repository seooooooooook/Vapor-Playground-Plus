import { getComponentDefinition } from "../../shared/componentDefinitions";
import type { CanvasNode } from "../../shared/types";

type Props = {
  node: CanvasNode;
};

export function RenderVaporPreview({ node }: Props) {
  const definition = getComponentDefinition(node.definitionId);

  if (!definition) {
    return null;
  }

  if (definition.id === "button") {
    return (
      <span className="inline-flex min-h-9 items-center rounded-md bg-sky-600 px-3 py-2 text-sm font-medium text-white">
        {node.children}
      </span>
    );
  }

  if (definition.id === "input") {
    return (
      <input
        className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
        placeholder={String(node.props.placeholder ?? "")}
        disabled={Boolean(node.props.disabled)}
        readOnly
      />
    );
  }

  if (definition.id === "select") {
    return (
      <select
        className="h-10 w-full rounded-md border border-slate-300 px-3 text-sm"
        disabled={Boolean(node.props.disabled)}
        value=""
        onChange={() => undefined}
      >
        <option value="">{String(node.props.placeholder ?? "")}</option>
      </select>
    );
  }

  if (definition.id === "checkbox") {
    return (
      <label className="inline-flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={Boolean(node.props.checked)} readOnly />
        {node.children}
      </label>
    );
  }

  if (definition.id === "card") {
    return (
      <article className="rounded-md border border-slate-200 bg-white p-4">
        <h3 className="text-sm font-semibold text-slate-950">
          {String(node.props.title ?? "")}
        </h3>
        <p className="mt-2 text-sm text-slate-600">{node.children}</p>
      </article>
    );
  }

  return null;
}
