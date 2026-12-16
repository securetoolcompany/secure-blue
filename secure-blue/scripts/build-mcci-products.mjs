import fs from "node:fs";

const raw = JSON.parse(fs.readFileSync("data/mcci-raw.json", "utf8"));
const src = fs.readFileSync("lib/products.ts", "utf8");

const sheet = {};
for (const m of src.matchAll(/,\s*([\d.]+),\s*M \+ "([^"]+)"/g))
  sheet["https://store.mcci.com/products/" + m[2]] = Number(m[1]);

const MARKUP = 1.75;
const https = (u) =>
  u ? new URL(u, "https://store.mcci.com").toString().replace(/^http:\/\//, "https://") : null;
const dollars = (p) =>
  typeof p === "number" ? p / 100 : String(p).includes(".") ? parseFloat(p) : Number(p) / 100;
const txt = (s) =>
  s
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

const DOC_RE = /data\s*sheet|user\s*guide|user\s*manual|startup\s*manual|quick\s*start|communication\s*protocol/i;

function docs(html) {
  const out = [];
  const seen = new Set();
  const re = /<a\s[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html || ""))) {
    const href = m[1].replace(/&amp;/g, "&").trim();
    if (!/^https?:\/\//i.test(href)) continue;
    if (/store\.mcci\.com|mcci\.com/i.test(href)) continue;
    const label = txt(m[2])
      .replace(/data\s*sheet/i, "Datasheet")
      .replace(/user\s*guide/i, "User Guide")
      .replace(/user\s*manual/i, "User Manual");
    if (!label || !DOC_RE.test(label)) continue;
    const url = href.replace(/^http:\/\//i, "https://");
    if (seen.has(url)) continue;
    seen.add(url);
    out.push({ label, url });
  }
  return out;
}

function blocks(html) {
  const out = [];
  const re = /<(h[1-6]|p|ul|ol|table)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let m;
  while ((m = re.exec(html || ""))) {
    const tag = m[1].toLowerCase();
    const body = m[2];
    if (tag[0] === "h") {
      const t = txt(body);
      if (t) out.push({ t: "h", text: t });
    } else if (tag === "p") {
      const t = txt(body);
      if (t.length > 1) out.push({ t: "p", text: t });
    } else if (tag === "ul" || tag === "ol") {
      const items = [...body.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
        .map((x) => txt(x[1]))
        .filter(Boolean);
      if (items.length) out.push({ t: "ul", items });
    } else if (tag === "table") {
      const rows = [...body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)]
        .map((r) => [...r[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => txt(c[1])))
        .filter((r) => r.some(Boolean));
      if (rows.length) out.push({ t: "table", rows });
    }
  }
  return out;
}

const out = {};
for (const [url, { js, json }] of Object.entries(raw)) {
  const j = js && !js._error ? js : null;
  const p = json && !json._error ? json.product || json : null;
  if (!j && !p) {
    console.log("SKIP", url);
    continue;
  }

  const rawVariants = j?.variants || p?.variants || [];
  const optNames = (j?.options || p?.options || []).map((o) => (typeof o === "string" ? o : o.name));

  const imgById = {};
  for (const im of p?.images || []) imgById[im.id] = https(im.src);
  const jsonVariants = {};
  for (const v of p?.variants || []) jsonVariants[v.id] = v;

  const variants = rawVariants.map((v) => {
    const jv = jsonVariants[v.id];
    const vals = v.options?.length ? v.options : [v.option1, v.option2, v.option3].filter(Boolean);
    const mcciPrice = dollars(v.price);
    return {
      id: v.id,
      title: v.title,
      options: vals,
      sku: v.sku || "",
      mcciPrice,
      price: Math.round(mcciPrice * MARKUP * 100) / 100,
      available: v.available ?? true,
      inventory: Number(v.inventory_quantity ?? jv?.inventory_quantity ?? 0),
      image: https(v.featured_image?.src) || (jv?.image_id ? imgById[jv.image_id] : null) || null,
    };
  });

  const defaultOnly = variants.length <= 1 && (optNames[0] === "Title" || !optNames.length);
  const options = defaultOnly
    ? []
    : optNames.map((name, i) => ({
        name,
        values: [...new Set(variants.map((v) => v.options[i]).filter(Boolean))],
      }));

  const gallery = [
    ...new Set(
      [j?.featured_image, ...(j?.images || []), ...(p?.images || []).map((i) => i.src)]
        .filter(Boolean)
        .map(https)
    ),
  ];

  const html = j?.description || p?.body_html || "";

  out[url] = {
    vendor: j?.vendor || p?.vendor || "",
    productType: j?.type || p?.product_type || "",
    tags: j?.tags || (p?.tags ? String(p.tags).split(",").map((s) => s.trim()) : []),
    options,
    variants,
    gallery,
    content: blocks(html),
    docs: docs(html),
  };

  const min = Math.min(...variants.map((v) => v.price));
  if (sheet[url] != null && Math.abs(min - sheet[url]) > 0.01)
    console.log(`PRICE DIFF  sheet $${sheet[url]}  ->  new from $${min}  ${url}`);
  if (variants.length > 1) console.log(`VARIANTS ${variants.length}  ${url}`);
  console.log(`DOCS ${out[url].docs.length}  ${url}`);
}

fs.writeFileSync("lib/mcci-products.json", JSON.stringify(out, null, 2));
console.log(`\nWrote lib/mcci-products.json (${Object.keys(out).length} products)`);