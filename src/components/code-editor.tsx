"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import type { Language } from "@/engine/schema";

const Monaco = dynamic(async () => {
  const { default: Editor, loader } = await import("@monaco-editor/react");
  loader.config({ paths: { vs: "/editor/vs" } });
  return Editor;
}, { ssr: false, loading: () => <p role="status">Preparing the editor…</p> });

export function CodeEditor({ language, value, onChange }: {
  language: Language;
  value: string;
  onChange: (value: string) => void;
}) {
  const [plain, setPlain] = useState(false);
  return (
    <div className="code-editor">
      <label className="editor-switch">
        <input type="checkbox" checked={plain} onChange={(event) => setPlain(event.target.checked)} /> Plain text editor
      </label>
      {plain ? (
        <textarea aria-label="Your code" value={value} rows={9} spellCheck={false} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <Monaco language={language} value={value} onChange={(next) => onChange(next ?? "")}
          height={240} theme="yard" loading={<p role="status">Opening the editor…</p>}
          beforeMount={(monaco) => monaco.editor.defineTheme("yard", {
            base: "vs-dark", inherit: true, rules: [
              { token: "comment", foreground: "BBA587", fontStyle: "italic" },
              { token: "keyword", foreground: "E4AE6C" },
              { token: "string", foreground: "D4CC91" },
              { token: "number", foreground: "A9C9CE" },
            ],
            colors: {
              "editor.background": "#17120F",
              "editor.foreground": "#F3E7CE",
              "editorLineNumber.foreground": "#B59670",
              "editorCursor.foreground": "#EDC478",
              "editor.selectionBackground": "#604A36",
            },
          })}
          options={{
            ariaLabel: "Your code",
            automaticLayout: true,
            fontFamily: "JetBrains Mono, Consolas, monospace",
            fontSize: 14,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            tabSize: 4,
            wordWrap: "on",
            accessibilitySupport: "auto",
            fixedOverflowWidgets: true,
          }}
        />
      )}
    </div>
  );
}
