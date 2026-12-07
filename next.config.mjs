/** @type {import('next').NextConfig} */
import path from "node:path";

// Additive only: preload a compatibility bridge in every Next build worker.
const shim = path.resolve(process.cwd(), "react18-compat.cjs");
process.env.NODE_OPTIONS = [process.env.NODE_OPTIONS, `--require ${shim}`]
  .filter(Boolean)
  .join(" ");

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
};

export default config;
