"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Database, Filter, Search, X, ChevronDown, Terminal, ArrowRight } from "lucide-react";
import { products, productLines, productTypes } from "@/lib/products";

const ACCENTS: Record<string, string> = {
  "LeakStop": "text-blue-400",
  "Environ. Sensors": "text-purple-400",
  "Smart Irrigation": "text-emerald-400",
  "LoRaWAN network": "text-cyan-400",
  "Early Fire Detection": "text-orange-400",
  "Water monitoring": "text-blue-400",
  "Cooling tower / facility": "text-purple-400",
  "Off-grid power": "text-emerald-400",
  "HOA / hospitality": "text-cyan-400",
};

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function ProductsPage() {
  const [activeLine, setActiveLine] = useState("All");
  const [activeType, setActiveType] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const q = searchQuery.toLowerCase();
  const filtered = products.filter((p) => {
    const matchLine = activeLine === "All" || p.line === activeLine;
    const matchType = activeType === "All" || p.type === activeType;
    const matchSearch =
      q === "" ||
      p.displayName.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.type.toLowerCase().includes(q) ||
      p.line.toLowerCase().includes(q);
    return matchLine && matchType && matchSearch;
  });

  const activeFiltersCount = (activeLine !== "All" ? 1 : 0) + (activeType !== "All" ? 1 : 0);

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveLine("All");
    setActiveType("All");
    setSearchQuery("");
  };

  const chip = (active: boolean, color: string) =>
    `px-3 py-1.5 font-mono text-xs border transition-colors ${
      active
        ? color
        : "bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300"
    }`;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans selection:bg-zinc-800">
      <section className="pt-32 pb-12 px-8 max-w-7xl mx-auto border-b border-zinc-900">
        <div className="flex items-center gap-3 mb-6">
          <Database className="h-6 w-6 text-blue-500" />
          <span className="font-mono text-xs tracking-widest text-zinc-500 uppercase">
            Hardware_Store_Catalog
          </span>
        </div>
        <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white mb-6">Products.</h1>
        <p className="text-xl text-zinc-400 max-w-3xl font-light">
          Sensors, controllers, gateways and off-grid power for water and facility monitoring.
        </p>
      </section>

      <section className="sticky top-[53px] z-40 bg-zinc-950/90 backdrop-blur-xl border-b border-zinc-900 shadow-2xl">
        <div className="max-w-7xl mx-auto">
          <div
            className="px-8 py-4 flex flex-col sm:flex-row gap-4 sm:gap-0 items-start sm:items-center justify-between cursor-pointer group hover:bg-zinc-900/50 transition-colors"
            onClick={() => setIsFiltersOpen(!isFiltersOpen)}
          >
            <div className="flex items-center gap-3 text-zinc-300 group-hover:text-white transition-colors">
							<Filter className="h-4 w-4" />
							<span className="font-mono text-xs uppercase tracking-widest font-bold">Filter Products</span>
							{activeFiltersCount > 0 && (
									<span className="bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded font-mono text-[10px]">
									{activeFiltersCount} ACTIVE
									</span>
							)}
							<span className="flex items-center gap-1 border border-zinc-700 group-hover:border-blue-500 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-zinc-400 group-hover:text-blue-400 transition-colors">
									{isFiltersOpen ? "Hide" : "Show"}
							</span>
						</div>

            <div className="flex items-center gap-4 w-full sm:w-auto">
              <div
                className="flex items-center bg-zinc-900/80 border border-zinc-800 rounded px-3 py-1.5 focus-within:border-blue-500 transition-colors w-full sm:w-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <Search className="h-3.5 w-3.5 text-zinc-500 mr-2 shrink-0" />
                <input
                  type="text"
                  placeholder="Search catalog..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent text-[11px] font-mono text-white placeholder:text-zinc-600 focus:outline-none w-full sm:w-48"
                />
                {searchQuery && (
                  <X
                    className="h-3.5 w-3.5 text-zinc-500 hover:text-white cursor-pointer ml-2 shrink-0"
                    onClick={() => setSearchQuery("")}
                  />
                )}
              </div>

              {(activeFiltersCount > 0 || searchQuery !== "") && (
                <button
                  onClick={handleReset}
                  className="font-mono text-[10px] text-red-400 hover:text-red-300 hover:bg-red-400/10 px-2 py-1 rounded transition-colors uppercase tracking-widest hidden sm:block shrink-0"
                >
                  [ Clear All ]
                </button>
              )}
              <ChevronDown
                className={`h-4 w-4 text-zinc-500 transition-transform duration-300 hidden sm:block ${
                  isFiltersOpen ? "rotate-180" : ""
                }`}
              />
            </div>
          </div>

          <div
            className={`overflow-hidden transition-all duration-300 ease-in-out ${
              isFiltersOpen ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0"
            }`}
          >
            <div className="px-8 pb-8 pt-4 border-t border-zinc-900/50 flex flex-col lg:flex-row gap-8 items-start">
              <div className="flex flex-col gap-3 w-full lg:w-2/3">
                <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest">Product Line</span>
                <div className="flex flex-wrap gap-2">
                  {["All", ...productLines].map((l) => (
                    <button
                      key={l}
                      onClick={() => setActiveLine(l)}
                      className={chip(activeLine === l, "bg-blue-600/10 border-blue-500 text-blue-400")}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 w-full lg:w-1/3">
                <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest">Type</span>
                <div className="flex flex-wrap gap-2">
                  {["All", ...productTypes].map((t) => (
                    <button
                      key={t}
                      onClick={() => setActiveType(t)}
                      className={chip(activeType === t, "bg-purple-600/10 border-purple-500 text-purple-400")}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-8 py-16 max-w-7xl mx-auto min-h-[50vh]">
        {filtered.length === 0 && (
          <div className="w-full py-24 flex flex-col items-center justify-center border border-dashed border-zinc-800 rounded-xl bg-zinc-900/10">
            <Terminal className="h-8 w-8 text-zinc-600 mb-4" />
            <p className="text-zinc-400 font-mono text-center px-4">ERR: NO_PRODUCTS_MATCH_PARAMETERS</p>
            <button
              onClick={handleReset}
              className="mt-4 text-xs text-blue-400 hover:text-blue-300 font-mono uppercase tracking-widest underline"
            >
              Reset Search & Filters
            </button>
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p) => (
            <Link
              key={p.slug}
              href={`/products/${p.slug}`}
              className="group bg-black border border-zinc-800 flex flex-col overflow-hidden transition-all duration-300 hover:border-blue-500/50 hover:shadow-2xl"
            >
              <div className="relative aspect-[4/3] bg-zinc-900 overflow-hidden">
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.image}
                    alt={p.displayName}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center font-mono text-xs text-zinc-600 uppercase tracking-widest">
                    No image
                  </div>
                )}
                {p.soldOut && (
                  <span className="absolute top-3 right-3 text-[9px] font-mono bg-red-500/20 text-red-400 px-1.5 py-0.5 uppercase tracking-widest">
                    Sold out
                  </span>
                )}
              </div>

              <div className="p-6 flex flex-col flex-1">
                <span className={`font-mono text-[10px] uppercase tracking-widest mb-2 ${ACCENTS[p.line] ?? "text-blue-400"}`}>
                  {p.type}
                </span>
                <h2 className="text-xl font-black text-white tracking-tight leading-snug mb-3">{p.displayName}</h2>
                <p className="text-sm text-zinc-400 leading-relaxed mb-6 flex-1">{p.description}</p>
                <div className="flex items-center justify-between border-t border-zinc-900 pt-4">
                    <span className="font-mono text-lg text-white">
                    {p.hasRange && <span className="text-xs text-zinc-500 mr-1">FROM</span>}
                    {usd.format(p.price)}
                    </span>                  <span className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-zinc-500 group-hover:text-blue-400 transition-colors">
                    Details <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}