"use client";

import { useEffect, useState } from "react";
import { request } from "@/lib/request";

type Booking = { id: number; orderId: string; performanceSlug: string; performanceTitle: string; date: string; time: string; seats: string; status: string; userName?: string; user?: { name?: string; phone?: string } };
type Performance = { slug: string; title: string; hall: string; endDate: string };
type Showtime = { id: number; showDate: string; showTime: string };
type SeatGrade = { seatId: string; gradeName: string; price: number; color: string };

type AssignRow = { id: number; buyer: string; phone: string; seats: string[]; price: number; payMethod: string; payStatus: string; kind: string };

type AssignmentResponse = {
  id: number;
  buyer: string;
  phone: string;
  seats: string;
  price: number;
  payMethod: string;
  payStatus: string;
  kind: string;
};

const HALL1_ROWS = [
  { row: "A", count: 20 }, { row: "B", count: 20 }, { row: "C", count: 20 },
  { row: "D", count: 20 }, { row: "E", count: 20 }, { row: "F", count: 20 },
  { row: "G", count: 18 }, { row: "H", count: 18 }, { row: "I", count: 18 },
  { row: "J", count: 14 }, { row: "K", count: 22 }, { row: "L", count: 22 }, { row: "M", count: 22 },
];
const HALL2_ROWS = [
  { row: "A", count: 10 }, { row: "B", count: 10 }, { row: "C", count: 10 },
  { row: "D", count: 10 }, { row: "E", count: 10 }, { row: "F", count: 10 },
  { row: "G", count: 10 }, { row: "H", count: 10 }, { row: "I", count: 10 }, { row: "J", count: 10 },
];

function formatPhone(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length < 4) return d;
  if (d.length < 8) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
}

export default function AdminTicketAssignPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [performances, setPerformances] = useState<Performance[]>([]);
  const [showtimes, setShowtimes] = useState<Showtime[]>([]);
  const [grades, setGrades] = useState<Record<string, SeatGrade>>({});
  const [gradeList, setGradeList] = useState<SeatGrade[]>([]);
  const [slug, setSlug] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [searched, setSearched] = useState(false);
  const [hall, setHall] = useState("1관");
  const [rows, setRows] = useState<AssignRow[]>([]);
  const [adding, setAdding] = useState(false);
  const [buyer, setBuyer] = useState("");
  const [phone, setPhone] = useState("");
  const [payMethod, setPayMethod] = useState("무통장입금");
  const [payStatus, setPayStatus] = useState("결제대기");
  const [kind, setKind] = useState("전화예매");
  const [picked, setPicked] = useState<string[]>([]);
  const [showMap, setShowMap] = useState(false);
  const [excludePast, setExcludePast] = useState(true);
  const [excludeEnded, setExcludeEnded] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    request<Booking[]>("/api/bookings/all", "GET").then(setBookings).catch(() => {});
    request<Performance[]>("/api/performances", "GET").then(setPerformances).catch(() => {});
  }, []);

  useEffect(() => {
    if (!slug) return;
    const p = performances.find((x) => x.slug === slug);
    if (p) setHall(p.hall);
    request<Showtime[]>(`/api/performances/${slug}/showtimes`, "GET").then(setShowtimes).catch(() => {});
    request<SeatGrade[]>(`/api/performances/${slug}/seats`, "GET").then((list) => {
      const map: Record<string, SeatGrade> = {};
      list.forEach((s) => { map[s.seatId] = s; });
      setGrades(map);
      setGradeList(list);
    }).catch(() => {});
  }, [slug, performances]);

  const today = new Date().toLocaleDateString("en-CA");
  const dates = [...new Set(showtimes.map((s) => s.showDate))]
    .filter((d) => !excludePast || d >= today)
    .sort();
  const times = showtimes.filter((s) => s.showDate === date).map((s) => s.showTime);
  const ROWS = hall === "1관" ? HALL1_ROWS : HALL2_ROWS;
  const title = performances.find((p) => p.slug === slug)?.title ?? "";

  const sold = new Set<string>();
  bookings.filter((b) => b.performanceSlug === slug && b.date === date && b.time === time && b.status === "PAID").forEach((b) => {
    (b.seats ? b.seats.split(",") : []).forEach((raw) => sold.add(raw.trim().split(":")[0]));
  });
  const heldSeats = new Set(rows.filter((r) => r.id !== editingId).flatMap((r) => r.seats));
  const legend = [...new Map(gradeList.map((g) => [g.gradeName, g])).values()];
  const pickedPrice = kind === "초대권" ? 0 : picked.reduce((sum, seatId) => sum + (grades[seatId]?.price ?? 0), 0);

  function toggleSeat(seatId: string) {
    if (sold.has(seatId) || heldSeats.has(seatId)) return;
    setPicked(picked.includes(seatId) ? picked.filter((s) => s !== seatId) : [...picked, seatId]);
  }

