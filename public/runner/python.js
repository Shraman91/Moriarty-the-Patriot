/* global startRuntime, importScripts, loadPyodide */

startRuntime(async (indexURL) => {
  importScripts(indexURL + "pyodide.js");
  const python = await loadPyodide({ indexURL });
  const makeDict = python.globals.get("dict");
  const wrapper = [
    "import json as _json",
    "import sys as _sys",
    "_workspace = {'__name__': '__main__'}",
    "try:",
    "    exec(compile(_learner_code, '<investigation>', 'exec'), _workspace)",
    "    if _function_name:",
    "        _candidate = _workspace.get(_function_name)",
    "        if not callable(_candidate):",
    "            raise NameError(f'Define the function {_function_name} before running the tests')",
    "        _result = _json.dumps(_candidate(*_json.loads(_arguments)), allow_nan=False)",
    "finally:",
    "    _sys.stdout.flush()",
    "    _sys.stderr.flush()",
    "_result if _function_name else None",
  ].join("\n");

  return (source, target, input, collector) => {
    const lines = [...input.stdin];
    python.setStdin({ stdin: () => lines.shift() ?? undefined, isatty: false });
    const stdout = new TextDecoder();
    const stderr = new TextDecoder();
    python.setStdout({ write: (bytes) => {
      collector.append("stdout", stdout.decode(bytes, { stream: true }));
      return bytes.length;
    } });
    python.setStderr({ write: (bytes) => {
      collector.append("stderr", stderr.decode(bytes, { stream: true }));
      return bytes.length;
    } });
    const globals = makeDict();
    try {
      globals.set("_learner_code", source);
      globals.set("_function_name", target.mode === "function" ? target.name : "");
      globals.set("_arguments", JSON.stringify(input.args));
      const result = python.runPython(wrapper, { globals });
      if (typeof result !== "string") return undefined;
      if (result.length > 32_000) throw new TypeError("Expected a small JSON value");
      return JSON.parse(result);
    } finally {
      collector.append("stdout", stdout.decode());
      collector.append("stderr", stderr.decode());
      globals.destroy();
    }
  };
});
