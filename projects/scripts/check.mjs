import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { Script } from "node:vm";
const root = path.resolve(import.meta.dirname, ".."),
  site = path.join(root, "site");
let count = 0;
const files = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else files.push(p);
  }
}
walk(site);
for (const file of files.filter((f) => /\.(html|css)$/.test(f))) {
  const s = fs.readFileSync(file, "utf8");
  for (const m of s.matchAll(
    /(?:src|href)=["']([^"']+)["']|url\(["']?([^\s)'";]+)["']?\)/g,
  )) {
    const value = m[1] || m[2];
    if (!value || /^(#|[a-z]+:|\/\/)/i.test(value)) continue;
    const clean = decodeURIComponent(value.split(/[?#]/)[0]);
    if (!clean || clean.startsWith("#")) continue;
    const target = clean.startsWith("/")
      ? path.join(site, clean)
      : path.resolve(path.dirname(file), clean);
    assert.ok(
      fs.existsSync(target),
      `Missing asset: ${path.relative(site, file)} → ${value}`,
    );
    count++;
  }
}
assert.ok(
  !files.some((p) =>
    /\.env|\.pem|\.key$|source-catalog|server\.cjs/.test(path.basename(p)),
  ),
  "Private project file found in public output",
);
for (const demo of [
  "dessert",
  "atelier",
  "loyalty",
  "f1",
  "flight",
  "community",
  "market",
  "seating",
  "phonepad",
])
  assert.ok(fs.existsSync(path.join(site, "demos", demo, "index.html")));
for (const name of ["loyalty", "market", "seating", "phonepad"]) {
  if (["loyalty", "market", "seating", "phonepad"].includes(name)) {
    const page = fs.readFileSync(
      path.join(site, "demos", name, "index.html"),
      "utf8",
    );
    for (const script of page.matchAll(/<script>([\s\S]*?)<\/script>/g))
      new Script(script[1]);
    assert.ok(
      !/fetch\(|XMLHttpRequest|sendBeacon/.test(page),
      "Sample must be offline: " + name,
    );
  }
}
// Local booking adapter contract: a confirmed slot blocks overlap, cancellation
// releases it, and the demo never makes a production network request.
const { transform } = await import("esbuild");
const catalog = fs
  .readFileSync(path.join(root, "demo-source/atelier/catalog.ts"), "utf8")
  .replaceAll("export ", "");
const api = fs
  .readFileSync(path.join(root, "demo-source/atelier/demo-api.ts"), "utf8")
  .replace(/^import .*?;\s*/, "")
  .replaceAll("export ", "");
const harness = `${catalog}\n${api}\nconst day=nextOpenDay();const first=(await (await demoFetch('/api/salon?action=slots&day='+day+'&service=cut&staff=lili')).json()).slots[0];const body={action:'book',serviceId:'cut',staffId:'lili',day,minute:first.minute,name:'Test',email:'test@example.invalid',phone:'000000000'};const booked=await demoFetch('/api/salon',{method:'POST',body:JSON.stringify(body)});if(!booked.ok)throw Error('Booking failed');const duplicate=await demoFetch('/api/salon',{method:'POST',body:JSON.stringify(body)});if(duplicate.status!==409)throw Error('Overlap allowed');const data=await(await demoFetch('/api/salon')).json();await demoFetch('/api/salon',{method:'POST',body:JSON.stringify({action:'cancel',id:data.bookings[0].id})});const again=await demoFetch('/api/salon',{method:'POST',body:JSON.stringify(body)});if(!again.ok)throw Error('Cancellation did not release slot');console.log('Booking adapter: create, overlap protection and cancellation OK');`;
const result = await transform(harness, {
  loader: "ts",
  format: "esm",
  target: "es2022",
});
const file = path.join(root, "work/booking-check.mjs");
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(
  file,
  `globalThis.location={origin:'http://localhost'};globalThis.localStorage={getItem:()=>null,setItem:()=>{}};\n` +
    result.code,
);
const test = spawnSync(process.execPath, [file], { encoding: "utf8" });
assert.equal(test.status, 0, test.stderr);
console.log(test.stdout.trim());
console.log(`PASS: ${count} checks. All nine local demos are available.`);
