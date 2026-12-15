"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { performances } from "@/lib/performances";

export default function HomePage() {
  const now = performances.filter((p) => p.status === "now");
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % now.length), 5000);
    return () => clearInterval(timer);
  }, [paused, now.length]);

  const p = now[index];
  if (!p) return null;


  return (
    <main className="relative h-screen w-full overflow-hidden bg-black text-white">
      <div
        className="flex h-full transition-transform duration-700 ease-in-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {now.map((item) => (
          <Link key={item.slug} href={`/performances/${item.slug}`} className="relative block h-full w-full shrink-0">
            {item.hero && (
              <img src={item.hero} alt={item.title} className="absolute inset-0 h-full w-full object-cover object-right" />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
            <div className="absolute left-8 top-1/2 max-w-xl -translate-y-1/2 md:left-24">
              <p className="text-sm">{p.period}</p>
              <h1 className="mt-4 text-4xl font-bold leading-tight md:text-5xl">
                {p.kind} &lt;{p.title}&gt;
              </h1>
              <p className="mt-2 text-sm">{p.venue}</p>
            </div>
          </Link>
        ))}
      </div>

      <button
        onClick={() => setIndex((index - 1 + now.length) % now.length)}
        className="absolute left-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white"
      >
        &lt;
      </button>
      <button
        onClick={() => setIndex((index + 1) % now.length)}
        className="absolute right-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white"
      >
        &gt;
      </button>

      <button
        onClick={() => setPaused(!paused)}
        className="absolute bottom-8 left-8 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white text-white md:left-24"
      >
        {paused ? "▶" : "❚❚"}
      </button>
    </main>
  );
}