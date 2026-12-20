const outputLimit = 16_000;

function capture() {
  const output = { stdout: "", stderr: "" };
  return {
    output,
    append(stream, value) {
      const left = outputLimit - output[stream].length;
      if (left <= 0) return;
      output[stream] += String(value).slice(0, left);
    },
  };
}

// The language adapter invokes this function after the worker scripts are joined.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function startRuntime(initialize) {
  self.addEventListener("message", async (event) => {
    const port = event.ports[0];
    let run;
    try {
      run = await initialize(event.data.index);
    } catch (error) {
      port.postMessage({ kind: "unavailable", details: error.message });
      return;
    }
    port.addEventListener("message", async ({ data }) => {
      if (data?.kind !== "run") return;
      const { source, target, inputs } = data.execution;
      const samples = [];
      for (const input of inputs) {
        const collector = capture();
        try {
          const value = await run(source, target, input, collector);
          samples.push({ ...collector.output, value });
        } catch (error) {
          samples.push({ ...collector.output, error: String(error).slice(-4_000) });
        }
      }
      port.postMessage({ kind: "complete", samples });
    }, { once: true });
    port.start();
    port.postMessage({ kind: "ready" });
  }, { once: true });
}
