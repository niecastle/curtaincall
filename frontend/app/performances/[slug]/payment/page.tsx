"use client";

import { use, useEffect, useState } from "react";
import { getPerformance } from "@/lib/performances";
import { request } from "@/lib/request";
import PaymentForm from "@/components/PaymentForm";

type DbPerformance = { slug: string; title: string; hall: string };

export default function PaymentPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ date?: string; time?: string; seats?: string }>;
}) {
  const { slug } = use(params);
  const { date, time, seats } = use(searchParams);
  const fallback = getPerformance(slug);
  const [title, setTitle] = useState(fallback?.title ?? "");
  const [venue, setVenue] = useState(fallback?.venue ?? "");

  useEffect(() => {
    request<DbPerformance>(`/api/performances/${slug}`, "GET")
      .then((p) => {
        setTitle(p.title);
        setVenue(`커튼콜 아트홀 ${p.hall}`);
      })
      .catch(() => {});
  }, [slug]);

  if (!date || !time || !seats) {
    return <main className="p-10 text-center">예매 정보가 없습니다.</main>;
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="mb-2 text-center text-2xl font-bold text-slate-800">결제</h1>
      <div className="mt-8 mb-12 flex justify-center">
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

      <PaymentForm slug={slug} title={title} date={date} time={time} seats={seats} />
    </main>
  );
}