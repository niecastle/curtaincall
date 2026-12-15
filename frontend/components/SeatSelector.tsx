"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { request } from "@/lib/request";

type RowDef = { letter: string; count: number; wheelchair?: number[] };
type SeatGrade = { seatId: string; gradeName: string; price: number; color: string };
type SelectedSeat = { id: string; grade: string; price: number };

const hall1Rows: RowDef[] = [
  { letter: "A", count: 20 }, { letter: "B", count: 20 },
  { letter: "C", count: 20 }, { letter: "D", count: 20 },
  { letter: "E", count: 20 }, { letter: "F", count: 20 },
  { letter: "G", count: 18 }, { letter: "H", count: 18 },
  { letter: "I", count: 18, wheelchair: [1, 2, 17, 18] },
  { letter: "J", count: 14 },
  { letter: "K", count: 22 }, { letter: "L", count: 22 }, { letter: "M", count: 22 },
];

const hall2Rows: RowDef[] = [
  { letter: "A", count: 10 }, { letter: "B", count: 10 },
  { letter: "C", count: 10 }, { letter: "D", count: 10 },
  { letter: "E", count: 10 }, { letter: "F", count: 10 },
  { letter: "G", count: 10 }, { letter: "H", count: 10 },
  { letter: "I", count: 10 }, { letter: "J", count: 10 },
];

