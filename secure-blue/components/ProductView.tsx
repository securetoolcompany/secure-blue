"use client";

import { useState } from "react";
import { CheckCircle2, Zap } from "lucide-react";
import type { Product } from "@/lib/products";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function ProductView({ p }: { p: Product }) {
  const firstAvail = p.variants.find((v) => v.available) ?? p.variants[0];
  const [sel, setSel] = useState<string[]>(firstAvail?.options ?? []);
  const [active, setActive] = useState(0);

  const variant = p.variants.find((v) => v.options.every((o, i) => o === sel[i]));
  const images = p.gallery.length ? p.gallery : p.image ? [p.image] : [];

  const pick = (i: number, val: string) => {
    const next = [...sel];
    next[i] = val;
    setSel(next);
    const v = p.variants.find((x) => x.options.every((o, k) => o === next[k]));
    const idx = v?.image ? images.indexOf(v.image) : -1;
    if (idx >= 0) setActive(idx);
  };

  const price = variant?.price ?? p.price;
  const status = !variant
    ? p.soldOut
      ? "soldout"
      : "instock"
    : !variant.available
      ? "soldout"
      : variant.inventory > 0
        ? "instock"
        : "backorder";
  const specs = p.specs.length ? p.specs : [p.description];

  return (
    <div className="grid lg:grid-cols-2 gap-12 items-start">
      <div>
        <div className="relative aspect-square bg-zinc-900 border border-zinc-800 overflow-hidden">
          {images.length ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={images[active]} alt={p.displayName} className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center font-mono text-xs text-zinc-600 uppercase tracking-widest">
              No image
            </div>
          )}
        </div>
        {images.length > 1 && (
          <div className="grid grid-cols-5 gap-2 mt-2">
            {images.map((src, i) => (
              <button
                key={src}
                onClick={() => setActive(i)}
                className={`relative aspect-square overflow-hidden border transition-colors ${
                  i === active ? "border-blue-500" : "border-zinc-800 hover:border-zinc-600"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col">
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="inline-flex items-center border border-zinc-800 bg-zinc-900/80 px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-blue-400">
            {p.type}
          </span>
          <span className="inline-flex items-center border border-zinc-800 bg-zinc-900/80 px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-zinc-400">
            {p.line}
          </span>
        </div>

        <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-white mb-4">{p.displayName}</h1>
        <div className="flex items-center gap-4 mb-6">
          <p className="font-mono text-3xl text-white">{usd.format(price)}</p>
          <span
            className={`text-[10px] font-mono px-2 py-1 uppercase tracking-widest ${
              status === "instock"
                ? "bg-emerald-500/20 text-emerald-400"
                : status === "backorder"
                  ? "bg-amber-500/20 text-amber-400"
                  : "bg-red-500/20 text-red-400"
            }`}
          >
            {status === "instock" ? "In stock" : status === "backorder" ? "Backorder" : "Sold out"}
          </span>
        </div>
        <p className="text-lg text-zinc-400 font-light leading-relaxed mb-8">{p.description}</p>

        {p.options.map((opt, i) => (
          <div key={opt.name} className="mb-6">
            <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest">{opt.name}</span>
            <div className="flex flex-wrap gap-2 mt-2">
              {opt.values.map((val) => {
                const probe = [...sel];
                probe[i] = val;
                const exists = p.variants.find((x) => x.options.every((o, k) => o === probe[k]));
                const selected = sel[i] === val;
                return (
                  <button
                    key={val}
                    onClick={() => pick(i, val)}
                    className={`px-3 py-1.5 font-mono text-xs border transition-colors ${
                      selected
                        ? "bg-blue-600/10 border-blue-500 text-blue-400"
                        : "bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300"
                    } ${exists && !exists.available ? "line-through opacity-60" : ""}`}
                  >
                    {val}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {variant?.sku && (
          <p className="font-mono text-[11px] text-zinc-600 uppercase tracking-widest mb-8">SKU {variant.sku}</p>
        )}

        <div className="flex items-center gap-2 mb-4 border-b border-zinc-900 pb-2">
          <Zap className="h-4 w-4 text-zinc-600" />
          <span className="font-mono text-xs text-zinc-300 tracking-widest uppercase">Core Specifications</span>
        </div>
        <ul className="space-y-3">
          {specs.map((s, i) => (
            <li key={i} className="flex items-start gap-3">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-blue-400 opacity-70" />
              <span className="text-zinc-400 text-sm leading-snug">{s}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}