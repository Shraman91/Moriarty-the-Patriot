import type { NextConfig } from "next";

const localPython = Boolean(process.env.PYODIDE_DIST);

const config: NextConfig = {
  env: { NEXT_PUBLIC_LOCAL_PYODIDE: localPython ? "1" : "0" },
  async headers() {
    return localPython ? [{
      source: "/runner/pyodide/:path*",
      headers: [{ key: "Access-Control-Allow-Origin", value: "*" }],
    }] : [];
  },
};

export default config;
