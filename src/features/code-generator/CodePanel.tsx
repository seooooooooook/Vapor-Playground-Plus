import { useEffect, useState } from "react";
import { useCanvasStore } from "../canvas/canvasStore";
import { generateTsx } from "./generateTsx";

export function CodePanel() {
  const document = useCanvasStore((state) => state.document);
  const [copied, setCopied] = useState(false);
  const [generatedCode, setGeneratedCode] = useState(
    "// Add components to generate TSX.",
  );

  useEffect(() => {
    let isMounted = true;

    generateTsx(document)
      .then((code) => {
        if (isMounted) {
          setGeneratedCode(code);
        }
      })
      .catch(() => {
        if (isMounted) {
          setGeneratedCode("// Unable to generate TSX from current canvas.");
        }
      });

    return () => {
      isMounted = false;
    };
  }, [document]);

  async function copyCode() {
    await navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <section className="flex h-[300px] shrink-0 flex-col overflow-hidden rounded-lg border border-slate-200 bg-slate-950 shadow-sm dark:border-slate-700 dark:bg-slate-950">
      <div className="flex shrink-0 items-center justify-between border-b border-slate-800 px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">
            TSX
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            GeneratedView.tsx
          </p>
        </div>
        <button
          type="button"
          className="rounded bg-white px-3 py-1.5 text-sm font-medium text-slate-950 dark:bg-slate-700 dark:text-slate-100"
          onClick={copyCode}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre
        data-testid="generated-code"
        className="min-h-0 flex-1 overflow-auto p-4 text-sm leading-6 text-slate-100"
      >
        <code>{generatedCode}</code>
      </pre>
    </section>
  );
}
