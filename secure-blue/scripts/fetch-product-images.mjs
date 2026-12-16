import fs from "node:fs";

const src = fs.readFileSync("lib/products.ts", "utf8");
const M = "https://store.mcci.com/products/";
const urls = [...src.matchAll(/M \+ "([^"]+)"/g)].map((m) => M + m[1]);

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const abs = (u, base) => new URL(u.replace(/&amp;/g, "&"), base).toString().replace(/^http:\/\//, "https://");
const clean = (s) =>
  s.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();

async function find(url) {
  let gallery = [];
  let specs = [];
  try {
    const r = await fetch(url + ".js", { headers: { "User-Agent": UA } });
    if (r.ok) {
      const j = await r.json();
      const imgs = [j.featured_image, ...(j.images || [])].filter(Boolean);
      gallery = [...new Set(imgs.map((i) => abs(i, url)))];
      specs = [...(j.description || "").matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
        .map((m) => clean(m[1]))
        .filter((t) => t.length > 8 && t.length < 140)
        .slice(0, 4);
    }
  } catch {}
  if (!gallery.length) {
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    const html = await r.text();
    const m =
      html.match(/<meta[^>]+(?:property|name)=["']og:image(?::secure_url)?["'][^>]*content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']og:image["']/i);
    if (m) gallery = [abs(m[1], url)];
  }
  if (!gallery.length) throw new Error("no image");
  return { gallery, specs };
}

const images = {};
const galleries = {};
const specs = {};
for (const url of urls) {
  try {
    const r = await find(url);
    images[url] = r.gallery[0];
    galleries[url] = r.gallery;
    specs[url] = r.specs;
    console.log("OK  ", r.gallery.length, "imgs", r.specs.length, "specs", url);
  } catch (e) {
    console.log("FAIL", url, e.message);
  }
  await new Promise((r) => setTimeout(r, 250));
}
fs.writeFileSync("lib/product-images.json", JSON.stringify(images, null, 2));
fs.writeFileSync("lib/product-gallery.json", JSON.stringify(galleries, null, 2));
fs.writeFileSync("lib/product-specs.json", JSON.stringify(specs, null, 2));
console.log(`\n${Object.keys(images).length}/${urls.length} saved`);