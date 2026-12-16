import fs from "node:fs";
import path from "node:path";
import ExcelJS from "exceljs";
import AdmZip from "adm-zip";
import { products } from "../lib/products";
import mcci from "../lib/mcci-products.json";

const OUT = "amazon-export";
const IMG = path.join(OUT, "images");
const mcciData = mcci as unknown as Record<string, { tags?: string[] }>;

const brandOf = (name: string) =>
  name.match(/^(Milesight|Advantech|Nexelec|CamThink)\b/i)?.[1] ?? "Milesight";

const SKU_OVERRIDE: Record<string, string> = {
  "IoT Weather Station WTS Series": "SB-WTS",
  "4G Solar Security Camera Kit": "SB-4G-SOLAR-CAM",
  "S100 Expansion Module": "SB-S100-EXP",
  "Solar Panel CSOX for UC501": "SB-CSOX-UC501",
};

const used = new Set<string>();
function makeSku(display: string): string {
  const o = SKU_OVERRIDE[display];
  if (o) {
    used.add(o);
    return o;
  }
  const toks = display.split(/\s+/).filter((t) => /\d/.test(t));
  const core = (toks.length ? toks.join("-") : display.split(/\s+/).join("-"))
    .toUpperCase()
    .replace(/[^A-Z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 28)
    .replace(/-$/, "");
  let sku = `SB-${core}`;
  let n = 2;
  while (used.has(sku)) sku = `SB-${core}-${n++}`;
  used.add(sku);
  return sku;
}

const ext = (u: string) => path.extname(new URL(u).pathname).toLowerCase() || ".jpg";
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

async function download(url: string, file: string) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url);
      if (!r.ok) continue;
      fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
      return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

type Row = Record<string, string | number>;

