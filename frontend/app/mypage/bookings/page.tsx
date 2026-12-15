"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";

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

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);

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

  const paidBookings = bookings.filter((b) => b.status === "PAID");

  return (
    <main className="flex w-full gap-16 px-24 py-10">
      <Sidebar />
      <div className="max-w-3xl flex-1">
        <h1 className="text-2xl font-bold">나의 예매내역</h1>
        {paidBookings.length === 0 ? (
          <p className="mt-6 text-sm text-slate-500">예매 내역이 없습니다.</p>
        ) : (
          <div className="mt-6 space-y-4">
            {paidBookings.map((b) => (
              <div key={b.orderId} className="rounded-2xl border border-slate-200 p-6">
                <div className="flex items-center justify-between">
                  <p className="text-lg font-bold">
                    {b.performanceTitle}{" "}
                    <span className="text-sm rounded-full border-2 bg-[#FF6B00] px-2 py-1 text-white">
                      D-{Math.ceil((new Date(b.date).getTime() - new Date().getTime()) / 86400000)}
                    </span>
                  </p>
                </div>
                <p className="mt-2 text-sm">관람 일시 | {b.date} · {b.time}</p>
                <p className="mt-1 text-sm">결제 일시 | {b.regDate?.slice(0, 10)}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {b.seats.split(",").map((s) => (
                    <span key={s} className="rounded-full border border-black/20 px-3 py-1 text-sm">
                      {s.split(":")[0]}
                    </span>
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-end gap-2">
                  <span className="rounded-full bg-[#FF6B00] px-3 py-1 text-xs font-bold text-black">예매 완료</span>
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