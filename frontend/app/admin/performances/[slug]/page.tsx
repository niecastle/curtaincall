"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { request } from "@/lib/request";
import { useRouter } from "next/navigation";

type Discount = { name: string; rate: number; startDate: string; endDate: string };
type Performance = {
  posterUrl: string;
  detailImageUrl: string;
  id: number;
  slug: string;
  title: string;
  kind: string;
  startDate: string;
  endDate: string;
  runtimeMinutes: number;
  intermissionMinutes: number;
  hall: string;
  status: string;
  discounts: Discount[];
};

const box = "rounded-full border border-slate-300 px-4 py-2 text-sm";

export default function AdminPerformanceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const [p, setP] = useState<Performance | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ title: "", posterUrl: "", detailImageUrl: "", kind: "연극", startDate: "", endDate: "", runtimeMinutes: 0, intermissionMinutes: 0, hall: "2관", status: "", discounts: [] as Discount[] });
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSaleWarning, setShowSaleWarning] = useState(false);
  const [pendingPath, setPendingPath] = useState("");
  const me = JSON.parse(localStorage.getItem("user") ?? "null");
  const isAdmin = me?.role === "ADMIN";

  async function load() {
    const data = await request<Performance>(`/api/performances/${slug}`, "GET");
    setP(data);
  }

  useEffect(() => { load().catch(() => {}); }, [slug]);

  function goAdmin(path: string) {
    if (isAdmin && p?.status === "ON_SALE") {
      setPendingPath(path);
      setShowSaleWarning(true);
    } else {
      router.push(path);
    }
  }

  function startEdit() {
    if (!p) return;
    setDraft({ title: p.title, posterUrl: p.posterUrl, detailImageUrl: p.detailImageUrl, kind: p.kind, startDate: p.startDate, endDate: p.endDate, runtimeMinutes: p.runtimeMinutes, intermissionMinutes: p.intermissionMinutes, hall: p.hall, status: p.status, discounts: p.discounts });
    setEditing(true);
  }

  async function confirmSave() {
    if (!p) return;
    const sorted = [...draft.discounts].sort((a, b) => a.rate - b.rate);
    await request(`/api/performances/${slug}`, "PUT", { ...p, ...draft, discounts: sorted });
    setShowConfirm(false);
    setEditing(false);
    load();
  }

  if (!p) return <p>불러오는 중...</p>;

  const d = editing ? draft : p;
  const today = new Date().toISOString().slice(0, 10);
  const statusText = p.endDate < today ? "판매 완료" : p.status === "ON_SALE" ? "판매 중" : "판매 예정";

  const row = "grid grid-cols-[120px_1fr] items-center gap-3 border-b border-slate-200 px-2 py-3 text-sm";
  const label = "font-bold";

  return (
    <main>
      <Link href="/admin/performances" className="text-sm text-slate-500">← 목록으로</Link>
        <h2 className="mt-6 text-lg font-bold">상세</h2>
        <div className="mt-3 overflow-x-auto text-xs">
        <div className="grid min-w-[1000px] grid-cols-[300px_100px_100px_1fr_100px_100px_100px] gap-3 border-b-2 border-black px-2 pb-2 font-bold whitespace-nowrap">
            <span>제목</span><span>종류</span><span>극장</span><span>공연 기간</span><span>러닝타임</span><span>인터미션</span><span>상태</span>
        </div>
        <div className="grid min-w-[1000px] grid-cols-[300px_100px_100px_1fr_100px_100px_100px] items-center gap-3 border-b border-slate-200 px-2 py-3 whitespace-nowrap">
            <span>{editing ? <input className={box + " w-full"} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /> : <span className="font-bold">{p.title}</span>}</span>
            <span>{editing ? (
            <select className={box + " w-full"} value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value })}>
                <option value="연극">연극</option><option value="뮤지컬">뮤지컬</option><option value="클래식">클래식</option><option value="콘서트">콘서트</option>
            </select>
            ) : p.kind}</span>
            <span>{editing ? (
            <select className={box + " w-full"} value={draft.hall} onChange={(e) => setDraft({ ...draft, hall: e.target.value })}>
                <option value="1관">1관</option><option value="2관">2관</option>
            </select>
            ) : p.hall}</span>
            <span>{editing ? (
            <span className="flex items-center gap-1">
                <input className={box + " w-full min-w-0"} type="date" value={draft.startDate} onChange={(e) => setDraft({ ...draft, startDate: e.target.value })} />
                <span>~</span>
                <input className={box + " w-full min-w-0"} type="date" value={draft.endDate} onChange={(e) => setDraft({ ...draft, endDate: e.target.value })} />
            </span>
            ) : `${p.startDate} ~ ${p.endDate}`}</span>
            <span>{editing ? <input className={box + " w-full"} type="number" value={draft.runtimeMinutes || ""} onChange={(e) => setDraft({ ...draft, runtimeMinutes: Number(e.target.value) })} /> : `${p.runtimeMinutes}분`}</span>
            <span>{editing ? <input className={box + " w-full"} type="number" value={draft.intermissionMinutes || ""} onChange={(e) => setDraft({ ...draft, intermissionMinutes: Number(e.target.value) })} /> : `${p.intermissionMinutes}분`}</span>
            <span>{editing ? (
            <select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })} className="rounded-full border px-3 py-1 text-xs font-bold">
                <option value="ON_SALE">판매 중</option><option value="DRAFT">판매 예정</option>
            </select>
            ) : (
            <span className={`rounded-full border-2 px-3 py-1 font-bold ${statusText === "판매 완료" ? "border-slate-300 bg-slate-100 text-slate-400" : statusText === "판매 중" ? "border-green-600 bg-green-100" : "border-slate-300 bg-slate-100"}`}>{statusText}</span>
            )}</span>
        </div>
        </div>

        <div className="mt-8 flex items-start gap-6">
            <div>
                <h2 className="text-lg font-bold">포스터</h2>
                <div className="mt-3 flex flex-col items-start gap-3">
                {d.posterUrl && <img src={`http://127.0.0.1:8080${d.posterUrl}`} alt="포스터" className="w-48 rounded" />}
                {editing && (
                    <label className="inline-block cursor-pointer rounded-full border border-slate-300 px-3 py-1 text-xs">
                    파일 첨부하기
                    <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const form = new FormData();
                        form.append("files", file);
                        const res = await fetch("/api/files/upload", { method: "POST", body: form });
                        const data = await res.json();
                        const url = Array.isArray(data) ? data[0] ?? "" : "";
                        setDraft({ ...draft, posterUrl: url });
                    }} />
                    </label>
                )}
                </div>
            </div>

            <div className="ml-10">
                <h2 className="text-lg font-bold">상세이미지</h2>
                <div className="mt-3 flex flex-col items-start gap-3">
                    {d.detailImageUrl && <img src={`http://127.0.0.1:8080${d.detailImageUrl}`} alt="상세이미지" className="w-48 rounded" />}
                    {editing && (
                    <label className="inline-block cursor-pointer rounded-full border border-slate-300 px-3 py-1 text-xs">
                        파일 첨부하기
                        <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const form = new FormData();
                        form.append("files", file);
                        const res = await fetch("/api/files/upload", { method: "POST", body: form });
                        const data = await res.json();
                        const url = Array.isArray(data) ? data[0] ?? "" : "";
                        setDraft({ ...draft, detailImageUrl: url });
                        }} />
                    </label>
                    )}
                </div>
            </div>

            <div className="ml-10">
                <h2 className="text-lg font-bold">관리</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => goAdmin(`/admin/performances/${slug}/seats`)} className="rounded-full border-1 border-slate-300 bg-slate-100 px-3 py-1 text-xs font-normal text-black">좌석 등급 설정</button>
                    <button onClick={() => goAdmin(`/admin/performances/${slug}/showtimes`)} className="rounded-full border-1 border-slate-300 bg-slate-100 px-3 py-1 text-xs font-normal text-black">회차 반복 설정</button>
                    <button onClick={() => goAdmin(`/admin/performances/${slug}/cast`)} className="rounded-full border-1 border-slate-300 bg-slate-100 px-3 py-1 text-xs font-normal text-black">배역 설정</button>
                    <button onClick={() => goAdmin(`/admin/performances/${slug}/schedule`)} className="rounded-full border-1 border-slate-300 bg-slate-100 px-3 py-1 text-xs font-normal text-black">전체 일정 관리</button>
                </div>
            </div>
        </div>


        <div className="mt-8">
            <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold">할인</h2>
            {editing && <button onClick={() => setDraft({ ...draft, discounts: [...draft.discounts, { name: "", rate: 0, startDate: draft.startDate, endDate: draft.endDate }] })} className="ml-auto block rounded-full border border-slate-300 px-3 py-1 text-xs">+ 할인 추가</button>}
            </div>
            <div className="mt-3 overflow-x-auto text-xs">
            <div className="grid min-w-[520px] grid-cols-[1fr_80px_400px_32px] gap-3 border-b-2 border-black px-2 pb-2 font-bold whitespace-nowrap">
                <span>이름</span><span>할인율</span><span>기간</span><span></span>
            </div>
            {d.discounts.map((disc, i) => (
                <div key={i} className="grid min-w-[520px] grid-cols-[1fr_80px_400px_32px] items-center gap-3 border-b border-slate-200 px-2 py-3 whitespace-nowrap">
                <span>{editing ? <input className={box + " w-full"} value={disc.name} onChange={(e) => setDraft({ ...draft, discounts: draft.discounts.map((x, j) => j === i ? { ...x, name: e.target.value } : x) })} /> : disc.name}</span>
                <span>{editing ? <input className={box + " w-full text-center"} type="number" value={disc.rate} onChange={(e) => setDraft({ ...draft, discounts: draft.discounts.map((x, j) => j === i ? { ...x, rate: Number(e.target.value) } : x) })} /> : `${disc.rate}%`}</span>
                <span>{editing ? (
                    <span className="flex items-center gap-1">
                    <input className={box + " w-full min-w-0"} type="date" value={disc.startDate} onChange={(e) => setDraft({ ...draft, discounts: draft.discounts.map((x, j) => j === i ? { ...x, startDate: e.target.value } : x) })} />
                    <span>~</span>
                    <input className={box + " w-full min-w-0"} type="date" value={disc.endDate} onChange={(e) => setDraft({ ...draft, discounts: draft.discounts.map((x, j) => j === i ? { ...x, endDate: e.target.value } : x) })} />
                    </span>
                ) : `${disc.startDate} ~ ${disc.endDate}`}</span>
                <span className="text-center">{editing && <button onClick={() => setDraft({ ...draft, discounts: draft.discounts.filter((_, j) => j !== i) })} className="font-bold">×</button>}</span>
                </div>
            ))}
            </div>
        </div>

      {editing ? (
        <div className="mt-6 flex gap-3">
          <button onClick={() => setShowConfirm(true)} className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white">수정 완료</button>
          <button onClick={() => setEditing(false)} className="rounded-full border border-slate-300 px-4 py-2 text-sm">취소</button>
        </div>
      ) : isAdmin ? (
        <div className="mt-6">
          <button onClick={() => { if (p?.status === "ON_SALE") setShowSaleWarning(true); else startEdit(); }} className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white">수정하기</button>
        </div>
      ) : null}

      {showSaleWarning && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="w-80 rounded-lg bg-white p-6">
            <h3 className="text-lg font-bold">판매 중인 공연입니다.</h3>
            <p className="mt-2 text-sm text-slate-600">수정하면 이미 예매된 좌석·회차에 영향을 줄 수 있습니다. 수정하시겠습니까?</p>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => { setShowSaleWarning(false); setPendingPath(""); }} className="rounded-full border border-slate-300 px-4 py-2 text-sm">취소</button>
              <button onClick={() => { setShowSaleWarning(false); if (pendingPath) { router.push(pendingPath); setPendingPath(""); } else { startEdit(); } }} className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white">수정하기</button>
            </div>
          </div>
        </div>
      )}

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="rounded bg-white p-6">
            <p className="font-bold">이 내용으로 수정할까요?</p>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setShowConfirm(false)} className="rounded border border-slate-300 px-4 py-2 text-sm">취소</button>
              <button onClick={confirmSave} className="rounded bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white">확인</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}