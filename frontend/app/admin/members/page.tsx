"use client";

import { useEffect, useState } from "react";
import { request } from "@/lib/request";
import Link from "next/link";

type User = { id: number; username: string; name: string; phone: string; email: string; regDate: string; birthDate?: string; gender?: string; role?: string };
type Booking = { id: number; finalAmount: number; status: string; username?: string; user?: { username?: string } };

export default function AdminMembersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [keyword, setKeyword] = useState("");
  const [appliedKeyword, setAppliedKeyword] = useState("");
  const [sortKey, setSortKey] = useState<"name" | "regDate" | "grade">("regDate");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const toggleSort = (key: typeof sortKey) => {
    if (sortKey === key) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  useEffect(() => {
    request<User[]>("/api/auth/users", "GET").then(setUsers).catch(() => setUsers([]));
    request<Booking[]>("/api/bookings/all", "GET").then(setBookings).catch(() => setBookings([]));
  }, []);

  const amountOf = (username: string) => bookings
    .filter((b) => b.status === "PAID" && (b.username ?? b.user?.username) === username)
    .reduce((n, b) => n + b.finalAmount, 0);

  const gradeOf = (amount: number) => amount >= 300000 ? "골드" : amount >= 200000 ? "실버" : amount >= 100000 ? "실버" : "브론즈";

  const filtered = users.filter((u) => !appliedKeyword || u.name.includes(appliedKeyword) || u.username.includes(appliedKeyword));

  const male = users.filter((u) => u.gender === "남").length;
  const female = users.filter((u) => u.gender === "여").length;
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
    const n = users.filter((u) => {
      const age = ageOf(u.birthDate);
      return i < 4 ? age >= (i + 1) * 10 && age < (i + 2) * 10 : age >= 50;
    }).length;
    return [label, n] as const;
  });
  const ageMax = Math.max(1, ...ageGroups.map(([, n]) => n));

  const byRegDate = [...users.reduce((m, u) => {
    const d = (u.regDate ?? "").slice(0, 10);
    m.set(d, (m.get(d) ?? 0) + 1);
    return m;
  }, new Map<string, number>())].sort((a, b) => a[0].localeCompare(b[0]));
  const regMax = Math.max(1, ...byRegDate.map(([, n]) => n));

  const gradeGroups = ["골드", "실버", "브론즈"].map((label) => [label, users.filter((u) => gradeOf(amountOf(u.username)) === label).length] as const);
  const gradeColors = ["#38BDF8", "#F472B6", "#A3E635"];
  let gradeStart = 0;
  const gradeDonut = gradeGroups.map(([, n], i) => {
    const deg = users.length ? (n / users.length) * 360 : 0;
    const part = `${gradeColors[i]} ${gradeStart}deg ${gradeStart + deg}deg`;
    gradeStart += deg;
    return part;
  }).join(", ");

  return (
    <div>
      <h1 className="text-2xl font-bold">회원 관리</h1>
      <div className="mt-4 flex justify-end gap-2 text-sm">
        <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="이름, 아이디 검색" className="rounded-full border border-slate-300 px-4 py-2" />
        <button onClick={() => setAppliedKeyword(keyword)} className="rounded-full bg-[#FF6B00] px-4 py-2 font-bold text-white">검색</button>
      </div>

      <div className="mt-6 overflow-x-auto text-xs">
        <div className="grid min-w-[1100px] grid-cols-[1fr_200px_100px_120px_150px_150px_130px_80px] gap-3 border-b-2 border-black px-2 pb-2 font-bold whitespace-nowrap">
          <span>이름</span><span>아이디</span><span>성별</span><span>생년월일</span><span>전화번호</span><span>이메일</span><span>가입일</span><span>등급</span>
        </div>
        {filtered.map((u) => {
          const amount = amountOf(u.username);
          return (
            <Link key={u.id} href={`/admin/members/${u.id}`} className="grid min-w-[1100px] grid-cols-[1fr_200px_100px_120px_150px_150px_130px_80px] gap-3 border-b border-slate-200 px-2 py-3 whitespace-nowrap transition hover:bg-orange-50 hover:shadow">
              <span className="flex items-center gap-2 font-bold">
                {u.name}
                {u.role === "ADMIN" && <span className="rounded-full border border-orange-300 bg-orange-100 px-2 py-0.5 text-xs font-normal">최고 관리자</span>}
                {u.role === "MANAGER" && <span className="rounded-full border border-orange-300 bg-orange-100 px-2 py-0.5 text-xs font-normal">관리자</span>}
              </span>
              <span className="max-w-36 truncate">{u.username}</span>
              <span>{u.gender ?? ""}</span>
              <span>{u.birthDate ?? ""}</span>
              <span>{u.phone}</span>
              <span className="truncate">{u.email}</span>
              <span>{u.regDate?.slice(0, 10)}</span>
              <span className="font-bold">{gradeOf(amount)}</span>
            </Link>
          );
        })}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">

          <div className="flex flex-col rounded-2xl border border-slate-200 p-4">
            <p className="text-sm font-bold">성별 비율</p>
            <div className="flex flex-1 items-center justify-center gap-6">
              <div className="flex h-36 w-36 items-center justify-center rounded-full" style={{ background: male + female ? `conic-gradient(#38BDF8 0deg ${genderRate}deg, #F472B6 ${genderRate}deg 360deg)` : "#E2E8F0" }}>
                <div className="h-20 w-20 rounded-full bg-white" />
              </div>
              <div className="space-y-2 text-xs font-bold">
                <p className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-[#38BDF8]" />남 {male}명 · {male + female ? Math.round((male / (male + female)) * 100) : 0}%</p>
                <p className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-[#F472B6]" />여 {female}명 · {male + female ? Math.round((female / (male + female)) * 100) : 0}%</p>
                <p className="text-right">총 {users.length}명</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-4">
            <p className="text-sm font-bold">나이대별 회원 수</p>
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

          <div className="rounded-2xl border border-slate-200 p-4">
            <p className="text-sm font-bold">가입일별 가입자 수</p>
            <div className="mt-4 flex">
              <div className="flex-1">
                <svg viewBox="0 0 300 140" className="w-full">
                  <line x1="10" y1="10" x2="10" y2="120" stroke="#CBD5E1" />
                  <line x1="10" y1="120" x2="290" y2="120" stroke="#CBD5E1" />
                  <polyline fill="none" stroke="#FF6B00" strokeWidth="2" points={byRegDate.map(([, n], i) => `${byRegDate.length > 1 ? (i / (byRegDate.length - 1)) * 280 + 10 : 150},${120 - (n / regMax) * 100}`).join(" ")} />
                  {byRegDate.map(([d, n], i) => {
                    const x = byRegDate.length > 1 ? (i / (byRegDate.length - 1)) * 280 + 10 : 150;
                    const y = 120 - (n / regMax) * 100;
                    return (
                      <g key={d}>
                        <circle cx={x} cy={y} r="3" fill="#FF6B00" />
                        <text x={x} y={y - 8} textAnchor="middle" fontSize="8" fill="black">{n}</text>
                      </g>
                    );
                  })}
                </svg>
                <div className="flex justify-between text-[12px] text-black">
                  {byRegDate.map(([d]) => <span key={d}>{d.slice(5)}</span>)}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col rounded-2xl border border-slate-200 p-4">
            <p className="text-sm font-bold">등급 비율</p>
            <div className="flex flex-1 items-center justify-center gap-6">
              <div className="flex h-36 w-36 items-center justify-center rounded-full" style={{ background: `conic-gradient(${gradeDonut})` }}>
                <div className="h-20 w-20 rounded-full bg-white" />
              </div>
              <div className="space-y-2 text-xs font-bold">
                {gradeGroups.map(([label, n], i) => (
                  <p key={label} className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full" style={{ background: gradeColors[i] }} />
                    {label} {n}명 · {users.length ? Math.round((n / users.length) * 100) : 0}%
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}