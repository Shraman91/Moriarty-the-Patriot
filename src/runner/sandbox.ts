import type { Execution, ExecutionResult, Executor } from "./types";

export const executionLimitMs = 2_800;
const startupLimitMs = 25_000;
const pyodideIndex = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
const sources = new Map<string, Promise<string>>();

function sourceAt(file: string) {
  const existing = sources.get(file);
  if (existing) return existing;
  const request = fetch(`/runner/${file}.js`).then((response) => {
    if (!response.ok) throw new Error("The worker script could not be loaded.");
    return response.text();
  }).catch((error: unknown) => {
    sources.delete(file);
    throw error;
  });
  sources.set(file, request);
  return request;
}

function frameMarkup(nonce: string, python: boolean) {
  const cdn = python ? pyodideIndex : "";
  const csp = [
    "default-src 'none'",
    `script-src 'nonce-${nonce}' 'unsafe-eval' ${cdn}`.trim(),
    "worker-src blob:",
    `connect-src ${python ? cdn : "'none'"}`,
    "base-uri 'none'",
    "form-action 'none'",
  ].join("; ");
  return `<!doctype html><meta http-equiv="Content-Security-Policy" content="${csp}">
    <script nonce="${nonce}">
      addEventListener("message", (event) => {
        if (event.source !== parent || event.data?.kind !== "start-runner" || !event.ports[0]) return;
        const port = event.ports[0];
        let url;
        try {
          url = URL.createObjectURL(new Blob([event.data.source], { type: "text/javascript" }));
          const worker = new Worker(url);
          port.onmessage = () => {
            worker.terminate();
            port.postMessage({ kind: "stopped" });
          };
          worker.addEventListener("error", () => port.postMessage({ kind: "unavailable" }), { once: true });
          addEventListener("pagehide", () => worker.terminate(), { once: true });
          worker.postMessage({ index: event.data.index }, [event.ports[1]]);
        } catch {
          port.postMessage({ kind: "unavailable" });
        } finally {
          if (url) setTimeout(() => URL.revokeObjectURL(url), 1000);
        }
      }, { once: true });
    </script>`;
}

function communicate(execution: Execution, source: string, signal?: AbortSignal): Promise<ExecutionResult> {
  return new Promise((resolve) => {
    const frame = document.createElement("iframe");
    const relay = new MessageChannel();
    const worker = new MessageChannel();
    const python = execution.language === "python";
    let done = false;
    let sent = false;
    let timer = setTimeout(() => finish({ status: "unavailable" }), startupLimitMs);

    function finish(result: ExecutionResult) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      worker.port1.close();
      const detach = () => {
        clearTimeout(detachDeadline);
        relay.port1.close();
        frame.remove();
      };
      const detachDeadline = setTimeout(detach, 80);
      relay.port1.onmessage = detach;
      relay.port1.postMessage({ kind: "stop" });
      resolve(result);
    }

    const abort = () => finish({ status: "unavailable", details: "cancelled" });
    if (signal?.aborted) {
      abort();
      return;
    }
    signal?.addEventListener("abort", abort, { once: true });
    frame.hidden = true;
    frame.title = "Code execution workshop";
    frame.setAttribute("sandbox", "allow-scripts");
    frame.srcdoc = frameMarkup(crypto.randomUUID(), python);

    relay.port1.onmessage = () => finish({ status: "unavailable" });
    worker.port1.onmessage = ({ data }) => {
      if (data?.kind === "ready" && !sent) {
        sent = true;
        clearTimeout(timer);
        timer = setTimeout(() => finish({ status: "timeout" }), executionLimitMs);
        worker.port1.postMessage({ kind: "run", execution });
      } else if (data?.kind === "complete" && sent && Array.isArray(data.samples)) {
        finish({ status: "complete", samples: data.samples });
      } else if (data?.kind === "unavailable") {
        finish({ status: "unavailable", details: data.details });
      }
    };

    frame.addEventListener("load", () => {
      frame.contentWindow?.postMessage(
        { kind: "start-runner", index: python ? pyodideIndex : "", source },
        "*",
        [relay.port2, worker.port2],
      );
    }, { once: true });
    document.body.append(frame);
  });
}

export const execute: Executor = async (execution, signal) => {
  try {
    const scripts = await Promise.all([sourceAt("worker"), sourceAt(execution.language)]);
    return await communicate(execution, `(() => {\n${scripts.join("\n")}\n})();`, signal);
  } catch (error) {
    return { status: "unavailable", details: error instanceof Error ? error.message : undefined };
  }
};
