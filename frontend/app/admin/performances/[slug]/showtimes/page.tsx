"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { request } from "@/lib/request";

type Showtime = { id: number; showDate: string; showTime: string; status: string };

const DAYS = ["월", "화", "수", "목", "금", "토", "일"];
type Pattern = { closed: boolean; times: string[] };

export default function AdminShowtimesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [pattern, setPattern] = useState<Pattern[]>(
    DAYS.map(() => ({ closed: false, times: [""] }))
  );
  const [showReset, setShowReset] = useState(false);
  const [showResetDone, setShowResetDone] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showComplete, setShowComplete] = useState(false);

  const me = JSON.parse(localStorage.getItem("user") ?? "null");
  const isAdmin = me?.role === "ADMIN";

  async function load() {
    const p = await request<{ startDate: string; endDate: string }>(`/api/performances/${slug}`, "GET");
    setStartDate(p.startDate);
    setEndDate(p.endDate);
    const savedPattern = await request<{ dayOfWeek: number; closed: boolean; times: string }[]>(`/api/performances/${slug}/showtimes/pattern`, "GET");
    if (savedPattern.length === 7) {
      setPattern(savedPattern.map((x) => ({ closed: x.closed, times: x.times ? x.times.split(",") : [""] })));
    }
  }

  useEffect(() => { load().catch(() => {}); }, [slug]);

  async function generateShowtimes() {
    if (!isAdmin || !startDate || !endDate) return;
    const patternDtos = pattern.map((p, i) => ({ dayOfWeek: i, closed: p.closed, times: p.times.filter(Boolean).join(",") }));
    await request(`/api/performances/${slug}/showtimes/pattern`, "PUT", patternDtos);
    const existing = await request<Showtime[]>(`/api/performances/${slug}/showtimes`, "GET");
    const current = new Date(startDate);
    const end = new Date(endDate);
    while (current <= end) {
      const jsDay = current.getDay();
      const idx = jsDay === 0 ? 6 : jsDay - 1;
      const date = current.toISOString().slice(0, 10);
      if (!pattern[idx].closed) {
        for (const time of pattern[idx].times) {
          if (time && !existing.some((s) => s.showDate === date && s.showTime === time)) {
            await request(`/api/performances/${slug}/showtimes`, "POST", { showDate: date, showTime: time });
          }
        }
      }
      current.setDate(current.getDate() + 1);
    }
    setShowComplete(true);
  }

  async function resetAll() {
    if (!isAdmin) return;
    await request(`/api/performances/${slug}/showtimes`, "DELETE");
    const empty = DAYS.map(() => ({ closed: false, times: [""] }));
    setPattern(empty);
    await request(`/api/performances/${slug}/showtimes/pattern`, "PUT", empty.map((p, i) => ({ dayOfWeek: i, closed: p.closed, times: "" })));
    setShowReset(false);
    setShowResetDone(true);
  }

  return (
    <div>
      <div className="mb-8">
        <Link href={`/admin/performances/${slug}`} className="text-sm text-slate-500">← 목록으로</Link>
      </div>

      <h1 className="mt-4 text-2xl font-bold">회차 반복 설정</h1>

      <div className="mt-4">
        {isAdmin ? (
          <>
            <p className="mt-1 text-sm text-slate-500">이 페이지는 처음 회차를 만들 때만 쓰는 초기 설정입니다. 만든 뒤에는 전체 일정 관리에서 회차를 직접 수정하세요.</p>
            <p className="mt-1 text-sm text-slate-500">완료를 다시 눌러도 이미 만들어진 회차는 중복으로 생기지 않고, 새로 추가된 날짜·시간만 만들어집니다.</p>
            <p className="mt-1 text-sm text-red-500">전체 초기화는 만들어진 모든 회차와 캐스트를 삭제합니다. 판매 시작 전, 처음부터 다시 만들 때만 사용하세요.</p>
          </>
        ) : (
          <p className="mt-1 text-sm text-slate-500">요일별 회차 패턴을 확인할 수 있습니다.</p>
        )}
      </div>

      <div className="mt-8 mb-4 flex items-center gap-4">
        <span className="text-sm">전체 일정</span>
        <span className="rounded-full border border-slate-300 px-4 py-1 text-sm">{startDate}</span>
        <span className="text-base">~</span>
        <span className="rounded-full border border-slate-300 px-4 py-1 text-sm">{endDate}</span>
      </div>

      <h2 className="mt-8 text-lg font-bold">요일별 반복 패턴</h2>
      <div className="mt-3 overflow-x-auto text-xs">
        <div className="grid min-w-[700px] grid-cols-[60px_120px_1fr] gap-3 border-b-2 border-black px-2 pb-2 font-bold">
          <span>요일</span><span>공연없음</span><span>시간</span>
        </div>

        {DAYS.map((day, i) => (
          <div key={day} className="grid min-w-[700px] grid-cols-[60px_120px_1fr] items-center gap-3 border-b border-slate-200 px-2 py-3">
            <span className="font-bold">{day}</span>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={pattern[i].closed}
                disabled={!isAdmin}
                onChange={(e) => setPattern(pattern.map((p, j) => j === i ? { ...p, closed: e.target.checked } : p))}
              />
              공연없음
            </label>

            <span className="flex flex-wrap items-center gap-2">
              {!pattern[i].closed && (
                <>
                  {pattern[i].times.map((t, k) => (
                    <span key={k} className="flex items-center gap-1">
                      <select
                        className="rounded-full border border-slate-300 px-2 py-1 disabled:bg-slate-100 disabled:text-slate-500"
                        value={t.split(":")[0] ?? ""}
                        disabled={!isAdmin}
                        onChange={(e) => { const m = t.split(":")[1] ?? "00"; const v = `${e.target.value}:${m}`; setPattern(pattern.map((p, j) => j === i ? { ...p, times: p.times.map((x, y) => y === k ? v : x) } : p)); }}
                      >
                        <option value="">시</option>
                        {Array.from({ length: 24 }, (_, h) => <option key={h} value={String(h).padStart(2, "0")}>{String(h).padStart(2, "0")}</option>)}
                      </select>
                      <span>:</span>
                      <select
                        className="rounded-full border border-slate-300 px-2 py-1 disabled:bg-slate-100 disabled:text-slate-500"
                        value={t.split(":")[1] ?? ""}
                        disabled={!isAdmin}
                        onChange={(e) => { const h = t.split(":")[0] ?? "19"; const v = `${h}:${e.target.value}`; setPattern(pattern.map((p, j) => j === i ? { ...p, times: p.times.map((x, y) => y === k ? v : x) } : p)); }}
                      >
                        <option value="">분</option>
                        <option value="00">00</option>
                        <option value="30">30</option>
                      </select>
                    </span>
                  ))}

                  {isAdmin && (
                    <button onClick={() => setPattern(pattern.map((p, j) => j === i ? { ...p, times: [...p.times, ""] } : p))} className="rounded-full border border-slate-300 px-3 py-1">+ 회차 추가</button>
                  )}
                </>
              )}
            </span>
          </div>
        ))}
      </div>

      {isAdmin && (
        <div className="mt-12 flex justify-end gap-2">
          <button onClick={() => setShowConfirm(true)} className="rounded-full border-2 border-slate-300 bg-slate-100 px-4 py-2 text-sm font-bold">완료</button>
          <button onClick={() => setShowReset(true)} className="rounded-full bg-red-500 px-6 py-2 text-sm font-bold text-white">초기화</button>
        </div>
      )}

      {showReset && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="w-88 rounded-lg bg-white p-6">
            <h3 className="text-lg font-bold">전체 초기화</h3>
            <p className="mt-2 text-sm text-slate-600">만들어진 회차가 모두 삭제됩니다. 초기화할까요?</p>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setShowReset(false)} className="rounded-full border border-slate-300 px-4 py-2 text-sm">취소</button>
              <button onClick={resetAll} className="rounded-full bg-red-500 px-4 py-2 text-sm font-bold text-white">초기화</button>
            </div>
          </div>
        </div>
      )}

      {showResetDone && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="w-88 rounded-lg bg-white p-6">
            <h3 className="text-lg font-bold">초기화가 완료되었습니다.</h3>
            <div className="mt-4 flex justify-end">
              <button onClick={() => setShowResetDone(false)} className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white">확인</button>
            </div>
          </div>
        </div>
      )}

      {showConfirm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="w-80 rounded-lg bg-white p-6">
            <h3 className="text-lg font-bold">회차를 만들까요?</h3>
            <p className="mt-2 text-sm text-slate-600">{startDate} ~ {endDate}</p>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setShowConfirm(false)} className="rounded-full border border-slate-300 px-4 py-2 text-sm">취소</button>
              <button onClick={() => { setShowConfirm(false); generateShowtimes(); }} className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white">만들기</button>
            </div>
          </div>
        </div>
      )}

      {showComplete && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="w-80 rounded-lg bg-white p-6">
            <h3 className="text-lg font-bold">회차가 생성되었습니다.</h3>
            <p className="mt-2 text-sm text-slate-600">{startDate} ~ {endDate}</p>
            <div className="mt-4 flex justify-end">
              <button onClick={() => router.push(`/admin/performances/${slug}/schedule`)} className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white">확인하기</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}