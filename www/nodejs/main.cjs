// Entry point used by the Android app.
//
// The Capacitor Node.js plugin starts this file inside the phone, in its own thread, as a
// normal Node.js process. It does three things:
//   1. asks the app for a writable folder and points the terminal's saved data there,
//   2. copies the bundled starter settings in on first launch,
//   3. starts the real server (server.js), which serves the terminal on 127.0.0.1:3777.
const fs = require("node:fs");
const path = require("node:path");

let dataDir;
try {
  const { app } = require("bridge");
  dataDir = app.datadir();
} catch {
  // Not running inside the app (desktop testing): fall back to ./data next to this file.
  dataDir = path.join(__dirname, "data");
}
fs.mkdirSync(dataDir, { recursive: true });

// First launch only: seed the watchlist and chart layout so it opens on a real chart.
try {
  const seed = path.join(__dirname, "seed", "state.json");
  const target = path.join(dataDir, "state.json");
  if (fs.existsSync(seed) && !fs.existsSync(target)) fs.copyFileSync(seed, target);
} catch {
  // A missing seed is not fatal: the terminal starts with its own defaults.
}

process.env.QT_DATA_DIR = dataDir;
if (!process.env.HOST) process.env.HOST = "127.0.0.1";
if (!process.env.PORT) process.env.PORT = "3777";

// server.js only starts the web server when it is the entry point (it compares process.argv[1]
// with its own path), so point argv[1] at it before loading it.
process.argv[1] = path.join(__dirname, "server.js");

import("./server.js").catch((e) => {
  console.error("quant-terminal failed to start:", e);
  process.exitCode = 1;
});
