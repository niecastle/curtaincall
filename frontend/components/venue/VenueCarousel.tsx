"use client";

import { useState } from "react";

export default function VenueCarousel({ items }: { items: readonly string[] }) {
  const [index, setIndex] = useState(0);

  function prev() {
    setIndex((i) => (i - 1 + items.length) % items.length);
  }

  function next() {
    setIndex((i) => (i + 1) % items.length);
  }

  return (
    <div className="relative overflow-hidden rounded">
      <div
        className="flex transition-transform duration-500"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {items.map((item) => (
          <div key={item} className="aspect-[16/9] w-full shrink-0 overflow-hidden">
            <img
              src={item}
              alt="커튼콜 아트홀 사진"
              className="h-full w-full object-cover"
            />
          </div>
        ))}
      </div>
      <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white px-3 py-2 text-sm font-bold shadow">‹</button>
      <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white px-3 py-2 text-sm font-bold shadow">›</button>
      <p className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded bg-black/50 px-2 py-1 text-xs text-white">
        {index + 1} / {items.length}
      </p>
    </div>
  );
}