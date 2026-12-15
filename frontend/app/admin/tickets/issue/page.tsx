"use client";

import { useEffect, useState } from "react";
import { request } from "@/lib/request";
import { ticketNo } from "@/lib/ticketNo";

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
  user?: { name?: string; username?: string; phone?: string };
};

type Performance = { slug: string; title: string; hall: string; endDate: string };
type Showtime = { id: number; showDate: string; showTime: string };
type SeatGrade = { seatId: string; gradeName: string; price: number };

function floorOf(hall: string, row: string) {
  if (hall === "1관") return row >= "K" ? "2층" : "1층";
  return "1층";
}

export default function AdminTicketIssuePage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [performances, setPerformances] = useState<Performance[]>([]);
  const [showtimes, setShowtimes] = useState<Showtime[]>([]);
  const [grades, setGrades] = useState<Record<string, SeatGrade>>({});
  const [slug, setSlug] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [searchType, setSearchType] = useState<"name" | "phone">("name");
  const [searchValue, setSearchValue] = useState("");
  const [applied, setApplied] = useState({ slug: "", date: "", time: "", searchType: "name" as "name" | "phone", searchValue: "", mode: "all" as "all" | "one" });
  const [searched, setSearched] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [issued, setIssued] = useState<Set<string>>(new Set());
  const [showConfirm, setShowConfirm] = useState(false);
  const [excludePast, setExcludePast] = useState(true);
  const [excludeEnded, setExcludeEnded] = useState(true);

  useEffect(() => {
    request<Booking[]>("/api/bookings/all", "GET").then(setBookings).catch(() => {});
    request<Performance[]>("/api/performances", "GET").then(setPerformances).catch(() => {});
  }, []);

  useEffect(() => {
    if (!slug) return;
    request<Showtime[]>(`/api/performances/${slug}/showtimes`, "GET").then(setShowtimes).catch(() => {});
    request<SeatGrade[]>(`/api/performances/${slug}/seats`, "GET").then((data) => {
      const map: Record<string, SeatGrade> = {};
      data.forEach((g) => { map[g.seatId] = g; });
      setGrades(map);
    }).catch(() => {});
  }, [slug]);

  const today = new Date().toISOString().slice(0, 10);
  const hallOf = (s: string) => performances.find((p) => p.slug === s)?.hall ?? "";
  const dates = [...new Set(showtimes.map((s) => s.showDate))].filter((d) => !excludePast || d >= today).sort();
  const times = showtimes.filter((s) => s.showDate === date).map((s) => s.showTime);

  const tickets = bookings
    .filter((b) => b.status === "PAID")
    .filter((b) => {
      if (applied.mode === "one") {
        if (!applied.searchValue) return false;
        if (applied.searchType === "name") return (b.userName ?? b.user?.name ?? "").includes(applied.searchValue);
        return (b.user?.phone ?? "").slice(-4) === applied.searchValue;
      }
      return b.performanceSlug === applied.slug && b.date === applied.date && b.time === applied.time;
    })
    .flatMap((b) =>
      (b.seats ? b.seats.split(",") : []).map((raw) => {
        const seat = raw.trim();
        const [seatId, grade] = seat.split(":");
        const row = seatId.replace(/[^A-Z]/g, "");
        const num = seatId.replace(/[^0-9]/g, "");
        const g = grades[seatId];
        const hall = hallOf(b.performanceSlug);
        return {
          ticketNo: ticketNo(b.orderId, seat),
          title: b.performanceTitle,
          hall,
          date: b.date,
          time: b.time,
          floor: floorOf(hall, row),
          row,
          num,
          gradeName: g?.gradeName ?? grade ?? "",
          price: g?.price ?? 0,
          buyer: b.userName ?? b.user?.name ?? "",
        };
      })
    );

  function issueSelected() {
    setIssued(new Set([...issued, ...selected]));
    setSelected([]);
    setShowConfirm(false);
  }

  return (
    <div>
      <div className="space-y-4 rounded-2xl border border-slate-200 p-4 text-sm">
        <div>
          <p className="font-bold">작품별 전체 조회</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <select value={slug} onChange={(e) => { setSlug(e.target.value); setDate(""); setTime(""); }} className="rounded-full border border-slate-300 px-3 py-2">
              <option value="">공연 선택</option>
              {performances.filter((p) => p.endDate >= today).map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
                {!excludeEnded && <option disabled>--- 판매 종료 ---</option>}
                {!excludeEnded && performances.filter((p) => p.endDate < today).map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
                </select>
            <select value={date} onChange={(e) => { setDate(e.target.value); setTime(""); }} className="rounded-full border border-slate-300 px-3 py-2">
              <option value="">날짜 선택</option>
              {dates.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={time} onChange={(e) => setTime(e.target.value)} className="rounded-full border border-slate-300 px-3 py-2">
              <option value="">회차 선택</option>
              {times.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <label className="flex items-center gap-1">
              <input type="checkbox" checked={excludePast} onChange={(e) => setExcludePast(e.target.checked)} />
              지난 회차 제외
            </label>
            <label className="flex items-center gap-1">
              <input type="checkbox" checked={excludeEnded} onChange={(e) => setExcludeEnded(e.target.checked)} />
              판매 종료 공연 제외
            </label>
          </div>
        </div>
        <div>
          <p className="font-bold">주문별 개별 조회</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <select value={searchType} onChange={(e) => setSearchType(e.target.value as any)} className="rounded-full border border-slate-300 px-3 py-2">
              <option value="name">주문자명</option>
              <option value="phone">전화번호 뒤 4자리</option>
            </select>
            <input value={searchValue} onChange={(e) => setSearchValue(e.target.value)} placeholder={searchType === "name" ? "주문자명을 입력하세요" : "뒤 4자리를 입력하세요"} className="w-64 rounded-full border border-slate-300 px-4 py-2" />
            <button
              onClick={() => {
                if (searchValue.trim()) {
                  setApplied({
                    slug: "",
                    date: "",
                    time: "",
                    searchType,
                    searchValue: searchValue.trim(),
                    mode: "one",
                  });
                } else {
                  setApplied({
                    slug,
                    date,
                    time,
                    searchType,
                    searchValue: "",
                    mode: "all",
                  });
                }
                setSearched(true);
                setSelected([]);
              }}
              className="ml-auto rounded-full bg-[#FF6B00] px-6 py-2 text-sm font-bold text-white"
            >
              조회
            </button>
          </div>
        </div>
      </div>

      {searched && (
        <>
          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-slate-500">티켓 {tickets.length}장</p>
            <button onClick={() => setShowConfirm(true)} disabled={selected.length === 0} className="rounded-full bg-[#FF6B00] px-6 py-2 text-sm font-bold text-white disabled:bg-slate-300">발권</button>
          </div>
          <div className="mt-3 overflow-x-auto text-xs">
            <div className="grid min-w-[1180px] grid-cols-[40px_130px_60px_150px_140px_90px_50px_50px_50px_80px_90px_100px_1fr] items-center gap-3 border-b-2 border-black px-2 pb-2 font-bold whitespace-nowrap">
              <span className="flex justify-center"><input type="checkbox" checked={tickets.length > 0 && selected.length === tickets.length} onChange={(e) => setSelected(e.target.checked ? tickets.map((t) => t.ticketNo) : [])} className="h-4 w-4" /></span>
              <span>상품명</span><span>장소명</span><span>관람일</span><span>티켓번호</span><span>주문자명</span><span>층</span><span>열</span><span>번호</span><span>좌석등급</span><span>가격</span><span>결제수단</span><span>발권횟수</span>
            </div>
            {tickets.map((t) => (
              <div key={t.ticketNo} onClick={() => setSelected(selected.includes(t.ticketNo) ? selected.filter((x) => x !== t.ticketNo) : [...selected, t.ticketNo])} className={`grid min-w-[1180px] cursor-pointer grid-cols-[40px_130px_60px_150px_140px_90px_50px_50px_50px_80px_90px_100px_1fr] items-center gap-3 border-b border-slate-200 px-2 py-2 whitespace-nowrap ${selected.includes(t.ticketNo) ? "bg-orange-50" : ""}`}>
                <span className="flex justify-center"><input type="checkbox" checked={selected.includes(t.ticketNo)} onChange={() => {}} className="h-4 w-4" /></span>
                <span className="font-bold">{t.title}</span>
                <span>{t.hall}</span>
                <span>{t.date} {t.time}</span>
                <span>{t.ticketNo}</span>
                <span>{t.buyer}</span>
                <span>{t.floor}</span>
                <span>{t.row}</span>
                <span>{t.num}</span>
                <span>{t.gradeName}</span>
                <span>{t.price.toLocaleString()}원</span>
                <span>무통장입금</span>
                <span className="font-bold">{issued.has(t.ticketNo) ? 1 : 0}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-80 rounded-lg bg-white p-6">
            <h3 className="text-lg font-bold">선택한 티켓을 발권할까요?</h3>
            <p className="mt-2 text-sm text-slate-600">{selected.length}장의 티켓이 발권됩니다.</p>
            <p className="mt-2 text-sm text-slate-600">실제 발권기와는 연결되어 있지 않습니다.</p>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setShowConfirm(false)} className="rounded-full border border-slate-300 px-4 py-2 text-sm">취소</button>
              <button onClick={issueSelected} className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white">발권하기</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}