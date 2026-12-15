"use client";

import { useState } from "react";
import VenueCarousel from "@/components/venue/VenueCarousel";
import KakaoMap from "@/components/venue/KakaoMap";
import Sidebar from "@/components/Sidebar";

const tabs = {
  exterior: { name: "극장 외관", photos: ["/venue/art-hall-exterior.webp"] },
  lobby: { name: "로비", photos: ["/venue/lobby.webp"] },
  hall1: { name: "1관", photos: ["/venue/hall1-back.webp", "/venue/hall1-2f.webp"] },
  hall2: { name: "2관", photos: ["/venue/hall2-stage.webp"] },
  map: { name: "오시는 길", photos: [] },
} as const;

type TabKey = keyof typeof tabs;

export default function SpacePage() {
  const [tab, setTab] = useState<TabKey>("exterior");
  const current = tabs[tab];

  return (
    <main className="flex w-full gap-12 px-32 py-10">
      <Sidebar />
      <div className="flex-1">
        <h1 className="text-center text-2xl font-bold">공간안내</h1>

        <div className="mt-8 flex justify-center gap-2">
          {(Object.keys(tabs) as TabKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`rounded px-4 py-2 text-sm font-bold ${tab === key ? "rounded-full bg-[#FF6B00] text-white" : "rounded-full bg-slate-100"}`}
            >
              {tabs[key].name}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {tab === "map" ? (
            <div>
              <KakaoMap />
              <div className="mt-6 space-y-3 text-sm">
                <div className="flex gap-8">
                  <span className="w-20 shrink-0 font-bold">주소</span>
                  <span>서울특별시 종로구 대학로 123</span>
                </div>
                <div className="flex gap-8">
                  <span className="w-20 shrink-0 font-bold">지하철</span>
                  <span>4호선 혜화역</span>
                </div>
              </div>
            </div>
          ) : (
            <VenueCarousel items={[...current.photos]} />
          )}
        </div>
      </div>
    </main>
  );
}