export default function SeatSelector({ hall, slug, date, time }: {
  hall: "1관" | "2관";
  slug: string;
  date: string;
  time: string;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<SelectedSeat[]>([]);
  const [occupied, setOccupied] = useState<Set<string>>(new Set());
  const [seatGrades, setSeatGrades] = useState<SeatGrade[]>([]);
  const [timeLeft, setTimeLeft] = useState(600);

  useEffect(() => {
    fetch(`/api/bookings/occupied?performanceSlug=${slug}&date=${date}&time=${time}`)
      .then((res) => res.json())
      .then((data) => setOccupied(new Set(Array.isArray(data) ? data : [])))
      .catch(() => {});
    request<SeatGrade[]>(`/api/performances/${slug}/seats`, "GET")
      .then(setSeatGrades)
      .catch(() => {});
  }, [slug, date, time]);

  useEffect(() => {
    if (timeLeft <= 0) {
      alert("좌석 선택 시간이 만료되었습니다.");
      router.push(`/performances/${slug}`);
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, slug, router]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = String(timeLeft % 60).padStart(2, "0");
  const total = selected.reduce((sum, s) => sum + s.price, 0);
  const gradeBySeat = new Map(seatGrades.map((s) => [s.seatId, s]));

  const gradeLegend = new Map<string, { price: number; color: string }>();
  seatGrades.forEach((s) => {
    if (s.gradeName !== "미판매석" && !gradeLegend.has(s.gradeName)) {
      gradeLegend.set(s.gradeName, { price: s.price, color: s.color });
    }
  });
  const legend = [...gradeLegend.entries()].sort((a, b) => b[1].price - a[1].price);

  const toggleSeat = (seat: SeatGrade) => {
    setSelected((prev) =>
      prev.some((s) => s.id === seat.seatId)
        ? prev.filter((s) => s.id !== seat.seatId)
        : [...prev, { id: seat.seatId, grade: seat.gradeName, price: seat.price }]
    );
  };

  const renderSeat = (row: RowDef, num: number) => {
    const seatId = `${row.letter}${num}`;
    const seat = gradeBySeat.get(seatId);
    const isWheelchair = row.wheelchair?.includes(num) ?? false;
    const isSelected = selected.some((s) => s.id === seatId);
    const isOccupied = occupied.has(seatId);
    const isUnsold = !seat || seat.gradeName === "미판매석";
    const disabled = isOccupied || isUnsold || isWheelchair;
    const color = seat?.color ?? "#9CA3AF";

    return (
      <button
        key={seatId}
        onClick={() => seat && toggleSeat(seat)}
        disabled={disabled}
        title={seatId}
        style={{
          borderColor: disabled ? "#CBD5E1" : color,
          backgroundColor: isSelected ? color : disabled ? "#F1F5F9" : `${color}33`,
        }}
        className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 text-[8px]"
      >
        {isWheelchair ? "♿" : null}
      </button>
    );
  };

  const renderRow = (row: RowDef, maxCount: number) => {
    const pad = (maxCount - row.count) / 2;
    if (hall === "2관") {
      return (
        <div key={row.letter} className="flex w-fit items-center justify-center gap-1">
          <span className="w-6 text-center text-sm font-bold text-slate-800">{row.letter}</span>
          {Array.from({ length: row.count }).map((_, i) => renderSeat(row, i + 1))}
          <span className="w-6 text-center text-sm font-bold text-slate-800">{row.letter}</span>
        </div>
      );
    }
    const half = row.count / 2;
    return (
      <div key={row.letter} className="flex w-fit items-center justify-center gap-1">
        <span className="w-6 text-center text-sm font-bold text-slate-800">{row.letter}</span>
        {Array.from({ length: pad }).map((_, i) => (
          <span key={`pl-${i}`} className="h-4 w-4 shrink-0 opacity-0" />
        ))}
        {Array.from({ length: half }).map((_, i) => renderSeat(row, i + 1))}
        <span className="w-3 shrink-0" />
        {Array.from({ length: half }).map((_, i) => renderSeat(row, half + i + 1))}
        {Array.from({ length: pad }).map((_, i) => (
          <span key={`pr-${i}`} className="h-4 w-4 shrink-0 opacity-0" />
        ))}
        <span className="w-6 text-center text-sm font-bold text-slate-800">{row.letter}</span>
      </div>
    );
  };

  return (
    <div className="mt-8">
      <div className="mb-6 flex items-center justify-end text-lg font-bold">
        <span>좌석 선택 시간 <b className="text-[#FF6B00]">{minutes}:{seconds}</b></span>
      </div>

      <div className="flex gap-8">
        <div className="flex-1 rounded-2xl bg-slate-100 p-8">
          <div className="mx-auto mb-6 w-64 rounded-lg bg-slate-200 py-2 text-center text-sm font-bold text-slate-600">무대</div>
          <div className="flex flex-col items-center">
            {hall === "1관" ? (
              <div className="space-y-2">
                <p className="text-center font-bold text-slate-600">1F</p>
                <div className="mx-auto w-fit rounded-3xl bg-white p-6">
                  {hall1Rows.slice(0, 10).map((row) => renderRow(row, 22))}
                </div>
                <p className="pt-4 text-center font-bold text-slate-600">2F</p>
                <div className="mx-auto w-fit rounded-3xl bg-white p-6">
                  {hall1Rows.slice(10).map((row) => renderRow(row, 22))}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {hall2Rows.map((row) => (
                  <div key={row.letter}>
                    {renderRow(row, 10)}
                    {row.letter === "C" && <div className="py-1 text-center text-xs text-slate-400">통로</div>}
                  </div>
                ))}
                <div className="flex items-center justify-center gap-1">
                  <span className="w-6 text-center text-sm font-bold text-slate-800">K</span>
                  {[1, 2].map((num) => renderSeat({ letter: "K", count: 4, wheelchair: [1, 2, 3, 4] }, num))}
                  <span className="mx-2 rounded bg-slate-200 px-6 py-1 text-xs font-bold">CONSOLE</span>
                  {[3, 4].map((num) => renderSeat({ letter: "K", count: 4, wheelchair: [1, 2, 3, 4] }, num))}
                  <span className="w-6 text-center text-sm font-bold text-slate-800">K</span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 flex justify-center gap-6 text-sm text-slate-800">
            {legend.map(([name, info]) => (
              <span key={name} className="flex items-center gap-2">
                <span
                  className="inline-block h-4 w-4 rounded-full border-2"
                  style={{ borderColor: info.color, backgroundColor: `${info.color}33` }}
                />
                {legend.length > 1 ? `${name}석 ` : ""}{info.price.toLocaleString()}원
              </span>
            ))}
            <span className="flex items-center gap-2">
              <span className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-slate-300 bg-slate-200 text-[8px]">♿</span> 휠체어석
            </span>
          </div>
        </div>

        <div className="w-96 shrink-0">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold">선택 좌석 {selected.length}</h3>
            <button onClick={() => setSelected([])} className="text-sm text-slate-500">전체 삭제</button>
          </div>
          <div className="mt-4 space-y-2 rounded bg-white p-4">
            {selected.length === 0 ? (
              <p className="text-sm text-slate-400">선택한 좌석이 없습니다.</p>
            ) : (
              selected.map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-xl bg-slate-100 px-4 py-2 font-medium">
                  <span>{legend.length > 1 ? <><b>{s.grade}석</b><br />{s.id}</> : s.id}</span>
                  <span className="flex items-center gap-2">
                    {s.price.toLocaleString()}원
                    <button onClick={() => setSelected(selected.filter((x) => x.id !== s.id))}>×</button>
                  </span>
                </div>
              ))
            )}
            <p className="pt-2 text-right text-sm font-bold">합계 {total.toLocaleString()}원</p>
          </div>
          {selected.length > 0 && (
            <button
              onClick={() => {
                const seats = selected.map((s) => `${s.id}:${s.grade}`).join(",");
                router.push(`/performances/${slug}/payment?date=${date}&time=${time}&seats=${seats}`);
              }}
              className="mt-4 w-full rounded-full bg-[#FF6B00] py-4 text-base font-bold text-white"
            >
              선택 완료
            </button>
          )}
        </div>
      </div>
    </div>
  );
}