function toRow(a: AssignmentResponse): AssignRow {
  return { ...a, seats: a.seats ? a.seats.split(",").map((s) => s.trim()) : [] };
}

function resetForm() {
  setAdding(false);
  setEditingId(null);
  setBuyer("");
  setPhone("");
  setPayMethod("무통장입금");
  setPayStatus("결제대기");
  setKind("전화예매");
  setPicked([]);
  setShowMap(false);
}

async function loadAssignments() {
  if (!slug || !date || !time) return;
  const data = await request<AssignmentResponse[]>(
    `/api/assignments?slug=${encodeURIComponent(slug)}&date=${encodeURIComponent(date)}&time=${encodeURIComponent(time)}`,
    "GET"
  );
  setRows(data.map(toRow));
  resetForm();
  setSearched(true);
}

function startAdd() {
  resetForm();
  setAdding(true);
}

function startEdit(row: AssignRow) {
  setEditingId(row.id);
  setBuyer(row.buyer);
  setPhone(row.phone);
  setPayMethod(row.payMethod);
  setPayStatus(row.payStatus);
  setKind(row.kind);
  setPicked(row.seats);
  setShowMap(false);
  setAdding(true);
}

function changeKind(value: string) {
  setKind(value);
  if (value === "초대권") {
    setPayMethod("해당없음");
    setPayStatus("해당없음");
  } else {
    if (payMethod === "해당없음") setPayMethod("무통장입금");
    if (payStatus === "해당없음") setPayStatus("결제대기");
  }
}

  async function saveRow() {
    if (!buyer || picked.length === 0) return;

    const body = {
      performanceSlug: slug,
      showDate: date,
      showTime: time,
      buyer,
      phone,
      seats: picked.join(","),
      price: pickedPrice,
      payMethod,
      payStatus,
      kind,
    };

    if (editingId) {
      const saved = await request<AssignmentResponse>(`/api/assignments/${editingId}`, "PUT", body);
      setRows(rows.map((r) => (r.id === editingId ? toRow(saved) : r)));
    } else {
      const saved = await request<AssignmentResponse>("/api/assignments", "POST", body);
      setRows([toRow(saved), ...rows]);
    }

    resetForm();
  }

  async function confirmDelete() {
    if (!deleteId) return;
    await request(`/api/assignments/${deleteId}`, "DELETE");
    setRows(rows.filter((r) => r.id !== deleteId));
    setDeleteId(null);
  }

  return (
    <div className="text-xs">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 p-4 text-sm">
        <select value={slug} onChange={(e) => { setSlug(e.target.value); setDate(""); setTime(""); }} className="rounded-full border border-slate-300 px-3 py-2">
          <option value="">공연 선택</option>
            {performances.filter((p) => p.endDate >= today).map((p) => (
              <option key={p.slug} value={p.slug}>{p.title}</option>
            ))}
            {!excludeEnded && <option disabled>--- 판매 종료 ---</option>}
            {!excludeEnded && performances.filter((p) => p.endDate < today).map((p) => (
              <option key={p.slug} value={p.slug}>{p.title}</option>
            ))}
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
      <button onClick={loadAssignments} disabled={!slug || !date || !time} className="ml-auto rounded-full bg-[#FF6B00] px-6 py-2 text-sm font-bold text-white disabled:bg-slate-300">조회</button>
      </div>

      {searched && (
        <>
          <div className="mt-6 flex items-center justify-between">
            <div className="flex gap-4 text-xs">
              {legend.map((g) => (
                <span key={g.gradeName} className="flex items-center gap-1">
                  <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: g.color }} />
                  {g.gradeName}
                </span>
              ))}
              <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full bg-slate-400" /> 예매 완료</span>
              <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full bg-purple-400" /> 배정 완료</span>
            </div>
            <button onClick={startAdd} className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white">+ 배정</button>
          </div>

          <div className="mt-3 overflow-x-auto">
            <div className="grid min-w-[1100px] grid-cols-[140px_100px_70px_80px_120px_110px_100px_100px_100px_90px_1fr] gap-3 border-b-2 border-black px-2 pb-2 font-bold whitespace-nowrap">
              <span>공연명</span><span>날짜</span><span>회차</span><span>주문자명</span><span>휴대폰번호</span><span>좌석</span><span>가격</span><span>결제방식</span><span>결제상태</span><span>종류</span><span></span>
            </div>

            {adding && (
              <div className="grid min-w-[1100px] grid-cols-[140px_100px_50px_80px_120px_130px_90px_100px_100px_100px_1fr] items-center gap-3 border-b border-slate-200 bg-orange-50 px-2 py-2 whitespace-nowrap">
                <span className="font-bold">{title}</span>
                <span>{date}</span>
                <span>{time}</span>
                <input value={buyer} onChange={(e) => setBuyer(e.target.value)} placeholder="주문자명" className="rounded-full border border-slate-300 px-3 py-1" />
                <input value={phone} onChange={(e) => setPhone(formatPhone(e.target.value))} placeholder="010-0000-0000" className="rounded-full border border-slate-300 px-3 py-1" />
                <span className="flex items-center gap-1">
                  <button onClick={() => setShowMap(!showMap)} className="rounded-full border border-slate-300 bg-white px-3 py-1 font-bold">선택</button>
                  <span>{picked.join(", ")}</span>
                </span>
                <span>{pickedPrice.toLocaleString()}원</span>
                <select value={payMethod} disabled={kind === "초대권"} onChange={(e) => setPayMethod(e.target.value)} className="rounded-full border border-slate-300 px-2 py-1 disabled:bg-slate-100 disabled:text-slate-400">
                  {kind === "초대권" && <option>해당없음</option>}
                  <option>무통장입금</option>
                  <option>현장결제</option>
                </select>
                <select value={payStatus} disabled={kind === "초대권"} onChange={(e) => setPayStatus(e.target.value)} className="rounded-full border border-slate-300 px-2 py-1 disabled:bg-slate-100 disabled:text-slate-400">
                  {kind === "초대권" && <option>해당없음</option>}
                  <option>결제대기</option>
                  <option>결제완료</option>
                </select>
                <select value={kind} onChange={(e) => changeKind(e.target.value)} className="rounded-full border border-slate-300 px-2 py-1">
                  <option>전화예매</option>
                  <option>전관</option>
                  <option>초대권</option>
                  <option>휠체어석</option>
                  <option>기타</option>
                </select>
                <span className="flex gap-1">
                  <button onClick={saveRow} disabled={!buyer || picked.length === 0} className="rounded-full bg-[#FF6B00] px-3 py-1 font-bold text-white disabled:bg-slate-300">
                    {editingId ? "수정 완료" : "추가"}
                  </button>
                  <button onClick={resetForm} className="rounded-full border border-slate-300 px-3 py-1 font-bold">취소</button>
                </span>
              </div>
            )}

            {rows.map((r) => (
              <div key={r.id} className="grid min-w-[1100px] grid-cols-[140px_100px_70px_80px_120px_110px_100px_100px_100px_90px_1fr] items-center gap-3 border-b border-slate-200 px-2 py-2 whitespace-nowrap">
                <span className="font-bold">{title}</span>
                <span>{date}</span>
                <span>{time}</span>
                <span>{r.buyer}</span>
                <span>{r.phone}</span>
                <span>{r.seats.join(", ")}</span>
                <span>{r.price.toLocaleString()}원</span>
                <span>{r.payMethod}</span>
                <span>{r.payStatus}</span>
                <span>{r.kind}</span>
                 <span className="flex gap-1">
               <button onClick={() => startEdit(r)} className="rounded-full border border-slate-300 px-3 py-1 font-bold">수정</button>
               <button onClick={() => setDeleteId(r.id)} className="rounded-full border border-red-300 px-3 py-1 font-bold text-red-500">삭제</button>
                </span>
              </div>
            ))}
          </div>

          {showMap && (
            <div className="mx-auto mt-8 max-w-3xl text-center">
              <div className="flex justify-center">
                <div className="space-y-2">
                  <p className="py-2 text-center text-sm font-bold">STAGE</p>
                  {ROWS.map(({ row, count }) => (
                    <div key={row}>
                      {hall === "1관" && row === "A" && <p className="py-1 text-center text-xs font-bold">1F</p>}
                      {hall === "1관" && row === "K" && <p className="py-1 text-center text-xs font-bold">2F</p>}
                      <div className="flex items-center justify-center gap-1">
                        <span className="w-6 font-bold">{row}</span>
                        {Array.from({ length: count }, (_, i) => {
                          const seatId = `${row}${i + 1}`;
                          const g = grades[seatId];
                          const isWheelchair = hall === "1관" && row === "I" && (i === 0 || i === 1 || i === 16 || i === 17);
                          const isSold = sold.has(seatId);
                          const isHeld = heldSeats.has(seatId);
                          const isPicked = picked.includes(seatId);
                          return (
                            <span key={seatId} className="flex items-center gap-1">
                              <button
                                onClick={() => toggleSeat(seatId)}
                                disabled={isSold || isHeld}
                                className={`h-6 w-6 rounded-full border-2 text-[10px] ${isPicked ? "ring-2 ring-[#FF6B00]" : ""}`}
                                style={{
                                  borderColor: isSold ? "#94A3B8" : isHeld ? "#C084FC" : g ? g.color : "#CBD5E1",
                                  backgroundColor: isSold
                                    ? "#E2E8F0"
                                    : isHeld
                                      ? "#F3E8FF"
                                      : isPicked && g
                                        ? g.color
                                        : g
                                          ? `${g.color}33`
                                          : isWheelchair
                                            ? "#BFDBFE"
                                            : "#F1F5F9",
                                }}
                                title={seatId}
                              >
                                {isWheelchair ? "♿" : ""}
                              </button>
                              {hall === "1관" && row !== "K" && row !== "L" && row !== "M" && i + 1 === Math.ceil(count / 2) && <span className="w-3" />}
                            </span>
                          );
                        })}
                        <span className="w-6 text-center font-bold">{row}</span>
                      </div>
                      {hall === "1관" && row === "J" && (
                        <div className="mt-1 flex justify-center gap-8 py-2 text-xs">
                          <span className="rounded border px-3 py-1">GATE 1</span>
                          <span className="w-32 rounded bg-slate-200 py-1 font-bold">CONSOLE</span>
                          <span className="rounded border px-3 py-1">GATE 2</span>
                        </div>
                      )}
                      {hall === "1관" && row === "M" && (
                        <div className="mt-1 flex justify-center gap-52 py-2 text-xs">
                          <span className="rounded border px-3 py-1">GATE 3</span>
                          <span className="rounded border px-3 py-1">GATE 4</span>
                        </div>
                      )}
                      {hall === "2관" && row === "C" && (
                        <div className="mt-1 flex items-center justify-between py-2 text-xs">
                          <span className="rounded border border-slate-300 bg-white px-3 py-2 font-bold">GATE 1</span>
                          <span className="text-slate-400">통로</span>
                          <span className="rounded border border-slate-300 bg-white px-3 py-2 font-bold">GATE 2</span>
                        </div>
                      )}
                    </div>
                  ))}
                  {hall === "2관" && (
                    <div className="flex items-center justify-center gap-1">
                      <span className="w-6 font-bold">K</span>
                      {["K1", "K2"].map((seatId) => (
                        <button key={seatId} onClick={() => toggleSeat(seatId)} disabled={sold.has(seatId) || heldSeats.has(seatId)} className={`h-6 w-6 rounded-full border-2 text-[10px] ${picked.includes(seatId) ? "ring-2 ring-[#FF6B00]" : ""}`}
                        style={{
                          borderColor: sold.has(seatId) ? "#94A3B8" : heldSeats.has(seatId) ? "#C084FC" : "#9CA3AF",
                          backgroundColor: sold.has(seatId)
                            ? "#E2E8F0"
                            : heldSeats.has(seatId)
                              ? "#F3E8FF"
                              : picked.includes(seatId)
                                ? "#9CA3AF"
                                : "#E5E7EB",
                        }}>♿</button>
                      ))}
                      <span className="mx-4 w-32 rounded bg-slate-200 py-1 text-center text-xs font-bold">CONSOLE</span>
                      {["K3", "K4"].map((seatId) => (
                        <button key={seatId} onClick={() => toggleSeat(seatId)} disabled={sold.has(seatId) || heldSeats.has(seatId)} className={`h-6 w-6 rounded-full border-2 text-[10px] ${picked.includes(seatId) ? "ring-2 ring-[#FF6B00]" : ""}`}
                        style={{
                          borderColor: sold.has(seatId) ? "#94A3B8" : heldSeats.has(seatId) ? "#C084FC" : "#9CA3AF",
                          backgroundColor: sold.has(seatId)
                            ? "#E2E8F0"
                            : heldSeats.has(seatId)
                              ? "#F3E8FF"
                              : picked.includes(seatId)
                                ? "#9CA3AF"
                                : "#E5E7EB",
                        }}>♿</button>
                      ))}
                      <span className="w-6 text-center font-bold">K</span>
                    </div>
                  )}
                </div>
              </div>
              <button onClick={() => setShowMap(false)} className="mt-6 rounded-full bg-[#FF6B00] px-6 py-2 text-sm font-bold text-white">좌석 선택 완료</button>
            </div>
          )}
          {deleteId && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
              <div className="w-80 rounded-lg bg-white p-6">
                <h3 className="text-lg font-bold">배정을 삭제할까요?</h3>
                <p className="mt-2 text-sm text-slate-600">삭제하면 좌석이 다시 풀립니다.</p>
                <div className="mt-4 flex justify-end gap-2">
                  <button onClick={() => setDeleteId(null)} className="rounded-full border border-slate-300 px-4 py-2 text-sm">취소</button>
                  <button onClick={confirmDelete} className="rounded-full bg-red-500 px-4 py-2 text-sm font-bold text-white">삭제하기</button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}