"use client";

import { use, useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import BookingSection from "@/components/BookingSection";
import { getPerformance, type Performance } from "@/lib/performances";
import { request } from "@/lib/request";

type Discount = { name: string; rate: number; startDate: string; endDate: string };
type DbPerformance = {
  slug: string;
  title: string;
  kind: string;
  startDate: string;
  endDate: string;
  runtimeMinutes: number;
  intermissionMinutes: number;
  hall: string;
  status: string;
  posterUrl?: string;
  detailImageUrl?: string;
  discounts: Discount[];
};
type SeatGrade = { seatId: string; gradeName: string; price: number };

function imageSrc(url?: string) {
  if (!url) return undefined;
  return url.startsWith("/api/files/") ? `http://127.0.0.1:8080${url}` : url;
}

export default function PerformanceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const fallback = getPerformance(slug);
  const [p, setP] = useState<Performance | null>(null);
  const [detailImage, setDetailImage] = useState("");
  const [priceText, setPriceText] = useState("");
  const [discountText, setDiscountText] = useState("");
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    Promise.all([
      request<DbPerformance>(`/api/performances/${slug}`, "GET"),
      request<SeatGrade[]>(`/api/performances/${slug}/seats`, "GET").catch(() => []),
    ])
      .then(([db, seats]) => {
        const gradePrices = new Map<string, number>();
        seats.forEach((s) => {
          if (s.gradeName !== "미판매석" && !gradePrices.has(s.gradeName)) {
            gradePrices.set(s.gradeName, s.price);
          }
        });
        const prices = [...gradePrices.entries()].sort((a, b) => b[1] - a[1]);
        setPriceText(
          prices.length === 1
            ? `전석 ${prices[0][1].toLocaleString()}원`
            : prices.map(([name, price]) => `${name}석 ${price.toLocaleString()}원`).join("\n")
        );

        const today = new Date().toLocaleDateString("en-CA");
        const discounts = db.discounts ?? [];
        setDiscountText(discounts.map((d) => d.name).join("\n"));
        setDetailImage(imageSrc(db.detailImageUrl) ?? "");

        setP({
          slug: db.slug,
          title: db.title,
          kind: db.kind,
          period: `${db.startDate.replaceAll("-", ".")} - ${db.endDate.replaceAll("-", ".")}`,
          time: fallback?.time ?? "공연시간은 예매 화면에서 확인해주세요.",
          venue: `커튼콜 아트홀 ${db.hall}`,
          runtime: `${db.runtimeMinutes}분`,
          intermission: db.intermissionMinutes > 0 ? `${db.intermissionMinutes}분 포함` : "없음",
          prices: {
            r: gradePrices.get("R") ?? fallback?.prices?.r ?? 0,
            s: gradePrices.get("S") ?? fallback?.prices?.s ?? 0,
            a: gradePrices.get("A") ?? fallback?.prices?.a ?? 0,
          },
          discount: discounts.map((d) => d.name).join(", "),
          age: fallback?.age ?? "-",
          description: fallback?.description ?? "",
          status: db.endDate >= today ? "now" : "past",
          poster: imageSrc(db.posterUrl) ?? fallback?.poster,
          hero: fallback?.hero,
        });
      })
      .catch(() => {
        if (fallback) {
          setP(fallback);
          setPriceText(
            fallback.prices && fallback.prices.r === fallback.prices.s && fallback.prices.s === fallback.prices.a
              ? `전석 ${fallback.prices.r.toLocaleString()}원`
              : `R석 ${fallback.prices?.r?.toLocaleString()}원\nS석 ${fallback.prices?.s?.toLocaleString()}원\nA석 ${fallback.prices?.a?.toLocaleString()}원`
          );
          setDiscountText(fallback.discount.split(",").join("\n"));
        } else {
          setNotFound(true);
        }
      });
  }, [slug]);

  if (notFound) return <main className="p-10 text-center">공연을 찾을 수 없습니다.</main>;
  if (!p) return <main className="p-10 text-center">불러오는 중...</main>;

  return (
    <main className="flex w-full gap-16 px-24 py-10">
      <Sidebar />

      <div className="flex flex-1 flex-col gap-12">
        <div className="flex gap-12">
          {p.poster && (
            <img
              src={p.poster}
              alt={p.title}
              className="w-104 shrink-0 self-start rounded-2xl object-cover"
            />
          )}

          <div className="flex-1 rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{p.kind} &lt;{p.title}&gt;</h1>
            </div>

            <div className="mt-6 flex gap-2">
              <span className="bg-slate-100 px-2 py-1 text-xs font-bold">{p.venue}</span>
            </div>

            <dl className="mt-10 space-y-6 text-sm">
              <div className="flex gap-8">
                <dt className="w-20 shrink-0 font-bold">일자</dt>
                <dd>{p.period}</dd>
              </div>
              <div className="flex gap-8">
                <dt className="w-20 shrink-0 font-bold">공연시간</dt>
                <dd className="whitespace-pre-line">{p.time}</dd>
              </div>
              <div className="flex gap-8">
                <dt className="w-20 shrink-0 font-bold">티켓가격</dt>
                <dd className="whitespace-pre-line">{priceText}</dd>
              </div>
              <div className="flex gap-8">
                <dt className="w-20 shrink-0 font-bold">입장연령</dt>
                <dd>{p.age}</dd>
              </div>
              <div className="flex gap-8">
                <dt className="w-20 shrink-0 font-bold">소요시간</dt>
                <dd>{p.runtime} (인터미션 {p.intermission})</dd>
              </div>
              <div className="flex gap-8">
                <dt className="w-20 shrink-0 font-bold">할인</dt>
                <dd className="whitespace-pre-line">{discountText}</dd>
              </div>
            </dl>
          </div>
        </div>

        {detailImage && (
          <img
            src={detailImage}
            alt={`${p.title} 상세이미지`}
            className="w-full rounded-2xl object-cover"
          />
        )}

        <div className="fixed bottom-12 right-28 z-50">
          <BookingSection performance={p} />
        </div>
      </div>
    </main>
  );
}