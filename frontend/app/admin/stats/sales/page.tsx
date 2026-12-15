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
};

type Performance = { slug: string; title: string; hall: string; endDate: string };
type Showtime = { id: number; showDate: string; showTime: string };
type SeatGrade = { seatId: string; gradeName: string; price: number; color?: string };

export default function AdminStatsSalesPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [performances, setPerformances] = useState<Performance[]>([]);
  const [showtimes, setShowtimes] = useState<Showtime[]>([]);
  const [grades, setGrades] = useState<SeatGrade[]>([]);
  const [slug, setSlug] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [excludePast, setExcludePast] = useState(false);
  const [excludeEnded, setExcludeEnded] = useState(true);
  const [applied, setApplied] = useState({ slug: "", date: "", time: "", from: "", to: "", excludePast: true });
  const [searched, setSearched] = useState(false);
  const [appliedGrades, setAppliedGrades] = useState<SeatGrade[]>([]);
  const [appliedShowtimes, setAppliedShowtimes] = useState<Showtime[]>([]);
  const [graphType, setGraphType] = useState<"dateAmount" | "dateSold" | "showtimeAmount" | "showtimeSold" | "gradeDonut">("dateAmount");

  useEffect(() => {
    request<Booking[]>("/api/bookings/all", "GET").then(setBookings).catch(() => {});
    request<Performance[]>("/api/performances", "GET").then(setPerformances).catch(() => {});
  }, []);

  useEffect(() => {
    if (!slug) return;
    request<Showtime[]>(`/api/performances/${slug}/showtimes`, "GET").then(setShowtimes).catch(() => {});
    request<SeatGrade[]>(`/api/performances/${slug}/seats`, "GET").then(setGrades).catch(() => {});
  }, [slug]);

  const today = new Date().toLocaleDateString("en-CA");
  const dates = [...new Set(showtimes.map((s) => s.showDate))].filter((d) => !excludePast || d >= today).sort();
  const times = [...new Set(showtimes.filter((s) => !date || s.showDate === date).map((s) => s.showTime))].sort();
  const usePeriod = from !== "" || to !== "";

  const filteredSales = bookings
    .filter((b) => b.performanceSlug === applied.slug && b.status === "PAID")
    .filter((b) => {
      if (applied.from || applied.to) {
        if (applied.from && b.date < applied.from) return false;
        if (applied.to && b.date > applied.to) return false;
        return true;
      }
      if (applied.date && b.date !== applied.date) return false;
      if (applied.time && b.time !== applied.time) return false;
      return true;
    })
    .filter((b) => !applied.excludePast || b.date >= today);

  const appliedShowtimeCount = appliedShowtimes.filter((s) => {
    if (applied.from || applied.to) {
      if (applied.from && s.showDate < applied.from) return false;
      if (applied.to && s.showDate > applied.to) return false;
    } else {
      if (applied.date && s.showDate !== applied.date) return false;
      if (applied.time && s.showTime !== applied.time) return false;
    }
    if (applied.excludePast && s.showDate < today) return false;
    return true;
  }).length;

  const makeRows = (sales: Booking[], showtimeCount: number) => {
    const totalByGrade = new Map<string, { count: number; price: number; color: string }>();
    appliedGrades.forEach((g) => {
      const cur = totalByGrade.get(g.gradeName) ?? { count: 0, price: g.price, color: g.color ?? "#FF6B00" };
      totalByGrade.set(g.gradeName, { count: cur.count + 1, price: g.price, color: g.color ?? cur.color });
    });

    const soldByGrade = new Map<string, { count: number; amount: number }>();
    sales.forEach((b) => {
      const entries = (b.seats ? b.seats.split(",") : []).map((raw) => {
        const seat = raw.trim();
        const [seatId, grade] = seat.split(":");
        const g = appliedGrades.find((x) => x.seatId === seatId);
        return { name: g?.gradeName ?? grade ?? "", price: g?.price ?? 0 };
      });
      const listTotal = entries.reduce((n, e) => n + e.price, 0);
      const allocated = entries.map((e) =>
        listTotal > 0
          ? Math.floor((b.finalAmount * e.price) / listTotal)
          : entries.length > 0
            ? Math.floor(b.finalAmount / entries.length)
            : 0
      );
      if (allocated.length > 0) {
        allocated[allocated.length - 1] += b.finalAmount - allocated.reduce((n, v) => n + v, 0);
      }
      entries.forEach((e, i) => {
        const cur = soldByGrade.get(e.name) ?? { count: 0, amount: 0 };
        soldByGrade.set(e.name, { count: cur.count + 1, amount: cur.amount + allocated[i] });
      });
    });

    return [...totalByGrade.keys()].map((grade) => {
      const total = totalByGrade.get(grade)!.count * showtimeCount;
      const sold = soldByGrade.get(grade)?.count ?? 0;
      const amount = soldByGrade.get(grade)?.amount ?? 0;
      return { grade, total, sold, left: total - sold, rate: total ? Math.round((sold / total) * 100) : 0, amount, color: totalByGrade.get(grade)!.color };
    });
  };

  const rows = searched && applied.slug ? makeRows(filteredSales, appliedShowtimeCount) : [];
  const dayTimes = applied.date && !applied.time
    ? [...new Set(appliedShowtimes.filter((s) => s.showDate === applied.date).map((s) => s.showTime))].sort()
    : [];
  const timeRows = dayTimes.map((t) => ({ time: t, rows: makeRows(filteredSales.filter((b) => b.time === t), 1) }));

  const byDate = new Map<string, { amount: number; sold: number }>();
  filteredSales.forEach((b) => {
    const cur = byDate.get(b.date) ?? { amount: 0, sold: 0 };
    byDate.set(b.date, { amount: cur.amount + b.finalAmount, sold: cur.sold + (b.seats ? b.seats.split(",").length : 0) });
  });

  const inPeriod = (d: string) => (!applied.from || d >= applied.from) && (!applied.to || d <= applied.to);
  const allDates = [...new Set(appliedShowtimes.map((s) => s.showDate))].filter(inPeriod).sort();
  const byDateFull = allDates.map((d) => [d, byDate.get(d) ?? { amount: 0, sold: 0 }] as const);

  const showtimeList = [...appliedShowtimes]
    .filter((s) => inPeriod(s.showDate))
    .sort((a, b) => `${a.showDate} ${a.showTime}`.localeCompare(`${b.showDate} ${b.showTime}`));
  const byShowtime = showtimeList.map((s, i) => {
    const list = filteredSales.filter((b) => b.date === s.showDate && b.time === s.showTime);
    return [`${i + 1}회`, { amount: list.reduce((n, b) => n + b.finalAmount, 0), sold: list.reduce((n, b) => n + (b.seats ? b.seats.split(",").length : 0), 0) }] as const;
  });

  const donutOf = (list: typeof rows) => {
    const total = list.reduce((n, r) => n + r.total, 0);
    let start = 0;
    return list.map((r) => {
      const deg = total ? (r.total / total) * 360 : 0;
      const part = `${r.color} ${start}deg ${start + deg}deg`;
      start += deg;
      return part;
    }).join(", ");
  };

  const chartData = graphType.startsWith("date") ? byDateFull : byShowtime;
  const rawMax = Math.max(0, ...chartData.map(([, v]) => graphType.endsWith("Amount") ? v.amount : v.sold));
  const chartMax = graphType.endsWith("Amount")
    ? Math.max(100000, Math.ceil(rawMax / 100000) * 100000)
    : Math.max(10, Math.ceil(rawMax / 10) * 10);
  const yLabels = graphType.endsWith("Amount")
    ? Array.from({ length: chartMax / 100000 + 1 }, (_, i) => chartMax - i * 100000)
    : [chartMax, Math.round(chartMax / 2), 0];

  const grid = "grid min-w-[1000px] grid-cols-[220px_1fr_100px_100px_100px_100px_100px_80px_120px] gap-3 px-2 whitespace-nowrap";

  const renderSection = (list: typeof rows, label: string) => (
    <div key={label}>
      {list.map((r) => (
        <div key={`${label}-${r.grade}`} className={`${grid} border-b border-slate-200 py-2`}>
          <span className="font-bold">{performances.find((p) => p.slug === applied.slug)?.title}</span>
          <span>{applied.from || applied.to ? `${applied.from} ~ ${applied.to}` : applied.date || "전체"}</span>
          <span>{label}</span>
          <span>{r.grade}</span>
          <span>{r.total}석</span>
          <span>{r.sold}석</span>
          <span>{r.left}석</span>
          <span>{r.rate}%</span>
          <span>{r.amount.toLocaleString()}원</span>
        </div>
      ))}
      <div className={`${grid} border-t-2 border-black bg-slate-50 py-2 text-xs font-bold`}>
        <span>합계</span><span></span><span>{label}</span><span></span>
        <span>{list.reduce((n, r) => n + r.total, 0)}석</span>
        <span>{list.reduce((n, r) => n + r.sold, 0)}석</span>
        <span>{list.reduce((n, r) => n + r.left, 0)}석</span>
        <span></span>
        <span>{list.reduce((n, r) => n + r.amount, 0).toLocaleString()}원</span>
      </div>
    </div>
  );

  const totalAmount = timeRows.reduce((n, x) => n + x.rows.reduce((m, r) => m + r.amount, 0), 0);
  const totalSold = timeRows.reduce((n, x) => n + x.rows.reduce((m, r) => m + r.sold, 0), 0);
  const shareDonut = (values: number[]) => {
    const total = values.reduce((n, v) => n + v, 0);
    const colors = ["#38BDF8", "#FF6B00"];
    let start = 0;
    return values.map((v, i) => {
      const deg = total ? (v / total) * 360 : 0;
      const part = `${colors[i]} ${start}deg ${start + deg}deg`;
      start += deg;
      return part;
    }).join(", ");
  };

  return (
    <div>
      <div className="space-y-3 rounded-2xl border border-slate-200 p-4 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <select value={slug} onChange={(e) => { setSlug(e.target.value); setDate(""); setTime(""); }} className="rounded-full border border-slate-300 px-3 py-2">
            <option value="">상품 선택</option>
            {performances.filter((p) => p.endDate >= today).map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
            {!excludeEnded && <option disabled>--- 판매 종료 ---</option>}
            {!excludeEnded && performances.filter((p) => p.endDate < today).map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
          </select>
          <select value={date} disabled={usePeriod} onChange={(e) => { setDate(e.target.value); setTime(""); }} className="rounded-full border border-slate-300 px-3 py-2 disabled:bg-slate-100">
            <option value="">날짜 선택</option>
            {dates.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={time} disabled={usePeriod} onChange={(e) => setTime(e.target.value)} className="rounded-full border border-slate-300 px-3 py-2 disabled:bg-slate-100">
            <option value="">전체 회차</option>
            {times.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <label className="flex items-center gap-1">
            <input type="checkbox" checked={excludePast} onChange={(e) => setExcludePast(e.target.checked)} />
            지난회차 제외
          </label>
          <label className="flex items-center gap-1">
            <input type="checkbox" checked={excludeEnded} onChange={(e) => setExcludeEnded(e.target.checked)} />
            판매 종료 공연 제외
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input type="date" value={from} disabled={date !== "" || time !== ""} onChange={(e) => setFrom(e.target.value)} className="rounded-full border border-slate-300 px-3 py-2 disabled:bg-slate-100" />
          <span>~</span>
          <input type="date" value={to} disabled={date !== "" || time !== ""} onChange={(e) => setTo(e.target.value)} className="rounded-full border border-slate-300 px-3 py-2 disabled:bg-slate-100" />
          <button onClick={() => { setFrom(""); setTo(""); }} className="rounded-full border border-slate-300 px-4 py-2 text-xs">기간 초기화</button>
          <button onClick={() => { setApplied({ slug, date, time, from, to, excludePast }); setAppliedGrades(grades); setAppliedShowtimes(showtimes); setGraphType(date ? "gradeDonut" : "dateAmount"); setSearched(true); }} disabled={!slug} className="ml-auto rounded-full bg-[#FF6B00] px-6 py-2 text-sm font-bold text-white disabled:bg-slate-300">조회</button>
        </div>
      </div>

      {searched && (
        <>
          <div className="mt-6 overflow-x-auto text-xs">
            <div className={`${grid} border-b-2 border-black pb-2 font-bold`}>
              <span>상품명</span><span>관람일</span><span>회차</span><span>좌석등급</span><span>배정석</span><span>판매석</span><span>잔여석</span><span>점유율</span><span>판매금액</span>
            </div>
            {renderSection(rows, applied.time || "전체")}
            {dayTimes.length > 1 && (
              <div className="mt-8 space-y-6">
                {timeRows.map((x, i) => (
                  <div key={x.time} className={i > 0 ? "border-t-2 border-black pt-4" : ""}>
                    {renderSection(x.rows, x.time)}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 p-4">
            {!applied.date && (
              <div className="flex flex-wrap gap-2 text-xs font-bold">
                <button onClick={() => setGraphType("dateAmount")} className={`rounded-full px-3 py-1 ${graphType === "dateAmount" ? "bg-[#FF6B00] text-white" : "border border-slate-300"}`}>날짜별 판매금액</button>
                <button onClick={() => setGraphType("dateSold")} className={`rounded-full px-3 py-1 ${graphType === "dateSold" ? "bg-[#FF6B00] text-white" : "border border-slate-300"}`}>날짜별 판매석</button>
                <button onClick={() => setGraphType("showtimeAmount")} className={`rounded-full px-3 py-1 ${graphType === "showtimeAmount" ? "bg-[#FF6B00] text-white" : "border border-slate-300"}`}>회차별 판매금액</button>
                <button onClick={() => setGraphType("showtimeSold")} className={`rounded-full px-3 py-1 ${graphType === "showtimeSold" ? "bg-[#FF6B00] text-white" : "border border-slate-300"}`}>회차별 판매석</button>
                <button onClick={() => setGraphType("gradeDonut")} className={`rounded-full px-3 py-1 ${graphType === "gradeDonut" ? "bg-[#FF6B00] text-white" : "border border-slate-300"}`}>등급별 좌석 비율</button>
              </div>
            )}

            {graphType !== "gradeDonut" && (
              <div className="mt-6 flex">
                <div className="flex w-20 shrink-0 flex-col justify-between pr-2 pb-14 text-right text-[10px] text-slate-500">
                  {yLabels.map((y) => <span key={y}>{graphType.endsWith("Amount") ? `${y.toLocaleString()}원` : `${y}석`}</span>)}
                </div>
                <div className="flex flex-1 items-end border-b border-slate-200" style={{ height: 240 }}>
                  {chartData.map(([label, v]) => {
                    const value = graphType.endsWith("Amount") ? v.amount : v.sold;
                    return (
                      <div key={label} className="flex flex-1 flex-col items-center justify-end">
                        <div className="w-full bg-[#FF6B00]" style={{ height: `${(value / chartMax) * 160}px` }} title={`${label} · ${graphType.endsWith("Amount") ? `${value.toLocaleString()}원` : `${value}석`}`} />
                        <span className="mt-6 h-10 origin-top-left -rotate-45 text-[10px] whitespace-nowrap text-slate-500">{graphType.startsWith("date") ? label.slice(5) : label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {graphType === "gradeDonut" && dayTimes.length <= 1 && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-8">
                <div className="flex h-44 w-44 items-center justify-center rounded-full" style={{ background: `conic-gradient(${donutOf(rows)})` }}>
                  <div className="flex h-28 w-28 items-center justify-center rounded-full bg-white text-sm font-bold">등급별 비율</div>
                </div>
                <div className="space-y-2 text-xs font-bold">
                  {rows.map((r) => (
                    <div key={r.grade} className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full" style={{ background: r.color }} />
                      <span>{r.grade} {rows.reduce((n, x) => n + x.total, 0) ? Math.round((r.total / rows.reduce((n, x) => n + x.total, 0)) * 100) : 0}% · {r.sold}/{r.total}석 · 점유율 {r.rate}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {graphType === "gradeDonut" && dayTimes.length > 1 && (
              <div className="mt-4 space-y-8">
                <div>
                  <p className="text-sm font-bold">전체</p>
                  <div className="mt-4 flex flex-wrap justify-center gap-10">
                    <div className="flex flex-col items-center gap-2">
                      <div className="flex h-36 w-36 items-center justify-center rounded-full" style={{ background: `conic-gradient(${shareDonut(timeRows.map((x) => x.rows.reduce((n, r) => n + r.amount, 0)))})` }}>
                        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-xs font-bold">판매금액</div>
                      </div>
                      {timeRows.map((x) => {
                        const amount = x.rows.reduce((n, r) => n + r.amount, 0);
                        return <span key={x.time} className="text-xs font-bold">{x.time} {totalAmount ? Math.round((amount / totalAmount) * 100) : 0}% · {amount.toLocaleString()}원</span>;
                      })}
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <div className="flex h-36 w-36 items-center justify-center rounded-full" style={{ background: `conic-gradient(${shareDonut(timeRows.map((x) => x.rows.reduce((n, r) => n + r.sold, 0)))})` }}>
                        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-xs font-bold">판매석</div>
                      </div>
                      {timeRows.map((x) => {
                        const sold = x.rows.reduce((n, r) => n + r.sold, 0);
                        return <span key={x.time} className="text-xs font-bold">{x.time} {totalSold ? Math.round((sold / totalSold) * 100) : 0}% · {sold}석</span>;
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-10 border-t border-slate-200 pt-6">
                  {timeRows.map((x) => (
                    <div key={x.time} className="flex flex-col items-center gap-3">
                      <p className="text-sm font-bold">{x.time}</p>
                      <div className="flex h-36 w-36 items-center justify-center rounded-full" style={{ background: `conic-gradient(${donutOf(x.rows)})` }}>
                        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-xs font-bold">등급별 비율</div>
                      </div>
                      <div className="space-y-1 text-xs font-bold">
                        {x.rows.map((r) => (
                          <div key={r.grade} className="flex items-center gap-2">
                            <span className="h-3 w-3 rounded-full" style={{ background: r.color }} />
                            <span>{r.grade} · {r.sold}/{r.total}석 · 점유율 {r.rate}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}