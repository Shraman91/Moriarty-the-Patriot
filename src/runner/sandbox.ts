import type { Execution, ExecutionResult, Executor } from "./types";

export const executionLimitMs = 2_800;
const startupLimitMs = 25_000;
const pythonStartupLimitMs = 60_000;
const cdnIndex = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
const sources = new Map<string, Promise<string>>();

function sourceAt(file: string) {
  const existing = sources.get(file);
  if (existing) return existing;
  const request = fetch(`/runner/${file}.js`, { signal: AbortSignal.timeout(startupLimitMs) }).then((response) => {
    if (!response.ok) throw new Error("The worker script could not be loaded.");
    return response.text();
  }).catch((error: unknown) => {
    sources.delete(file);
    throw error;
  });
  sources.set(file, request);
  return request;
}

function frameMarkup(nonce: string, runtime: string) {
  const csp = [
    "default-src 'none'",
    `script-src 'nonce-${nonce}' 'unsafe-eval' ${runtime}`.trim(),
    "worker-src blob:",
    `connect-src ${runtime || "'none'"}`,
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
          const stop = () => {
            worker.terminate();
            URL.revokeObjectURL(url);
          };
          port.onmessage = () => {
            stop();
            port.postMessage({ kind: "stopped" });
          };
          worker.addEventListener("error", () => port.postMessage({ kind: "unavailable" }), { once: true });
          addEventListener("pagehide", stop, { once: true });
          worker.postMessage({ index: event.data.index }, [event.ports[1]]);
        } catch {
          if (url) URL.revokeObjectURL(url);
          port.postMessage({ kind: "unavailable" });
        }
      }, { once: true });
    </script>`;
}

function communicate(execution: Execution, source: string, signal?: AbortSignal, onStart?: () => void): Promise<ExecutionResult> {
  return new Promise((resolve) => {
    const frame = document.createElement("iframe");
    const relay = new MessageChannel();
    const worker = new MessageChannel();
    const runtime = execution.language === "python"
      ? process.env.NEXT_PUBLIC_LOCAL_PYODIDE === "1"
        ? new URL("/runner/pyodide/", window.location.href).href
        : cdnIndex
      : "";
    const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
    let done = false;
    let sent = false;
    let timer = setTimeout(() => finish({ status: "unavailable" }), runtime ? pythonStartupLimitMs : startupLimitMs);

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
    frame.srcdoc = frameMarkup(nonce, runtime);

    relay.port1.onmessage = () => finish({ status: "unavailable" });
    worker.port1.onmessage = ({ data }) => {
      if (data?.kind === "ready" && !sent) {
        sent = true;
        clearTimeout(timer);
        timer = setTimeout(() => finish({ status: "timeout" }), executionLimitMs);
        worker.port1.postMessage({ kind: "run", execution });
        onStart?.();
      } else if (data?.kind === "complete" && sent && Array.isArray(data.samples)) {
        finish({ status: "complete", samples: data.samples });
      } else if (data?.kind === "unavailable") {
        finish({ status: "unavailable", details: data.details });
      }
    };

    frame.addEventListener("load", () => {
      frame.contentWindow?.postMessage(
        { kind: "start-runner", index: runtime, source },
        "*",
        [relay.port2, worker.port2],
      );
    }, { once: true });
    document.body.append(frame);
  });
}

export const execute: Executor = async (execution, signal, onStart) => {
  try {
    const scripts = await Promise.all([sourceAt("worker"), sourceAt(execution.language)]);
    return await communicate(execution, `(() => {\n${scripts.join("\n")}\n})();`, signal, onStart);
  } catch (error) {
    return { status: "unavailable", details: error instanceof Error ? error.message : undefined };
  }
};
