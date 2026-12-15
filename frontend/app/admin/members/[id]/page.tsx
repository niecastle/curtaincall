"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { request } from "@/lib/request";
import { ticketNo } from "@/lib/ticketNo";

type User = { id: number; username: string; name: string; phone: string; email: string; regDate: string; birthDate?: string; gender?: string; role?: string };
type Booking = { id: number; orderId: string; performanceSlug: string; performanceTitle: string; date: string; time: string; seats: string; finalAmount: number; status: string; regDate: string; username?: string; userName?: string; user?: { username?: string; name?: string } };
type Performance = { slug: string; title: string; kind: string };

export default function AdminMemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [performances, setPerformances] = useState<Performance[]>([]);
  const [sortKey, setSortKey] = useState<"saleDate" | "viewDate">("saleDate");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  useEffect(() => { params.then((p) => setId(p.id)); }, [params]);
  useEffect(() => {
    request<User[]>("/api/auth/users", "GET").then(setUsers).catch(() => {});
    request<Booking[]>("/api/bookings/all", "GET").then(setBookings).catch(() => {});
    request<Performance[]>("/api/performances", "GET").then(setPerformances).catch(() => {});
  }, []);

  const user = users.find((u) => String(u.id) === id);
  const mine = bookings.filter((b) => (b.username ?? b.user?.username) === user?.username);
  const paid = mine.filter((b) => b.status === "PAID");
  const amount = paid.reduce((n, b) => n + b.finalAmount, 0);
  const grade = amount >= 300000 ? "골드" : amount >= 200000 ? "실버" : "브론즈";

  const sorted = [...mine].sort((a, b) => {
    const av = sortKey === "saleDate" ? a.regDate : `${a.date} ${a.time}`;
    const bv = sortKey === "saleDate" ? b.regDate : `${b.date} ${b.time}`;
    return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
  });

  const toggleSort = (key: typeof sortKey) => {
    if (sortKey === key) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("desc"); }
  };

  const kindOf = (slug: string) => performances.find((p) => p.slug === slug)?.kind ?? "";
  const kindGroups = ["연극", "뮤지컬", "클래식", "콘서트"].map((label) => [label, paid.filter((b) => kindOf(b.performanceSlug) === label).length] as const);
  const kindMax = Math.max(1, ...kindGroups.map(([, n]) => n));

    const [year, setYear] = useState("2026");
    const years = ["2023", "2024", "2025", "2026", "2027"];
    const byMonth = Array.from({ length: 12 }, (_, i) => {
    const month = `${year}-${String(i + 1).padStart(2, "0")}`;
    const amount = paid.filter((b) => (b.regDate ?? "").startsWith(month)).reduce((n, b) => n + b.finalAmount, 0);
    return [`${i + 1}월`, amount] as const;
    });
    const monthMax = Math.max(100000, ...byMonth.map(([, n]) => n));

  const gradeGroups = ["R", "S", "A", "미판매석"].map((label) => [label, paid.reduce((n, b) => n + (b.seats ? b.seats.split(",").filter((s) => s.trim().endsWith(`:${label}`)).length : 0), 0)] as const);
  const gradeTotal = gradeGroups.reduce((n, [, v]) => n + v, 0);
  const gradeColors = ["#38BDF8", "#F472B6", "#A3E635", "#9CA3AF"];
  let gradeStart = 0;
  const gradeDonut = gradeGroups.map(([, n], i) => {
    const deg = gradeTotal ? (n / gradeTotal) * 360 : 0;
    const part = `${gradeColors[i]} ${gradeStart}deg ${gradeStart + deg}deg`;
    gradeStart += deg;
    return part;
  }).join(", ");

  const weekdayGroups = ["일", "월", "화", "수", "목", "금", "토"].map((label, i) => [label, paid.filter((b) => new Date(b.date).getDay() === i).length] as const);
  const weekdayMax = Math.max(1, ...weekdayGroups.map(([, n]) => n));

  const me = JSON.parse(localStorage.getItem("user") ?? "null");
  const isAdmin = me?.role === "ADMIN";

  async function changeRole(role: string) {
    await request(`/api/auth/users/${user?.id}/role`, "PUT", { role });
    location.reload();
  }

  if (!user) return <div className="text-sm">회원 정보를 불러오는 중입니다.</div>;

  return (
    <div>
      <Link href="/admin/members" className="text-sm text-slate-500">← 목록으로</Link>
      <div className="mt-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">회원 상세</h1>
          {isAdmin && user.role !== "ADMIN" && (
            user.role === "MANAGER" ? (
              <button onClick={() => changeRole("USER")} className="rounded-full border border-slate-300 px-3 py-1 text-xs">관리자 해제</button>
            ) : (
              <button onClick={() => changeRole("MANAGER")} className="rounded-full border border-slate-300 px-3 py-1 text-xs">관리자 지정</button>
            )
          )}
      </div>

      <div className="mt-6 overflow-x-auto text-xs">
        <div className="grid min-w-[1100px] grid-cols-[1fr_200px_100px_120px_150px_150px_130px_80px] gap-3 border-b-2 border-black px-2 pb-2 font-bold whitespace-nowrap">
          <span>이름</span><span>아이디</span><span>성별</span><span>생년월일</span><span>전화번호</span><span>이메일</span><span>가입일</span><span>등급</span>
        </div>
        <div className="grid min-w-[1100px] grid-cols-[1fr_200px_100px_120px_150px_150px_130px_80px] gap-3 border-b border-slate-200 px-2 py-3 whitespace-nowrap">
          <span className="flex items-center gap-2 font-bold">
            {user.name}
            {user.role === "ADMIN" && <span className="rounded-full border border-orange-300 bg-orange-100 px-2 py-0.5 text-xs font-normal">최고 관리자</span>}
            {user.role === "MANAGER" && <span className="rounded-full border border-orange-300 bg-orange-100 px-2 py-0.5 text-xs font-normal">관리자</span>}
          </span>
          <span className="max-w-36 truncate">{user.username}</span>
          <span>{user.gender ?? ""}</span>
          <span>{user.birthDate ?? ""}</span>
          <span>{user.phone}</span>
          <span className="truncate">{user.email}</span>
          <span>{user.regDate?.slice(0, 10)}</span>
          <span className="font-bold">{grade}</span>
        </div>
      </div>

      <h2 className="mt-10 text-lg font-bold">예매 내역</h2>
      <div className="mt-4 overflow-x-auto text-xs">
        <div className="grid min-w-[1100px] grid-cols-[140px_110px_160px_160px_1fr_140px_80px_100px] gap-3 border-b-2 border-black px-2 pb-2 font-bold whitespace-nowrap">
          <span>대표티켓번호</span>
          <span>결제상태</span>
          <button onClick={() => toggleSort("saleDate")} className="text-left font-bold">판매일 {sortKey === "saleDate" ? (sortDir === "desc" ? "▼" : "▲") : ""}</button>
          <button onClick={() => toggleSort("viewDate")} className="text-left font-bold">관람일시 {sortKey === "viewDate" ? (sortDir === "desc" ? "▼" : "▲") : ""}</button>
          <span>공연명</span><span>좌석</span><span>총매수</span><span>금액</span>
        </div>
        {sorted.map((b) => (
          <div key={b.id} className="grid min-w-[1100px] grid-cols-[140px_110px_160px_160px_1fr_140px_80px_100px] gap-3 border-b border-slate-200 px-2 py-3 whitespace-nowrap">
            <span>{ticketNo(b.orderId, (b.seats ?? "").split(",")[0] ?? "")}</span>
            <span>{b.status === "PAID" ? "결제 완료" : b.status === "CANCELLED" ? "취소" : "결제 대기"}</span>
            <span>{(b.regDate ?? "").slice(0, 16).replace("T", " ")}</span>
            <span>{b.date} {b.time}</span>
            <span className="font-bold">{b.performanceTitle}</span>
            <span>{b.seats}</span>
            <span>{b.seats ? b.seats.split(",").length : 0}매</span>
            <span>{b.finalAmount.toLocaleString()}원</span>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 p-4">
          <p className="text-sm font-bold">공연 종류별 예매 횟수</p>
          <div className="mt-4 flex items-end gap-2" style={{ height: 160 }}>
            {kindGroups.map(([label, n]) => (
              <div key={label} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-xs font-bold">{n}회</span>
                <div className="w-full rounded-t bg-[#FF6B00]" style={{ height: `${(n / kindMax) * 110}px` }} />
                <span className="text-[10px] font-bold text-black">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center gap-2">
                <p className="text-sm font-bold">월별 결제 금액</p>
                <select value={year} onChange={(e) => setYear(e.target.value)} className="rounded-full border border-slate-300 px-3 py-1 text-xs">
                {years.map((y) => <option key={y} value={y}>{y}년</option>)}
                </select>
            </div>
            <div className="mt-4 flex">
                <div className="flex w-16 shrink-0 flex-col justify-between pb-5 text-right text-[10px] font-normal text-black">
                <span></span>
                </div>
                <div className="flex-1">
                <svg viewBox="0 0 300 140" className="w-full">
                    <line x1="10" y1="10" x2="10" y2="120" stroke="#CBD5E1" />
                    <line x1="10" y1="120" x2="290" y2="120" stroke="#CBD5E1" />
                    <polyline fill="none" stroke="#FF6B00" strokeWidth="2" points={byMonth.map(([, n], i) => `${(i / 11) * 280 + 10},${120 - (n / monthMax) * 100}`).join(" ")} />
                    {byMonth.map(([m, n], i) => {
                    const x = (i / 11) * 280 + 10;
                    const y = 120 - (n / monthMax) * 100;
                    return (
                        <g key={m}>
                        <circle cx={x} cy={y} r="3" fill="#FF6B00" />
                        {n > 0 && <text x={x} y={y - 8} textAnchor="middle" fontSize="8" fontWeight="bold" fill="black">{n.toLocaleString()}원</text>}
                        </g>
                    );
                    })}
                </svg>
                <div className="mt-1 flex justify-between text-[10px] font-normal text-black">
                    {byMonth.map(([m]) => <span key={m}>{m}</span>)}
                </div>
                </div>
            </div>
            </div>

        <div className="flex flex-col rounded-2xl border border-slate-200 p-4">
          <p className="text-sm font-bold">좌석 등급 비율</p>
          <div className="flex flex-1 items-center justify-center gap-6">
            <div className="flex h-36 w-36 items-center justify-center rounded-full" style={{ background: gradeTotal ? `conic-gradient(${gradeDonut})` : "#E2E8F0" }}>
              <div className="h-20 w-20 rounded-full bg-white" />
            </div>
            <div className="space-y-2 text-xs font-bold">
              {gradeGroups.map(([label, n], i) => (
                <p key={label} className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ background: gradeColors[i] }} />
                  {label} {n}석 · {gradeTotal ? Math.round((n / gradeTotal) * 100) : 0}%
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 p-4">
          <p className="text-sm font-bold">요일별 관람 횟수</p>
          <div className="mt-4 flex items-end gap-2" style={{ height: 160 }}>
            {weekdayGroups.map(([label, n]) => (
              <div key={label} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-xs font-bold">{n}회</span>
                <div className="w-full rounded-t bg-[#FF6B00]" style={{ height: `${(n / weekdayMax) * 110}px` }} />
                <span className="text-[10px] font-bold text-black">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}