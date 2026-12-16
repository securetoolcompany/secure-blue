import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { products, getProduct, noBrand } from "@/lib/products";
import ProductView from "@/components/ProductView";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  return { title: p ? `${p.displayName} | SECURE Blue` : "Product | SECURE Blue" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();

  const related = products.filter((r) => r.line === p.line && r.slug !== p.slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans selection:bg-zinc-800">
      <section className="pt-32 pb-16 px-8 max-w-7xl mx-auto">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-zinc-500 hover:text-white transition-colors mb-10"
        >
          <ArrowLeft className="h-4 w-4" /> All Products
        </Link>

        <ProductView p={p} />

        {p.content.length > 0 && (
          <div className="mt-20 border-t border-zinc-900 pt-10 max-w-4xl">
            <span className="font-mono text-xs tracking-widest text-zinc-500 uppercase">Product Details</span>
            <div className="mt-6 space-y-5">
              {p.content.map((b, i) => {
                if (b.t === "h")
                  return (
                    <h2 key={i} className="text-2xl font-black tracking-tight text-white pt-4">
                      {noBrand(b.text)}
                    </h2>
                  );
                if (b.t === "p")
                  return (
                    <p key={i} className="text-zinc-400 leading-relaxed">
                      {noBrand(b.text)}
                    </p>
                  );
                if (b.t === "ul")
                  return (
                    <ul key={i} className="space-y-2">
                      {b.items.map((it, k) => (
                        <li key={k} className="flex items-start gap-3 text-zinc-400 text-sm leading-snug">
                          <span className="mt-2 h-1 w-1 shrink-0 bg-blue-400" />
                          {noBrand(it)}
                        </li>
                      ))}
                    </ul>
                  );
                return (
                  <div key={i} className="overflow-x-auto border border-zinc-800">
                    <table className="w-full text-sm">
                      <tbody>
                        {b.rows.map((r, ri) => (
                          <tr key={ri} className="border-b border-zinc-900 last:border-0">
                            {r.map((c, ci) => (
                              <td
                                key={ci}
                                className={`px-4 py-2 align-top ${
                                  ci === 0 ? "font-mono text-xs text-zinc-300 whitespace-nowrap" : "text-zinc-400"
                                }`}
                              >
                                {noBrand(c)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {related.length > 0 && (
        <section className="px-8 pb-24 max-w-7xl mx-auto">
          <div className="border-t border-zinc-900 pt-10">
            <span className="font-mono text-xs tracking-widest text-zinc-500 uppercase">More in {p.line}</span>
            <div className="grid sm:grid-cols-3 gap-6 mt-6">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/products/${r.slug}`}
                  className="group bg-black border border-zinc-800 p-5 hover:border-blue-500/50 transition-colors"
                >
                  <span className="font-mono text-[10px] uppercase tracking-widest text-blue-400">{r.type}</span>
                  <h3 className="text-white font-bold mt-2 mb-3 leading-snug">{r.displayName}</h3>
                  <span className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-zinc-500 group-hover:text-blue-400 transition-colors">
                    View <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}