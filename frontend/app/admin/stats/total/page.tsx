"use client";

import { useEffect, useState } from "react";
import { request } from "@/lib/request";

type Booking = {
  id: number;
  orderId: string;
  performanceSlug: string;
  performanceTitle: string;
  date: string;
  time: string;
  seats: string;
  finalAmount: number;
  status: string;
  regDate: string;
  user?: { birthDate?: string; gender?: string };
};

type Performance = {
  slug: string;
  title: string;
  kind: string;
};

export default function AdminStatsTotalPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [performances, setPerformances] = useState<Performance[]>([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [applied, setApplied] = useState({ from: "", to: "" });
  const [searched, setSearched] = useState(false);
  const [graphType, setGraphType] = useState<"amount" | "sold">("amount");

  useEffect(() => {
    request<Booking[]>("/api/bookings/all", "GET").then(setBookings).catch(() => {});
    request<Performance[]>("/api/performances", "GET").then(setPerformances).catch(() => {});
  }, []);

  const inPeriod = (b: Booking) =>
    (!applied.from || b.date >= applied.from) &&
    (!applied.to || b.date <= applied.to);

  const paid = bookings.filter((b) => b.status === "PAID" && inPeriod(b));
  const cancelled = bookings.filter((b) => b.status === "CANCELLED" && inPeriod(b));

  const seatCount = (b: Booking) =>
    b.seats ? b.seats.split(",").filter(Boolean).length : 0;

  const totalAmount = paid.reduce((n, b) => n + b.finalAmount, 0);
  const totalSold = paid.reduce((n, b) => n + seatCount(b), 0);
  const avgTicket = totalSold ? Math.round(totalAmount / totalSold) : 0;

  const byDate = new Map<string, { amount: number; sold: number }>();
  paid.forEach((b) => {
    const cur = byDate.get(b.date) ?? { amount: 0, sold: 0 };
    byDate.set(b.date, {
      amount: cur.amount + b.finalAmount,
      sold: cur.sold + seatCount(b),
    });
  });
  const chartData = [...byDate.entries()].sort(([a], [b]) => a.localeCompare(b));
  const rawMax = Math.max(
    0,
    ...chartData.map(([, v]) => (graphType === "amount" ? v.amount : v.sold))
  );
  const chartMax =
    graphType === "amount"
      ? Math.max(100000, Math.ceil(rawMax / 100000) * 100000)
      : Math.max(10, Math.ceil(rawMax / 10) * 10);
  const yLabels =
    graphType === "amount"
      ? Array.from({ length: chartMax / 100000 + 1 }, (_, i) => chartMax - i * 100000)
      : [chartMax, Math.round(chartMax / 2), 0];

  const colors = ["#FF6B00", "#38BDF8", "#F472B6", "#84CC16", "#A78BFA", "#FACC15", "#94A3B8"];
  const productRows = performances
    .map((p, i) => {
      const list = paid.filter((b) => b.performanceSlug === p.slug);
      return {
        title: p.title,
        kind: p.kind,
        orders: list.length,
        sold: list.reduce((n, b) => n + seatCount(b), 0),
        amount: list.reduce((n, b) => n + b.finalAmount, 0),
        color: colors[i % colors.length],
      };
    })
    .filter((r) => r.orders > 0)
    .sort((a, b) => b.amount - a.amount);

  let donutStart = 0;
  const donut = productRows
    .map((r) => {
      const deg = totalAmount ? (r.amount / totalAmount) * 360 : 0;
      const part = `${r.color} ${donutStart}deg ${donutStart + deg}deg`;
      donutStart += deg;
      return part;
    })
    .join(", ");

  const male = paid.filter((b) => b.user?.gender === "남").length;
  const female = paid.filter((b) => b.user?.gender === "여").length;
  const genderRate = male + female ? (male / (male + female)) * 360 : 0;

  const ageOf = (birthDate?: string) => {
    if (!birthDate) return -1;
    const now = new Date();
    const birth = new Date(birthDate);
    let age = now.getFullYear() - birth.getFullYear();
    if (now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate())) age--;
    return age;
  };

  const ageGroups = ["10대", "20대", "30대", "40대", "50대 이상"].map((label, i) => {
    const count = paid.filter((b) => {
      const age = ageOf(b.user?.birthDate);
      return i < 4 ? age >= (i + 1) * 10 && age < (i + 2) * 10 : age >= 50;
    }).length;
    return [label, count] as const;
  });
  const ageMax = Math.max(1, ...ageGroups.map(([, n]) => n));

  const cards = [
    ["전체 판매금액", `${totalAmount.toLocaleString()}원`],
    ["전체 판매석", `${totalSold}석`],
    ["전체 주문수", `${paid.length}건`],
    ["평균 티켓 가격", `${avgTicket.toLocaleString()}원`],
    ["취소 주문수", `${cancelled.length}건`],
  ];

  return (
    <div>
      <div className="space-y-3 rounded-2xl border border-slate-200 p-4 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-full border border-slate-300 px-3 py-2" />
          <span>~</span>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-full border border-slate-300 px-3 py-2" />
          <button onClick={() => { setFrom(""); setTo(""); }} className="rounded-full border border-slate-300 px-4 py-2 text-xs">
            기간 초기화
          </button>
          <button
            onClick={() => {
              setApplied({ from, to });
              setSearched(true);
            }}
            className="ml-auto rounded-full bg-[#FF6B00] px-6 py-2 text-sm font-bold text-white"
          >
            조회
          </button>
        </div>
        <p className="text-xs text-slate-500">관람일 기준입니다. 기간을 비우면 전체 기간을 조회합니다.</p>
      </div>

      {searched && (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">
            {cards.map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-slate-200 p-4">
                <p className="text-xs font-bold text-slate-500">{label}</p>
                <p className="mt-2 text-lg font-bold">{value}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 p-4">
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <button onClick={() => setGraphType("amount")} className={`rounded-full px-3 py-1 ${graphType === "amount" ? "bg-[#FF6B00] text-white" : "border border-slate-300"}`}>
                날짜별 판매금액
              </button>
              <button onClick={() => setGraphType("sold")} className={`rounded-full px-3 py-1 ${graphType === "sold" ? "bg-[#FF6B00] text-white" : "border border-slate-300"}`}>
                날짜별 판매석
              </button>
            </div>

            <div className="mt-6 flex">
              <div className="flex w-20 shrink-0 flex-col justify-between pr-2 pb-14 text-right text-[10px] text-slate-500">
                {yLabels.map((y) => (
                  <span key={y}>{graphType === "amount" ? `${y.toLocaleString()}원` : `${y}석`}</span>
                ))}
              </div>
              <div className="flex flex-1 items-end border-b border-slate-200" style={{ height: 240 }}>
                {chartData.map(([label, v]) => {
                  const value = graphType === "amount" ? v.amount : v.sold;
                  return (
                    <div key={label} className="flex flex-1 flex-col items-center justify-end">
                      <div
                        className="w-full bg-[#FF6B00]"
                        style={{ height: `${(value / chartMax) * 160}px` }}
                        title={`${label} · ${graphType === "amount" ? `${value.toLocaleString()}원` : `${value}석`}`}
                      />
                      <span className="mt-6 h-10 origin-top-left -rotate-45 text-[10px] whitespace-nowrap text-slate-500">
                        {label.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="text-sm font-bold">상품별 판매 비중</p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-8">
                <div
                  className="flex h-44 w-44 items-center justify-center rounded-full"
                  style={{ background: totalAmount ? `conic-gradient(${donut})` : "#E2E8F0" }}
                >
                  <div className="flex h-28 w-28 items-center justify-center rounded-full bg-white text-sm font-bold">
                    판매금액
                  </div>
                </div>
                <div className="space-y-2 text-xs font-bold">
                  {productRows.map((r) => (
                    <div key={r.title} className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full" style={{ background: r.color }} />
                      <span>
                        {r.title} {totalAmount ? Math.round((r.amount / totalAmount) * 100) : 0}% · {r.amount.toLocaleString()}원 · {r.sold}석
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="text-sm font-bold">전체 예매자 현황</p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-10">
                <div className="flex flex-col items-center gap-2">
                  <div
                    className="flex h-36 w-36 items-center justify-center rounded-full"
                    style={{
                      background: male + female
                        ? `conic-gradient(#38BDF8 0deg ${genderRate}deg, #F472B6 ${genderRate}deg 360deg)`
                        : "#E2E8F0",
                    }}
                  >
                    <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-xs font-bold">
                      성별 비율
                    </div>
                  </div>
                  <span className="text-xs font-bold">남 {male}건 · 여 {female}건</span>
                </div>

                <div className="flex h-36 items-end gap-3">
                  {ageGroups.map(([label, n]) => (
                    <div key={label} className="flex w-12 flex-col items-center justify-end gap-1">
                      <span className="text-xs font-bold">{n}</span>
                      <div className="w-full rounded-t bg-[#FF6B00]" style={{ height: `${(n / ageMax) * 90}px` }} />
                      <span className="text-[10px] text-slate-500">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}