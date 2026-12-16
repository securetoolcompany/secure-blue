import fs from "node:fs";

const src = fs.readFileSync("lib/products.ts", "utf8");
const M = "https://store.mcci.com/products/";
const urls = [...src.matchAll(/M \+ "([^"]+)"/g)].map((m) => M + m[1]);

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

async function get(u) {
  try {
    const r = await fetch(u, { headers: { "User-Agent": UA, Accept: "application/json" } });
    if (!r.ok) return { _error: "HTTP " + r.status };
    return await r.json();
  } catch (e) {
    return { _error: String(e) };
  }
}

const out = {};
for (const url of urls) {
  out[url] = {
    js: await get(url + ".js"),
    json: await get(url + ".json"),
  };
  const ok = !out[url].js._error || !out[url].json._error;
  console.log(ok ? "OK  " : "FAIL", url);
  await new Promise((r) => setTimeout(r, 250));
}

fs.mkdirSync("data", { recursive: true });
fs.writeFileSync("data/mcci-raw.json", JSON.stringify(out, null, 2));
console.log(`\nSaved ${Object.keys(out).length} products to data/mcci-raw.json`);