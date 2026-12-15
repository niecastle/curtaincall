"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { request } from "@/lib/request";

type Booking = { status: string; finalAmount: number; regDate: string; performanceTitle: string };
type Inquiry = { answerCount: number };
type User = { id: number };

export default function AdminDashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [unanswered, setUnanswered] = useState(0);
  const [members, setMembers] = useState(0);

  useEffect(() => {
    request<Booking[]>("/api/bookings/all", "GET").then(setBookings).catch(() => {});
    request<{ dtoList: Inquiry[] }>("/api/inquiries", "GET").then((res) => {
      setUnanswered(res.dtoList.filter((p) => (p.answerCount ?? 0) === 0).length);
    }).catch(() => {});
    request<User[]>("/api/auth/users", "GET").then((list) => setMembers(list.length)).catch(() => {});
  }, []);

  const paid = bookings.filter((b) => b.status === "PAID");
  const today = new Date().toISOString().slice(0, 10);
  const todaySales = paid.filter((b) => (b.regDate ?? "").slice(0, 10) === today).reduce((n, b) => n + b.finalAmount, 0);
  const totalSales = paid.reduce((n, b) => n + b.finalAmount, 0);

  const cards = [
    { label: "오늘 매출", value: `${todaySales.toLocaleString()}원`, href: "/admin/stats/sales" },
    { label: "총 매출", value: `${totalSales.toLocaleString()}원`, href: "/admin/stats/sales" },
    { label: "미답변 문의", value: `${unanswered}건`, href: "/admin/inquiries" },
    { label: "회원 수", value: `${members}명`, href: "/admin/members" },
  ];

  const year = String(new Date().getFullYear());
  const byMonth = Array.from({ length: 12 }, (_, i) => {
    const month = `${year}-${String(i + 1).padStart(2, "0")}`;
    const amount = paid.filter((b) => (b.regDate ?? "").startsWith(month)).reduce((n, b) => n + b.finalAmount, 0);
    return [`${i + 1}월`, amount] as const;
  });
  const monthMax = Math.max(100000, ...byMonth.map(([, n]) => n));

  const byPerformance = [...paid.reduce((m, b) => {
    m.set(b.performanceTitle, (m.get(b.performanceTitle) ?? 0) + b.finalAmount);
    return m;
  }, new Map<string, number>())].sort((a, b) => b[1] - a[1]);
  const performanceMax = Math.max(100000, ...byPerformance.map(([, n]) => n));

  return (
    <div>
      <h1 className="text-2xl font-bold">대시보드</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} href={card.href} className="rounded-2xl border border-slate-200 p-6 transition hover:border-[#FF6B00] hover:bg-orange-50">
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="mt-2 text-2xl font-bold">{card.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 p-4">
          <p className="text-sm font-bold">{year}년 월별 매출</p>
          <div className="mt-4 flex items-end gap-1" style={{ height: 180 }}>
            {byMonth.map(([label, n]) => (
              <div key={label} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-[8px] font-bold">{n ? `${n.toLocaleString()}원` : ""}</span>
                <div className="w-full rounded-t bg-[#FF6B00]" style={{ height: `${(n / monthMax) * 130}px` }} />
                <span className="text-[10px]">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 p-4">
          <p className="text-sm font-bold">공연별 매출</p>
          <div className="mt-4 space-y-3">
            {byPerformance.map(([title, n]) => (
              <div key={title}>
                <div className="flex justify-between text-xs font-bold">
                  <span>{title}</span>
                  <span>{n.toLocaleString()}원</span>
                </div>
                <div className="mt-1 h-3 rounded-full bg-slate-100">
                  <div className="h-3 rounded-full bg-[#FF6B00]" style={{ width: `${(n / performanceMax) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}