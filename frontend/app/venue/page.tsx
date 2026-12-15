"use client";

import Sidebar from "@/components/Sidebar";
import VenueSeatMap from "@/components/venue/VenueSeatMap";
import { useState } from "react";

const halls = {
  hall1: {
    name: "1관",
    location: "2F · 3F",
    seats: "254",
  },
  hall2: {
    name: "2관",
    location: "지하 1F",
    seats: "104",
  },
} as const;

type HallKey = keyof typeof halls;

export default function VenuePage() {
  const [hall, setHall] = useState<HallKey>("hall1");
  const current = halls[hall];

  
  return (
    <main className="flex w-full gap-12 px-32 py-10">
      <Sidebar />
      <div className="flex-1">   
      <h2 className="mb-4 text-center text-2xl font-bold">좌석배치도</h2>

      <section className="mt-10">
        <div className="flex justify-center gap-2">
          <button onClick={() => setHall("hall1")} className={`rounded px-4 py-2 text-sm font-bold ${hall === "hall1" ? "rounded-full bg-[#FF6B00] text-white" : "rounded-full bg-slate-100"}`}>1관</button>
          <button onClick={() => setHall("hall2")} className={`rounded px-4 py-2 text-sm font-bold ${hall === "hall2" ? "rounded-full bg-[#FF6B00] text-white" : "rounded-full bg-slate-100"}`}>2관</button>
        </div>

        <div className="mt-6">
          <div className="flex flex-col items-center justify-center gap-4">
            <p className="mt-2 font-bold">{current.location}</p>
            <p className="mt-2 font-bold">총 좌석수 {current.seats}석</p>
          </div>
          <div className="mt-6">
            <VenueSeatMap hall={hall} />
          </div>
        </div>
      </section>
      </div>
    </main>
  );
}