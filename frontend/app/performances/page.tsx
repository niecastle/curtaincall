"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { performances as staticPerformances } from "@/lib/performances";
import { request } from "@/lib/request";
import Sidebar from "@/components/Sidebar";

type DbPerformance = {
  slug: string;
  title: string;
  kind: string;
  startDate: string;
  endDate: string;
  hall: string;
  status: string;
  posterUrl?: string;
};

type Work = {
  slug: string;
  title: string;
  kind: string;
  period: string;
  venue: string;
  poster?: string;
  endDate: string;
};

type Tab = "now" | "all";

function posterSrc(url?: string) {
  if (!url) return undefined;
  return url.startsWith("/api/files/") ? `http://127.0.0.1:8080${url}` : url;
}

export default function PerformancesPage() {
  const [tab, setTab] = useState<Tab>("now");
  const [works, setWorks] = useState<Work[]>([]);

  useEffect(() => {
    request<DbPerformance[]>("/api/performances", "GET")
      .then((data) => {
        const merged = data.map((p) => {
          const fallback = staticPerformances.find((x) => x.slug === p.slug);
          return {
            slug: p.slug,
            title: p.title,
            kind: p.kind,
            period: `${p.startDate.replaceAll("-", ".")} - ${p.endDate.replaceAll("-", ".")}`,
            venue: `커튼콜 아트홀 ${p.hall}`,
            poster: posterSrc(p.posterUrl) ?? fallback?.poster,
            endDate: p.endDate,
          };
        });
        setWorks(merged);
      })
      .catch(() => {
        setWorks(staticPerformances.map((p) => ({
          slug: p.slug,
          title: p.title,
          kind: p.kind,
          period: p.period,
          venue: p.venue,
          poster: p.poster,
          endDate: p.period.split(" - ")[1]?.replaceAll(".", "-") ?? "",
        })));
      });
  }, []);

  const today = new Date().toLocaleDateString("en-CA");
  const nowWorks = works.filter((p) => p.endDate >= today);
  const visibleWorks = tab === "now" ? nowWorks : works;

  return (
    <main className="flex w-full gap-12 px-32 py-10">
      <Sidebar />
      <div className="flex-1">
        <h1 className="mb-6 text-center text-3xl font-bold text-slate-800">PRODUCTION</h1>
        <div className="mb-8 flex justify-center gap-4">
          <button
            onClick={() => setTab("now")}
            className={`rounded px-4 py-2 text-sm font-bold ${tab === "now" ? "bg-[#FF6B00] text-white" : "bg-slate-200 text-slate-500"}`}
          >
            현재 상영 중인 작품
          </button>
          <button
            onClick={() => setTab("all")}
            className={`rounded px-4 py-2 text-sm font-bold ${tab === "all" ? "bg-[#FF6B00] text-white" : "bg-slate-200 text-slate-500"}`}
          >
            전체 작품
          </button>
        </div>

        <div className="mt-10 grid grid-cols-3 gap-8">
          {visibleWorks.map((p) => (
            <Link key={p.slug} href={`/performances/${p.slug}`} className="text-center">
              {p.poster && (
                <img
                  src={p.poster}
                  alt={p.title}
                  className="mx-auto aspect-[3/4] w-64 rounded-2xl object-cover"
                />
              )}
              <p className="mt-4 text-sm">{p.kind}</p>
              <p className="text-sm">ㅡ</p>
              <p className="mt-1 text-lg font-bold">{p.title}</p>
              <p className="mt-1 text-sm text-slate-500">{p.period}</p>
              <p className="text-sm text-slate-500">{p.venue}</p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}