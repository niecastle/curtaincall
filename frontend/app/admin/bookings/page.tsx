"use client";

import { useEffect, useState } from "react";
import { request } from "@/lib/request";
import Sidebar from "@/components/Sidebar";

type Booking = { id: number; orderId: string; userId?: number; performanceTitle: string; date: string; time: string; seats: string; totalAmount: number; finalAmount: number; status: string };

export default function AdminBookingsPage() {
    const [isAdmin, setIsAdmin] = useState(false);
    const [bookings, setBookings] = useState<Booking[]>([]);


    useEffect(() => {
        const user = JSON.parse(localStorage.getItem("user") ?? "null");
        if (user?.username !== "admin") return;
        setIsAdmin(true);
        request<Booking[]>("/api/bookings/all", "GET")
            .then((data) => setBookings([...data].sort((a, b) => b.id - a.id)))
            .catch(() => setBookings([]));
    }, []);

    if (!isAdmin) return <main className="mx-auto max-w-7xl px-4 py-10">관리자만 볼 수 있는 페이지입니다.</main>;

    return (
        <main className="mx-auto flex w-full max-w-7xl gap-16 px-4 py-10">
            <Sidebar />
            <div className="flex-1">
                <h1 className="mb-4 text-2xl font-bold">예매 내역 관리</h1>
                <div className="space-y-2">
                    <div className="mb-2 flex items-center gap-4 rounded-2xl border-2 border-[#FF6B00] p-4 text-sm font-bold">
                        <span className="w-80 shrink-0">주문번호</span>
                        <span className="w-32 shrink-0">공연</span>
                        <span className="w-24 shrink-0">날짜</span>
                        <span className="w-16 shrink-0">회차</span>
                        <span className="flex-1">좌석</span>
                        <span className="w-24 shrink-0">금액</span>
                        <span className="w-20 shrink-0">상태</span>
                    </div>
                    {bookings.map((b) => (
                        <div key={b.orderId} className={`flex items-center gap-4 rounded-2xl p-4 text-sm ${b.status === "PAID" ? "bg-green-100" : "bg-slate-100"}`}>
                            <span className="w-80 shrink-0 font-bold">{b.orderId}</span>
                            <span className="w-32 shrink-0">{b.performanceTitle}</span>
                            <span className="w-24 shrink-0">{b.date}</span>
                            <span className="w-16 shrink-0">{b.time}</span>
                            <span className="flex-1">{b.seats}</span>
                            <span className="w-24 shrink-0">{b.finalAmount.toLocaleString()}원</span>
                            <span className="w-20 shrink-0 font-bold">{b.status === "PAID" ? "결제완료" : "결제대기"}</span>
                        </div>
                    ))}
                </div>
            </div>
        </main>
    );
}