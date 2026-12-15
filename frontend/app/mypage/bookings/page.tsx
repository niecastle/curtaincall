"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { ticketNo } from "@/lib/ticketNo";

type Booking = {
  orderId: string;
  performanceTitle: string;
  date: string;
  time: string;
  seats: string;
  finalAmount: number;
  status: string;
  regDate: string;
};

type Tab = "upcoming" | "completed" | "cancelled";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tab, setTab] = useState<Tab>("upcoming");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (!stored) return;
      const u = JSON.parse(stored);
      if (!u) return;
      fetch(`/api/bookings?userId=${u.id}`)
        .then((res) => res.json())
        .then((data) => setBookings(Array.isArray(data) ? data : []))
        .catch(() => {});
    } catch {
      setBookings([]);
    }
  }, []);

  const today = new Date().toLocaleDateString("en-CA");

  const upcoming = bookings
    .filter((b) => b.status === "PAID" && b.date >= today)
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

  const completed = bookings
    .filter((b) => b.status === "PAID" && b.date < today)
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));

  const cancelled = bookings
    .filter((b) => b.status === "CANCELLED")
    .sort((a, b) => b.regDate.localeCompare(a.regDate));

  const lists: Record<Tab, Booking[]> = {
    upcoming,
    completed,
    cancelled,
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: "upcoming", label: "관람예정" },
    { key: "completed", label: "관람완료" },
    { key: "cancelled", label: "예매취소" },
  ];

  const dday = (date: string) => {
    const diff = Math.ceil(
      (new Date(`${date}T00:00:00`).getTime() -
        new Date(`${today}T00:00:00`).getTime()) /
        86400000
    );
    if (diff === 0) return "D-Day";
    return diff > 0 ? `D-${diff}` : `D+${Math.abs(diff)}`;
  };

  const current = lists[tab];

  return (
    <main className="flex w-full gap-16 px-24 py-10">
      <Sidebar />
      <div className="max-w-3xl flex-1">
        <h1 className="text-2xl font-bold">나의 예매내역</h1>

        <div className="mt-6 flex gap-2 border-b border-slate-200">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 text-sm font-bold ${
                tab === t.key
                  ? "border-b-2 border-[#FF6B00] text-[#FF6B00]"
                  : "text-slate-500"
              }`}
            >
              {t.label} ({lists[t.key].length})
            </button>
          ))}
        </div>

        {current.length === 0 ? (
          <p className="mt-6 text-sm text-slate-500">예매 내역이 없습니다.</p>
        ) : (
          <div className="mt-6 space-y-4">
            {current.map((b) => (
              <div key={b.orderId} className="rounded-2xl border border-slate-200 p-6">
                <div className="flex items-center justify-between">
                  <p className="text-lg font-bold">
                    {b.performanceTitle}{" "}
                    {tab === "upcoming" && (
                      <span className="rounded-full border-2 bg-[#FF6B00] px-2 py-1 text-sm text-white">
                        {dday(b.date)}
                      </span>
                    )}
                  </p>
                </div>
                <p className="mt-2 text-sm">관람 일시 | {b.date} · {b.time}</p>
                <p className="mt-1 text-sm">결제 일시 | {b.regDate?.slice(0, 10)}</p>
                <div className="mt-4 space-y-2">
                  {b.seats.split(",").map((s) => (
                    <div key={s} className="flex items-center gap-3">
                      <span className="rounded-full border border-black/20 px-3 py-1 text-sm">
                        {s.split(":")[0]}
                        {s.split(":")[1] && ` ${s.split(":")[1]}석`}
                      </span>
                      <span className="text-sm text-slate-500">
                        {ticketNo(b.orderId, s)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-end gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      tab === "cancelled"
                        ? "bg-slate-200 text-slate-600"
                        : "bg-[#FF6B00] text-black"
                    }`}
                  >
                    {tab === "upcoming" && "예매 완료"}
                    {tab === "completed" && "관람 완료"}
                    {tab === "cancelled" && "예매 취소"}
                  </span>
                  <p className="text-sm font-bold">{b.finalAmount?.toLocaleString()}원</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}