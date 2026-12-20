import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { expect, it } from "vitest";

it("captures JavaScript output and preserves a function's returned JSON", async () => {
  const base = await readFile("public/runner/worker.js", "utf8");
  const javascript = await readFile("public/runner/javascript.js", "utf8");
  const { port1, port2 } = new MessageChannel();
  runInNewContext(`${base}\n${javascript}`, {
    self: { addEventListener: (_event: string, listener: (event: unknown) => void) => {
      void listener({ data: { index: "" }, ports: [port2] });
    } },
  });
  try {
    const result = await new Promise((resolve) => {
      port1.onmessage = ({ data }) => {
        if (data.kind === "ready") {
          port1.postMessage({ kind: "run", execution: {
            source: 'function echo(n) { console.log("Recorded", n); return { amount: n }; }',
            target: { mode: "function", name: "echo" },
            inputs: [{ args: [7], stdin: [] }],
          } });
        } else resolve(data.samples);
      };
    });
    expect(result).toEqual([{ stdout: "Recorded 7\n", stderr: "", value: { amount: 7 } }]);
  } finally {
    port1.close();
    port2.close();
  }
});
