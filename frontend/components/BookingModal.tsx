"use client";

import { useEffect, useState } from "react";
import type { Performance } from "@/lib/performances";
import { request } from "@/lib/request";

type BookingModalProps = {
  performance: Performance;
  onClose: () => void;
  onConfirm: (date: string, time: string) => void;
};

type Showtime = { id: number; showDate: string; showTime: string; status: string };
type SeatGrade = { seatId: string; gradeName: string; price: number };

function toDate(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toString(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function BookingModal({ performance, onClose, onConfirm }: BookingModalProps) {
  const today = new Date().toLocaleDateString("en-CA");
  const [showtimeList, setShowtimeList] = useState<Showtime[]>([]);
  const [seatGrades, setSeatGrades] = useState<SeatGrade[]>([]);
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth());
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [occupiedByTime, setOccupiedByTime] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      request<Showtime[]>(`/api/performances/${performance.slug}/showtimes`, "GET"),
      request<SeatGrade[]>(`/api/performances/${performance.slug}/seats`, "GET").catch(() => []),
    ])
      .then(([shows, seats]) => {
        const available = shows
          .filter((s) => s.status === "ON_SALE" && s.showDate >= today)
          .sort((a, b) => `${a.showDate} ${a.showTime}`.localeCompare(`${b.showDate} ${b.showTime}`));
        setShowtimeList(available);
        setSeatGrades(seats);
        if (available[0]) {
          const first = toDate(available[0].showDate);
          setYear(first.getFullYear());
          setMonth(first.getMonth());
          setSelectedDate(available[0].showDate);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [performance.slug]);

  const availableDates = new Set(showtimeList.map((s) => s.showDate));
  const showtimes = showtimeList
    .filter((s) => s.showDate === selectedDate)
    .map((s) => s.showTime)
    .sort();

  useEffect(() => {
    if (!selectedDate || showtimes.length === 0) return;
    Promise.all(
      showtimes.map(async (t) => {
        const res = await fetch(
          `/api/bookings/occupied?performanceSlug=${performance.slug}&date=${selectedDate}&time=${t}`
        );
        const data = await res.json().catch(() => []);
        return [t, Array.isArray(data) ? data : []] as const;
      })
    ).then((entries) => setOccupiedByTime(Object.fromEntries(entries)));
  }, [selectedDate, performance.slug, showtimes.join(",")]);

  const gradeTotals = new Map<string, { total: number; price: number }>();
  const gradeBySeat = new Map<string, string>();
  seatGrades.forEach((s) => {
    gradeBySeat.set(s.seatId, s.gradeName);
    if (s.gradeName === "미판매석") return;
    const cur = gradeTotals.get(s.gradeName) ?? { total: 0, price: s.price };
    gradeTotals.set(s.gradeName, { total: cur.total + 1, price: s.price });
  });
  const grades = [...gradeTotals.entries()].sort((a, b) => b[1].price - a[1].price);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  function moveMonth(delta: number) {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">날짜 및 회차 선택</h2>
          <button onClick={onClose} className="text-xl text-slate-500">×</button>
        </div>

        <div className="mb-4 flex items-center justify-center gap-4">
          <button onClick={() => moveMonth(-1)}>‹</button>
          <p className="text-sm font-bold text-slate-800">{year}년 {month + 1}월</p>
          <button onClick={() => moveMonth(1)}>›</button>
        </div>

        <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-bold text-slate-500">
          <span>SUN</span><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span>
        </div>

        <div className="mb-6 grid grid-cols-7 gap-1 text-center">
          {Array.from({ length: new Date(year, month, 1).getDay() }).map((_, i) => (
            <span key={`blank-${i}`} />
          ))}
          {days.map((day) => {
            const d = toString(new Date(year, month, day));
            const disabled = !availableDates.has(d);
            const isSelected = d === selectedDate;
            const dateObj = new Date(year, month, day);
            const isSunday = dateObj.getDay() === 0;
            const isHoliday = d === "2026-12-25" || d === "2027-01-01";
            const isRed = isSunday || isHoliday;
            return (
              <button
                key={day}
                disabled={disabled}
                onClick={() => {
                  setSelectedDate(d);
                  setSelectedTime("");
                }}
                className={`rounded-full py-2 text-sm ${
                  disabled ? "text-slate-300" : isSelected ? "bg-[#FF6B00] font-bold text-white" : isRed ? "font-bold text-red-500" : "text-slate-800"
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>

        <div className="mb-6 space-y-2">
          {loading && <p className="text-center text-sm text-slate-500">회차를 불러오는 중...</p>}
          {!loading && showtimes.length === 0 && (
            <p className="text-center text-sm text-slate-500">예매 가능한 회차가 없습니다.</p>
          )}
          {showtimes.map((t) => {
            const occupied = occupiedByTime[t] ?? [];
            const leftByGrade = grades.map(([name, info]) => ({
              name,
              left: info.total - occupied.filter((id) => gradeBySeat.get(id) === name).length,
            }));
            const leftTotal = leftByGrade.reduce((n, g) => n + g.left, 0);
            const soldOut = leftTotal <= 0;
            return (
              <button
                key={t}
                disabled={soldOut}
                onClick={() => setSelectedTime(t)}
                className={`flex w-full items-center justify-between rounded-full border-2 px-4 py-2 text-sm ${
                  selectedTime === t ? "border-[#FF6B00] bg-white text-slate-800 shadow-md" : "border-slate-300 bg-white text-slate-800"
                }`}
              >
                <span className="font-bold">{t}</span>
                <span>
                  {soldOut
                    ? "매진"
                    : leftByGrade.length <= 1
                      ? <>남은 좌석 <b>{leftTotal}</b></>
                      : leftByGrade.map((g, i) => (
                          <span key={g.name}>
                            {i > 0 && " · "}
                            {g.name}석 <b>{g.left}</b>
                          </span>
                        ))}
                </span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => selectedTime && onConfirm(selectedDate, selectedTime)}
          disabled={!selectedTime}
          className="w-full rounded-full bg-[#FF6B00] py-3 text-sm font-bold text-white disabled:bg-slate-300"
        >
          예매하기
        </button>
      </div>
    </div>
  );
}