async function main() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(IMG, { recursive: true });

  const rows: Row[] = [];
  const internal: Row[] = [];
  const failed: string[] = [];

  for (const p of products) {
    const brand = brandOf(p.name);
    const sku = makeSku(p.displayName);
    const folder = `${sku}_${p.slug}`;
    const gallery = p.gallery.length ? p.gallery : p.image ? [p.image] : [];

    const files: string[] = [];
    if (gallery.length) fs.mkdirSync(path.join(IMG, folder), { recursive: true });
    for (let i = 0; i < gallery.length; i++) {
      const fn = `${sku}_${String(i + 1).padStart(2, "0")}${ext(gallery[i])}`;
      const ok = await download(gallery[i], path.join(IMG, folder, fn));
      if (ok) files.push(fn);
      else {
        files.push("");
        failed.push(gallery[i]);
      }
      await new Promise((r) => setTimeout(r, 120));
    }
    const mainFile = files.find(Boolean) ?? "";

    const paras = p.content
      .filter((b) => b.t === "p" && !/trademark/i.test(b.text))
      .map((b) => (b as { text: string }).text);
    const description = clip([p.description, ...paras].join(" "), 1900);
    const bullets = (p.specs.length ? p.specs : [p.description]).slice(0, 5).map((s) => clip(s, 250));

    const tags = (p.imageSource && mcciData[p.imageSource]?.tags) || [];
    const search = clip(
      Array.from(new Set([...tags, p.type, p.line, "LoRaWAN", "IoT", brand].flatMap((t) => t.split(/\s+/))))
        .filter(Boolean)
        .join(" "),
      240
    );
    const model = p.displayName.split(/\s+/).filter((t) => /\d/.test(t)).join(" ");
    const baseTitle = `${brand} ${p.displayName}`;

    const common = {
      Brand: brand,
      Manufacturer: brand,
      "Model Number": model,
      "Our Product Line": p.line,
      "Product Type": p.type,
      Condition: "New",
      "Bullet 1": bullets[0] ?? "",
      "Bullet 2": bullets[1] ?? "",
      "Bullet 3": bullets[2] ?? "",
      "Bullet 4": bullets[3] ?? "",
      "Bullet 5": bullets[4] ?? "",
      Description: description,
      "Search Terms": search,
      "UPC / GTIN": "",
      "Quantity (fill in)": "",
      "Image Folder": gallery.length ? folder : "NO IMAGES - NEEDS PHOTOS",
    };

    const multi = p.variants.length > 1;

    if (multi) {
      rows.push({
        "Row Type": "Parent",
        SKU: sku,
        "Parent SKU": "",
        "Product Title": clip(baseTitle, 200),
        ...common,
        "Price (USD)": "",
        "Option 1 Name": p.options[0]?.name ?? "",
        "Option 2 Name": p.options[1]?.name ?? "",
        "Option 3 Name": p.options[2]?.name ?? "",
        "Option 1 Value": "",
        "Option 2 Value": "",
        "Option 3 Value": "",
        "Main Image File": mainFile,
        "Other Image Files": files.filter((f) => f && f !== mainFile).join("; "),
      });
      for (const v of p.variants) {
        const csku = `${sku}-${v.sku || v.id}`;
        const idx = v.image ? gallery.indexOf(v.image) : -1;
        const main = (idx >= 0 && files[idx]) || mainFile;
        rows.push({
          "Row Type": "Child",
          SKU: csku,
          "Parent SKU": sku,
          "Product Title": clip(`${baseTitle} - ${v.options.join(", ")}`, 200),
          ...common,
          "Price (USD)": v.price,
          "Option 1 Name": p.options[0]?.name ?? "",
          "Option 2 Name": p.options[1]?.name ?? "",
          "Option 3 Name": p.options[2]?.name ?? "",
          "Option 1 Value": v.options[0] ?? "",
          "Option 2 Value": v.options[1] ?? "",
          "Option 3 Value": v.options[2] ?? "",
          "Main Image File": main,
          "Other Image Files": files.filter((f) => f && f !== main).join("; "),
        });
        internal.push({
          SKU: csku,
          Product: `${p.displayName} - ${v.options.join(", ")}`,
          "MCCI Cost": v.mcciPrice,
          "Our Price": v.price,
          "Margin $": Math.round((v.price - v.mcciPrice) * 100) / 100,
          "MCCI Source Page": p.imageSource ?? "",
        });
      }
    } else {
      const v = p.variants[0];
      rows.push({
        "Row Type": "Standalone",
        SKU: sku,
        "Parent SKU": "",
        "Product Title": clip(baseTitle, 200),
        ...common,
        "Price (USD)": v?.price ?? p.price,
        "Option 1 Name": "",
        "Option 2 Name": "",
        "Option 3 Name": "",
        "Option 1 Value": "",
        "Option 2 Value": "",
        "Option 3 Value": "",
        "Main Image File": mainFile,
        "Other Image Files": files.filter((f) => f && f !== mainFile).join("; "),
      });
      internal.push({
        SKU: sku,
        Product: p.displayName,
        "MCCI Cost": v?.mcciPrice ?? "",
        "Our Price": v?.price ?? p.price,
        "Margin $": v ? Math.round((v.price - v.mcciPrice) * 100) / 100 : "",
        "MCCI Source Page": p.imageSource ?? "",
      });
    }
    console.log("done", sku, `${files.length} images`);
  }

  const wb = new ExcelJS.Workbook();
  const sheet = (name: string, data: Row[]) => {
    const ws = wb.addWorksheet(name, { views: [{ state: "frozen", ySplit: 1, xSplit: 2 }] });
    const keys = Object.keys(data[0]);
    ws.columns = keys.map((k) => ({
      header: k,
      key: k,
      width: /Description|Title|Bullet|Search|Source/.test(k) ? 50 : /Image/.test(k) ? 36 : 18,
    }));
    data.forEach((r) => ws.addRow(r));
    ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1D4ED8" } };
    ws.eachRow((row, n) => {
      row.alignment = { vertical: "top", wrapText: true };
      if (n > 1 && String(row.getCell(1).value) === "Parent")
        row.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE5E7EB" } };
    });
    return ws;
  };
  sheet("Products", rows);
  sheet("Internal", internal);

  const rm = wb.addWorksheet("Read Me");
  rm.getColumn(1).width = 120;
  [
    "SECURE Blue - Amazon master product sheet",
    "",
    "1. Open Seller Central > Catalog > Add Products via Upload and download the Inventory File (flat file) for each product category.",
    "2. Copy values from the Products tab into that category's template. Column names differ by category.",
    "3. Row Type: Parent rows have no price, quantity or product ID. Children carry price, quantity and the option values. Standalone rows are single listings.",
    "4. Option 1/2/3 Name and Value must be mapped to a Variation Theme from the template's Valid Values tab. Some products (e.g. UC511/UC512 with 3 options) may need to be split into separate families.",
    "5. Images: each product has its own folder in product-images.zip, named by SKU. Main Image File and Other Image Files give the filenames to upload.",
    "6. Main images must be a pure white background (RGB 255,255,255), product filling ~85% of frame, 1,000 px+ on the longest side, no text or watermarks. Source photos are from the MCCI store and may need retouching.",
    "7. Fill in Quantity and UPC/GTIN (or apply for a GTIN exemption). Brand approval or an authorization letter may be required for Milesight, Advantech, Nexelec and CamThink.",
    "8. The Internal tab holds MCCI cost and margin. Do not share outside the company.",
  ].forEach((t, i) => {
    const c = rm.getCell(i + 1, 1);
    c.value = t;
    c.alignment = { wrapText: true };
    if (i === 0) c.font = { bold: true, size: 14 };
  });

  await wb.xlsx.writeFile(path.join(OUT, "Amazon-Product-Sheet.xlsx"));

  const zip = new AdmZip();
  zip.addLocalFolder(IMG, "product-images");
  zip.writeZip(path.join(OUT, "product-images.zip"));

  console.log(`\nDone. ${rows.length} rows. Files in ${OUT}/`);
  if (failed.length) console.log("FAILED DOWNLOADS:\n" + failed.join("\n"));
}

main();