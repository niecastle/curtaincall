"use client";

import { use, useEffect, useState } from "react";
import { request } from "@/lib/request";
import Link from "next/link";

type Showtime = { id: number; showDate: string; showTime: string; status: string };
type CastRole = { id: number; roleName: string };
type CastActor = { id: number; actorName: string };
type ShowtimeCast = { roleName: string; actorName: string };

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export default function AdminSchedulePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [list, setList] = useState<Showtime[]>([]);
  const [roles, setRoles] = useState<CastRole[]>([]);
  const [actors, setActors] = useState<Record<number, CastActor[]>>({});
  const [casts, setCasts] = useState<Record<number, ShowtimeCast[]>>({});
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const me = JSON.parse(localStorage.getItem("user") ?? "null");
  const isAdmin = me?.role === "ADMIN";

  async function load() {
    const data = await request<Showtime[]>(`/api/performances/${slug}/showtimes`, "GET");
    setList(data);
    const r = await request<CastRole[]>(`/api/performances/${slug}/showtimes/roles`, "GET");
    setRoles(r);
    const p = await request<{ startDate: string; endDate: string }>(`/api/performances/${slug}`, "GET");
    setStartDate(p.startDate);
    setEndDate(p.endDate);

    const map: Record<number, CastActor[]> = {};
    for (const role of r) {
      map[role.id] = await request<CastActor[]>(`/api/performances/${slug}/showtimes/roles/${role.id}/actors`, "GET");
    }
    setActors(map);

    const castMap: Record<number, ShowtimeCast[]> = {};
    for (const s of data) {
      castMap[s.id] = await request<ShowtimeCast[]>(`/api/performances/${slug}/showtimes/${s.id}/casts`, "GET");
    }
    setCasts(castMap);
  }

  useEffect(() => { load().catch(() => {}); }, [slug]);

  function getActor(showtimeId: number, roleName: string) {
    return casts[showtimeId]?.find((c) => c.roleName === roleName)?.actorName ?? "";
  }

  async function changeCast(showtimeId: number, roleName: string, actorName: string) {
    if (!isAdmin) return;
    const saved = casts[showtimeId] ?? [];
    const next = saved.filter((c) => c.roleName !== roleName);
    if (actorName) next.push({ roleName, actorName });
    setCasts({ ...casts, [showtimeId]: next });
    await request(`/api/performances/${slug}/showtimes/${showtimeId}/casts`, "PUT", next);
  }

  function allDates() {
    const dates: string[] = [];
    if (!startDate || !endDate) return dates;
    const current = new Date(startDate);
    const end = new Date(endDate);
    while (current <= end) {
      dates.push(current.toISOString().slice(0, 10));
      current.setDate(current.getDate() + 1);
    }
    return dates;
  }

  async function confirmDelete() {
    if (!isAdmin || deleteId == null) return;
    await request(`/api/performances/${slug}/showtimes/${deleteId}`, "DELETE");
    setDeleteId(null);
    load();
  }

  return (
    <main>
      <div>
        <div className="mb-8">
          <Link href={`/admin/performances/${slug}`} className="text-sm text-slate-500">← 목록으로</Link>
        </div>

        <div className="mt-4 flex items-end justify-between">
          <div className="mt-4 mb-2">
            <h1 className="text-2xl font-bold">회차 목록</h1>
            <p className="mt-2 text-sm text-slate-500">
              {isAdmin
                ? "별도의 저장 버튼은 없습니다. 선택하면 바로 저장되며, 페이지를 나가도 유지됩니다."
                : "회차와 캐스트를 확인할 수 있습니다."}
            </p>
          </div>

          {isAdmin && (
            <div className="mt-4 flex justify-end">
              <button onClick={() => setShowAdd(true)} className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white">+ 회차 추가</button>
            </div>
          )}
        </div>

        <div className="mt-6 grid grid-cols-[60px_160px_60px_100px_1fr_200px] gap-3 border-b-2 border-black pb-2 text-sm font-bold">
          <span>전체</span><span>날짜</span><span>회차</span><span>시간</span><span>캐스트</span><span>상태</span>
        </div>

        {allDates().map((date) => {
          const dayShows = list.filter((x) => x.showDate === date);
          const weekday = WEEKDAYS[new Date(date).getDay()];

          if (dayShows.length === 0) {
            return (
              <div key={date} className="grid grid-cols-[60px_160px_60px_100px_1fr_200px] items-center gap-3 border-b border-slate-200 bg-slate-50 py-2 text-sm text-slate-400">
                <span>-</span><span>{date} ({weekday})</span><span>-</span><span>-</span><span>공연없음</span><span>-</span>
              </div>
            );
          }

          return dayShows.map((s, i) => {
            const today = new Date().toLocaleDateString("en-CA");
            const isPast = s.showDate < today;
            const num = i + 1;
            const globalIdx = list.findIndex((x) => x.id === s.id) + 1;

            return (
              <div key={s.id} className={`grid grid-cols-[60px_160px_60px_100px_1fr_200px] items-center gap-3 border-b border-slate-200 py-2 text-sm ${isPast ? "bg-slate-50 text-slate-400" : ""}`}>
                <span>{globalIdx}</span>
                {i === 0 ? <span>{date} ({weekday})</span> : <span />}
                <span>{num}회차</span>
                <span>{s.showTime}</span>

                <span className="flex flex-wrap items-center gap-2">
                  {roles.map((r) => (
                    <label key={r.id} className="flex items-center gap-1 whitespace-nowrap text-xs">
                      {r.roleName}
                      <select
                        disabled={isPast || !isAdmin}
                        className="rounded-full border border-slate-300 px-2 py-1 text-xs disabled:bg-slate-100 disabled:text-slate-500"
                        value={getActor(s.id, r.roleName)}
                        onChange={(e) => changeCast(s.id, r.roleName, e.target.value)}
                      >
                        <option value="">선택</option>
                        {(actors[r.id] ?? []).map((a, j) => (
                          <option key={j} value={a.actorName}>{a.actorName}</option>
                        ))}
                      </select>
                    </label>
                  ))}
                </span>

                <span className="flex items-center gap-2 whitespace-nowrap">
                  {isAdmin && !isPast && (
                    <button
                      onClick={async () => {
                        await request(`/api/performances/${slug}/showtimes/${s.id}/status`, "PUT", { status: s.status === "ON_SALE" ? "CANCELLED" : "ON_SALE" });
                        load();
                      }}
                      className={`relative h-6 w-11 shrink-0 rounded-full ${s.status === "ON_SALE" ? "bg-green-500" : "bg-slate-300"}`}
                    >
                      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${s.status === "ON_SALE" ? "left-5" : "left-0.5"}`} />
                    </button>
                  )}

                  <span className={`w-16 shrink-0 text-center ${isPast ? "text-slate-400" : s.status === "ON_SALE" ? "text-green-600" : "text-slate-500"}`}>
                    {isPast ? "판매 완료" : s.status === "ON_SALE" ? "판매 중" : "판매 중지"}
                  </span>

                  {isAdmin && (
                    <button
                      onClick={() => setDeleteId(s.id)}
                      disabled={isPast}
                      className={`mx-4 shrink-0 rounded-full border px-2 py-1 text-xs ${isPast ? "border-slate-300 bg-slate-100 text-slate-400" : "border-red-500 bg-red-100 text-red-500"}`}
                    >
                      삭제
                    </button>
                  )}
                </span>
              </div>
            );
          });
        })}
      </div>

      {showAdd && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="w-80 rounded-lg bg-white p-6">
            <h3 className="text-lg font-bold">회차 추가</h3>
            <input className="mt-4 w-full rounded-full border border-slate-300 px-4 py-2 text-sm" type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
            <div className="mt-2 flex items-center gap-1">
              <select className="rounded-full border border-slate-300 px-3 py-2 text-sm" value={newTime.split(":")[0] ?? ""} onChange={(e) => setNewTime(`${e.target.value}:${newTime.split(":")[1] ?? "00"}`)}>
                <option value="">시</option>
                {Array.from({ length: 24 }, (_, h) => <option key={h} value={String(h).padStart(2, "0")}>{String(h).padStart(2, "0")}</option>)}
              </select>
              <span>:</span>
              <select className="rounded-full border border-slate-300 px-3 py-2 text-sm" value={newTime.split(":")[1] ?? ""} onChange={(e) => setNewTime(`${newTime.split(":")[0] ?? "19"}:${e.target.value}`)}>
                <option value="">분</option>
                <option value="00">00</option>
                <option value="30">30</option>
              </select>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setShowAdd(false)} className="rounded-full border border-slate-300 px-4 py-2 text-sm">취소</button>
              <button
                onClick={async () => {
                  if (!newDate || !newTime) return;
                  await request(`/api/performances/${slug}/showtimes`, "POST", { showDate: newDate, showTime: newTime });
                  setShowAdd(false);
                  setNewDate("");
                  setNewTime("");
                  load();
                }}
                className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white"
              >
                추가
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId !== null && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="w-80 rounded-lg bg-white p-6">
            <h3 className="text-lg font-bold">회차 삭제</h3>
            <p className="mt-2 text-sm text-slate-600">이 회차를 삭제할까요? 삭제하면 되돌릴 수 없습니다.</p>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setDeleteId(null)} className="rounded-full border border-slate-300 px-4 py-2 text-sm">취소</button>
              <button onClick={confirmDelete} className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white">삭제</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}