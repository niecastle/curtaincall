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
  userName?: string;
  username?: string;
  user?: { name?: string; username?: string; phone?: string; email?: string; birthDate?: string; gender?:string };
};

type Performance = { slug: string; title: string; hall: string; endDate: string };
type Showtime = { id: number; showDate: string; showTime: string };

export default function AdminStatsBuyersPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [performances, setPerformances] = useState<Performance[]>([]);
  const [showtimes, setShowtimes] = useState<Showtime[]>([]);
  const [slug, setSlug] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [excludePast, setExcludePast] = useState(false);
  const [excludeEnded, setExcludeEnded] = useState(true);
  const [applied, setApplied] = useState({ slug: "", date: "", time: "", from: "", to: "", excludePast: true });
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    request<Booking[]>("/api/bookings/all", "GET").then(setBookings).catch(() => {});
    request<Performance[]>("/api/performances", "GET").then(setPerformances).catch(() => {});
  }, []);

  useEffect(() => {
    if (!slug) return;
    request<Showtime[]>(`/api/performances/${slug}/showtimes`, "GET").then(setShowtimes).catch(() => {});
  }, [slug]);

  const today = new Date().toISOString().slice(0, 10);
  const dates = [...new Set(showtimes.map((s) => s.showDate))].filter((d) => !excludePast || d >= today).sort();
  const times = [...new Set(showtimes.filter((s) => !date || s.showDate === date).map((s) => s.showTime))].sort();
  const usePeriod = from !== "" || to !== "";

  const filtered = bookings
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

  const byDate = [...filtered.reduce((m, b) => {
    const cur = m.get(b.date) ?? 0;
    m.set(b.date, cur + (b.seats ? b.seats.split(",").length : 0));
    return m;
  }, new Map<string, number>())].sort((a, b) => a[0].localeCompare(b[0]));
  const max = Math.max(1, ...byDate.map(([, n]) => n));

  const male = filtered.filter((b) => b.user?.gender === "남").length;
  const female = filtered.filter((b) => b.user?.gender === "여").length;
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
    const n = filtered.filter((b) => {
      const age = ageOf(b.user?.birthDate);
      return i < 4 ? age >= (i + 1) * 10 && age < (i + 2) * 10 : age >= 50;
    }).length;
    return [label, n] as const;
  });
  const ageMax = Math.max(1, ...ageGroups.map(([, n]) => n));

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
          <button onClick={() => { setApplied({ slug, date, time, from, to, excludePast }); setSearched(true); }} disabled={!slug} className="ml-auto rounded-full bg-[#FF6B00] px-6 py-2 text-sm font-bold text-white disabled:bg-slate-300">조회</button>
        </div>
      </div>

      {searched && (
        <>
          <div className="mt-6 overflow-x-auto text-xs">
            <div className="grid min-w-[1000px] grid-cols-[140px_180px_100px_120px_80px_100px_140px_1fr_90px] gap-3 border-b-2 border-black px-2 pb-2 font-bold whitespace-nowrap">
            <span>상품명</span><span>관람일</span><span>회차</span><span>주문자명</span><span>성별</span><span>나이</span><span>휴대폰번호</span><span>이메일</span><span>아이디</span>
          </div>
          {filtered.map((b) => (
            <div key={b.id} className="grid min-w-[1000px] grid-cols-[140px_180px_100px_120px_80px_100px_140px_1fr_90px] gap-3 border-b border-slate-200 px-2 py-2 whitespace-nowrap">
              <span className="font-bold">{b.performanceTitle}</span>
              <span>{b.date}</span>
              <span>{b.time}</span>
              <span>{b.userName ?? b.user?.name ?? ""}</span>
              <span>{b.user?.gender ?? ""}</span>
              <span>{ageOf(b.user?.birthDate) >= 0 ? `${ageOf(b.user?.birthDate)}세` : ""}</span>
              <span>{b.user?.phone ?? ""}</span>
              <span>{b.user?.email ?? ""}</span>
              <span className="max-w-40 truncate">{b.username ?? b.user?.username ?? ""}</span>
            </div>
          ))}
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="text-sm font-bold">성별 비율</p>
              <div className="mt-4 flex items-center justify-center gap-6">
                <div className="flex h-36 w-36 items-center justify-center rounded-full" style={{ background: male + female ? `conic-gradient(#38BDF8 0deg ${genderRate}deg, #F472B6 ${genderRate}deg 360deg)` : "#E2E8F0" }}>
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white text-xs font-bold">성별</div>
                </div>
                <div className="space-y-2 text-xs font-bold">
                  <p>남 {male}명</p>
                  <p>여 {female}명</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4">
              <p className="text-sm font-bold">나이대별 예매자 수</p>
              <div className="mt-4 flex items-end gap-2" style={{ height: 160 }}>
                {ageGroups.map(([label, n]) => (
                  <div key={label} className="flex flex-1 flex-col items-center gap-1">
                    <span className="text-xs font-bold">{n}명</span>
                    <div className="w-full rounded-t bg-[#FF6B00]" style={{ height: `${(n / ageMax) * 110}px` }} />
                    <span className="text-[10px] text-slate-500">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}