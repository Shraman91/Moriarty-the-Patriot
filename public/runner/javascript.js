/* global startRuntime */

startRuntime(async () => {
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

  return async (source, target, input, collector) => {
    const log = (stream) => (...args) => collector.append(stream, args.map(String).join(" ") + "\n");
    const print = log("stdout");
    const console = Object.freeze({ log: print, info: print, warn: log("stderr"), error: log("stderr") });
    const lines = [...input.stdin];
    const prompt = (message = "") => {
      collector.append("stdout", message);
      return lines.shift() ?? null;
    };
    let tail = "";
    if (target.mode === "function") {
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(target.name)) throw new Error("Invalid function name");
      tail = "\nreturn " + target.name + "(...arguments[3]);";
    }
    const run = new AsyncFunction("console", "print", "prompt", '"use strict";\n' + source + tail);
    const result = await run(console, print, prompt, input.args);
    if (target.mode === "stdout" || result === undefined) return undefined;
    if (typeof result === "number" && !Number.isFinite(result)) throw new TypeError("Expected a finite number");
    const serialized = JSON.stringify(result);
    if (serialized === undefined || serialized.length > 32_000) throw new TypeError("Expected a small JSON value");
    return JSON.parse(serialized);
  };
});
