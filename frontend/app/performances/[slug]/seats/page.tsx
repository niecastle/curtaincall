"use client";

import { use, useEffect, useState } from "react";
import { getPerformance } from "@/lib/performances";
import { request } from "@/lib/request";
import SeatSelector from "@/components/SeatSelector";

type DbPerformance = { slug: string; title: string; hall: string };

export default function SeatsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ date?: string; time?: string }>;
}) {
  const { slug } = use(params);
  const { date, time } = use(searchParams);
  const fallback = getPerformance(slug);
  const [hall, setHall] = useState<"1관" | "2관">(
    fallback?.venue.includes("1관") ? "1관" : "2관"
  );
  const [venue, setVenue] = useState(fallback?.venue ?? "");

  useEffect(() => {
    request<DbPerformance>(`/api/performances/${slug}`, "GET")
      .then((p) => {
        setHall(p.hall === "1관" ? "1관" : "2관");
        setVenue(`커튼콜 아트홀 ${p.hall}`);
      })
      .catch(() => {});
  }, [slug]);

  if (!date || !time) {
    return <main className="p-10 text-center">날짜와 회차를 먼저 선택해주세요.</main>;
  }

  return (
    <main className="w-full px-8 py-10">
      <h1 className="mb-2 text-center text-2xl font-bold text-slate-800">좌석 선택</h1>
      <div className="mt-8 flex justify-center">
        <span>
          <span className="mr-4">일시</span>
          <span className="mr-8 rounded-2xl bg-orange-200 px-3 py-1">{date}</span>
        </span>
        <span>
          <span className="mr-4">시간</span>
          <span className="mr-8 rounded-2xl bg-orange-200 px-3 py-1">{time}</span>
        </span>
        <span>
          <span className="mr-4">장소</span>
          <span className="mr-8 rounded-2xl bg-orange-200 px-3 py-1">{venue}</span>
        </span>
      </div>

      <SeatSelector hall={hall} slug={slug} date={date} time={time} />
    </main>
  );
}