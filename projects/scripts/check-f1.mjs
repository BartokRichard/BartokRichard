import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const root = path.resolve(import.meta.dirname, ".."),
  out = path.join(root, "work/f1-adapter-check.mjs");
fs.mkdirSync(path.dirname(out), { recursive: true });
await build({
  entryPoints: [path.join(root, "demo-source/f1/demo-api.ts")],
  outfile: out,
  bundle: true,
  platform: "node",
  format: "esm",
  logLevel: "silent",
});
globalThis.location = { origin: "http://localhost" };
const memory = new Map();
globalThis.localStorage = {
  getItem: (k) => memory.get(k) || null,
  setItem: (k, v) => memory.set(k, v),
};
const { demoFetch, getState } = await import(pathToFileURL(out).href);
const state = getState();
assert.deepEqual(
  state.players.map((p) => p.name),
  ["Te", "Apex", "Boxutca", "Kerékvetők"],
);
const race = state.races.find((r) => Date.parse(r.deadline) > Date.now());
assert.ok(race, "No playable demo weekend");
const prediction = {
  pole: "1:31.374",
  qualifying: ["Norris", "Leclerc", "Russell"],
  race: ["Norris", "Verstappen", "Piastri"],
  sprint: race.sprint ? ["Hamilton", "Leclerc", "Norris"] : [],
  sprintQualifying: race.sprint ? ["Norris", "Piastri", "Russell"] : [],
};
const post = (body) =>
  demoFetch("/api/game", { method: "POST", body: JSON.stringify(body) });
assert.equal(
  (await post({ action: "save-prediction", raceId: race.id, data: prediction }))
    .status,
  200,
);
assert.equal(
  getState()
    .races.find((r) => r.id === race.id)
    .predictions.find((p) => p.playerId === "you").data.pole,
  "1:31.374",
);
assert.equal(
  (
    await post({
      action: "save-prediction",
      raceId: race.id,
      data: { ...prediction, race: ["Norris", "Norris", "Leclerc"] },
    })
  ).status,
  400,
);
const closed = state.races.find((r) => Date.parse(r.deadline) < Date.now());
if (closed)
  assert.equal(
    (
      await post({
        action: "save-prediction",
        raceId: closed.id,
        data: prediction,
      })
    ).status,
    400,
  );
assert.equal(
  (await demoFetch("/api/account", { method: "POST", body: "{}" })).status,
  400,
);
assert.ok(memory.has("codenest-demo-f1-v1"));
console.log(
  "F1 adapter: anonymous players, local save, duplicate-driver validation, deadlines and real-account exclusion OK.",
);
