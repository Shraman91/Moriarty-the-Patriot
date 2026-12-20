import { cp, mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const destination = resolve("public/editor/vs");
await mkdir(destination, { recursive: true });
await cp(resolve("node_modules/monaco-editor/min/vs"), destination, { recursive: true, force: true });
