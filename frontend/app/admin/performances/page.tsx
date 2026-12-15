"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { request } from "@/lib/request";

type Performance = {
  id: number;
  slug: string;
  title: string;
  kind: string;
  startDate: string;
  endDate: string;
  status: string;
};

function statusLabel(p: Performance) {
  const today = new Date().toLocaleDateString("en-CA");
  if (p.endDate < today) return "판매 완료";
  if (p.status === "ON_SALE") return "판매 중";
  return "판매 예정";
}

export default function AdminPerformancesPage() {
  const [list, setList] = useState<Performance[]>([]);
  const [counts, setCounts] = useState<Record<string, { done: number; total: number }>>({});

  const me = JSON.parse(localStorage.getItem("user") ?? "null");
  const isAdmin = me?.role === "ADMIN";

  useEffect(() => {
    request<Performance[]>("/api/performances", "GET").then(async (data) => {
      setList(data);
      const map: Record<string, { done: number; total: number }> = {};
      const today = new Date().toLocaleDateString("en-CA");
      for (const p of data) {
        const shows = await request<{ showDate: string }[]>(`/api/performances/${p.slug}/showtimes`, "GET").catch(() => []);
        map[p.slug] = { done: shows.filter((s) => s.showDate < today).length, total: shows.length };
      }
      setCounts(map);
    }).catch(() => {});
  }, []);

  const today = new Date().toLocaleDateString("en-CA");
  const active = list.filter((p) => p.endDate >= today);
  const done = list.filter((p) => p.endDate < today).sort((a, b) => b.endDate.localeCompare(a.endDate));

  const renderTable = (items: Performance[], grey: boolean) => (
    <div className="mt-3 overflow-x-auto text-xs">
      <div className="grid min-w-[900px] grid-cols-[1fr_100px_220px_100px_80px_80px] gap-3 border-b-2 border-black px-2 pb-2 font-bold whitespace-nowrap">
        <span>상품명</span><span>종류</span><span>기간</span><span>상태</span><span>회차</span><span>D-day</span>
      </div>
      {items.map((p) => {
        const daysUntil = Math.ceil((new Date(p.startDate).getTime() - new Date(today).getTime()) / 86400000);
        const dday = daysUntil > 0 ? `D-${daysUntil}` : `D+${1 - daysUntil}`;
        return (
          <Link key={p.id} href={`/admin/performances/${p.slug}`} className={`grid min-w-[900px] grid-cols-[1fr_100px_220px_100px_80px_80px] gap-3 border-b border-slate-200 px-2 py-3 whitespace-nowrap transition hover:bg-orange-50 ${grey ? "bg-slate-50 text-slate-400" : ""}`}>
            <span className="font-bold">{p.title}</span>
            <span>{p.kind}</span>
            <span>{p.startDate} ~ {p.endDate}</span>
            <span className="font-bold">{statusLabel(p)}</span>
            <span>{counts[p.slug] ? `${counts[p.slug].done}/${counts[p.slug].total}회` : ""}</span>
            {grey ? <span></span> : <span className={`w-fit rounded-full px-2 py-0.5 font-bold text-white ${daysUntil > 0 ? "bg-red-500" : "bg-green-500"}`}>{dday}</span>}
          </Link>
        );
      })}
    </div>
  );

  return (
    <div>
      {isAdmin && (
        <div className="flex items-center justify-end">
          <Link href="/admin/performances/new" className="rounded-full bg-[#FF6B00] px-4 py-2 text-xs font-bold text-white">+ 공연 등록</Link>
        </div>
      )}

      <h2 className="mt-8 text-lg font-bold">판매 중 · 판매 예정</h2>
      {active.length === 0 ? <p className="mt-3 text-sm text-slate-500">판매 중인 공연이 없습니다.</p> : renderTable(active, false)}

      <h2 className="mt-10 text-lg font-bold">판매 완료</h2>
      {done.length === 0 ? <p className="mt-3 text-sm text-slate-500">판매 완료된 공연이 없습니다.</p> : renderTable(done, true)}
    </div>
  );
}