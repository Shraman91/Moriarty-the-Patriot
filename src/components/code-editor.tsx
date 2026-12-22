"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Terminal } from "lucide-react";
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
      <header className="editor-toolbar">
        <span><Terminal size={16} aria-hidden="true" /> {language === "python" ? "Python" : "JavaScript"}</span>
        <label className="editor-switch">
          <input type="checkbox" checked={plain} onChange={(event) => setPlain(event.target.checked)} /> Plain text editor
        </label>
      </header>
      {plain ? (
        <textarea aria-label="Your code" value={value} rows={9} spellCheck={false} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <Monaco language={language} value={value} onChange={(next) => onChange(next ?? "")}
          height={240} theme="yard" loading={<p role="status">Opening the editor…</p>}
          beforeMount={(monaco) => monaco.editor.defineTheme("yard", {
            base: "vs-dark", inherit: true, rules: [
              { token: "comment", foreground: "9EA8B8", fontStyle: "italic" },
              { token: "keyword", foreground: "F3BF81" },
              { token: "string", foreground: "BBD5A0" },
              { token: "number", foreground: "9DD7DE" },
            ],
            colors: {
              "editor.background": "#10131B",
              "editor.foreground": "#EEE5D6",
              "editorLineNumber.foreground": "#8E98AA",
              "editorCursor.foreground": "#F0C692",
              "editor.selectionBackground": "#504253",
              "editor.lineHighlightBackground": "#1A202C",
            },
          })}
          options={{
            ariaLabel: "Your code",
            automaticLayout: true,
            fontFamily: "JetBrains Mono, Consolas, monospace",
            fontSize: 14,
            padding: { top: 11, bottom: 11 },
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
