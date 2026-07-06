import { useMemo, useState } from "react";
import { useCanvasStore } from "../canvas/canvasStore";
import { generateJsx } from "./generateJsx";

export function CodePanel() {
  const nodes = useCanvasStore((state) => state.nodes);
  const [copied, setCopied] = useState(false);
  const generatedCode = useMemo(() => generateJsx(nodes), [nodes]);

  async function copyCode() {
    if (!generatedCode) {
      return;
    }

    await navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-slate-950 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">
          JSX
        </h2>
        <button
          type="button"
          className="rounded bg-white px-3 py-1.5 text-sm font-medium text-slate-950 disabled:opacity-40"
          disabled={!generatedCode}
          onClick={copyCode}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="max-h-72 overflow-auto p-4 text-sm leading-6 text-slate-100">
        <code>{generatedCode || "// Add components to generate JSX."}</code>
      </pre>
    </section>
  );
}
