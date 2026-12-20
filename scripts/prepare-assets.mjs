import { cp, mkdir, stat } from "node:fs/promises";
import { join, resolve } from "node:path";

const destination = resolve("public/editor/vs");
await mkdir(destination, { recursive: true });
await cp(resolve("node_modules/monaco-editor/min/vs"), destination, { recursive: true, force: true });

const runtime = process.env.PYODIDE_DIST;
if (runtime) {
  const source = resolve(runtime);
  const target = resolve("public/runner/pyodide");
  const files = ["pyodide.js", "pyodide.asm.js", "pyodide.asm.wasm", "pyodide-lock.json", "python_stdlib.zip"];

  for (const file of files) {
    const asset = await stat(join(source, file)).catch(() => undefined);
    if (!asset?.isFile() || asset.size === 0) throw new Error(`PYODIDE_DIST is missing a usable ${file}: ${source}`);
  }

  if (source !== target) {
    await mkdir(target, { recursive: true });
    await Promise.all(files.map((file) => cp(join(source, file), join(target, file))));
  }
}
