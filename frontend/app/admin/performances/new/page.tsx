"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { request } from "@/lib/request";

type Discount = { name: string; rate: number; startDate: string; endDate: string };

const box = "rounded-full border border-slate-300 px-4 py-2 text-sm";

export default function AdminPerformanceNewPage() {
  const router = useRouter();
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState("연극");
  const [hall, setHall] = useState("2관");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [runtimeMinutes, setRuntimeMinutes] = useState(0);
  const [intermissionMinutes, setIntermissionMinutes] = useState(0);
  const [posterUrl, setPosterUrl] = useState("");
  const [detailImageUrl, setDetailImageUrl] = useState("");
  const [discounts, setDiscounts] = useState<Discount[]>([]);

  async function upload(file: File, setUrl: (url: string) => void) {
    const form = new FormData();
    form.append("files", file);
    const res = await fetch("/api/files/upload", { method: "POST", body: form });
    const data = await res.json();
    setUrl(Array.isArray(data) ? data[0] ?? "" : "");
  }

  async function handleSubmit() {
    if (!posterUrl) {
      alert("포스터를 첨부해주세요.");
      return;
    }
    const sorted = [...discounts].sort((a, b) => a.rate - b.rate);
    await request("/api/performances", "POST", {
      slug, title, kind, hall, startDate, endDate,
      runtimeMinutes, intermissionMinutes, posterUrl, detailImageUrl,
      status: "DRAFT", discounts: sorted,
    });
    router.push(`/admin/performances/${slug}`);
  }

  return (
    <main>
      <Link href="/admin/performances" className="text-sm text-slate-500">← 목록으로</Link>
      <h2 className="mt-6 text-lg font-bold">상세</h2>
      <div className="mt-3 overflow-x-auto text-xs">
        <div className="grid min-w-[1100px] grid-cols-[220px_180px_100px_100px_1fr_100px_100px] gap-3 border-b-2 border-black px-2 pb-2 font-bold whitespace-nowrap">
          <span>제목</span><span>공연 코드</span><span>종류</span><span>극장</span><span>공연 기간</span><span>러닝타임</span><span>인터미션</span>
        </div>
        <div className="grid min-w-[1100px] grid-cols-[220px_180px_100px_100px_1fr_100px_100px] items-center gap-3 border-b border-slate-200 px-2 py-3 whitespace-nowrap">
          <span><input className={box + " w-full"} value={title} onChange={(e) => setTitle(e.target.value)} /></span>
          <span><input className={box + " w-full"} value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="예: na-hye-seok" /></span>
          <span>
            <select className={box + " w-full"} value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="연극">연극</option><option value="뮤지컬">뮤지컬</option><option value="클래식">클래식</option><option value="콘서트">콘서트</option>
            </select>
          </span>
          <span>
            <select className={box + " w-full"} value={hall} onChange={(e) => setHall(e.target.value)}>
              <option value="1관">1관</option><option value="2관">2관</option>
            </select>
          </span>
          <span className="flex items-center gap-1">
            <input className={box + " w-full min-w-0"} type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            <span>~</span>
            <input className={box + " w-full min-w-0"} type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </span>
          <span><input className={box + " w-full"} type="number" value={runtimeMinutes || ""} onChange={(e) => setRuntimeMinutes(Number(e.target.value))} /></span>
          <span><input className={box + " w-full"} type="number" value={intermissionMinutes || ""} onChange={(e) => setIntermissionMinutes(Number(e.target.value))} /></span>
        </div>
      </div>

      <div className="mt-8 flex items-start gap-6">
        <div>
          <h2 className="text-lg font-bold">포스터</h2>
          <div className="mt-3 flex flex-col items-start gap-3">
            {posterUrl && <img src={`http://127.0.0.1:8080${posterUrl}`} alt="포스터" className="w-48 rounded" />}
            <label className="inline-block cursor-pointer rounded-full border border-slate-300 px-3 py-1 text-xs">
              파일 첨부하기
              <input type="file" accept="image/*" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) upload(file, setPosterUrl); }} />
            </label>
          </div>
        </div>

        <div className="ml-10">
          <h2 className="text-lg font-bold">상세이미지</h2>
          <div className="mt-3 flex flex-col items-start gap-3">
            {detailImageUrl && <img src={`http://127.0.0.1:8080${detailImageUrl}`} alt="상세이미지" className="w-48 rounded" />}
            <label className="inline-block cursor-pointer rounded-full border border-slate-300 px-3 py-1 text-xs">
              파일 첨부하기
              <input type="file" accept="image/*" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) upload(file, setDetailImageUrl); }} />
            </label>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-bold">할인</h2>
        <button onClick={() => setDiscounts([...discounts, { name: "", rate: 0, startDate, endDate }])} className="ml-auto block rounded-full border border-slate-300 px-3 py-1 text-xs">+ 할인 추가</button>
        <div className="mt-3 overflow-x-auto text-xs">
          <div className="grid min-w-[520px] grid-cols-[1fr_80px_400px_32px] gap-3 border-b-2 border-black px-2 pb-2 font-bold whitespace-nowrap">
            <span>이름</span><span>할인율</span><span>기간</span><span></span>
          </div>
          {discounts.map((disc, i) => (
            <div key={i} className="grid min-w-[520px] grid-cols-[1fr_80px_400px_32px] items-center gap-3 border-b border-slate-200 px-2 py-3 whitespace-nowrap">
              <span><input className={box + " w-full"} value={disc.name} onChange={(e) => setDiscounts(discounts.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} /></span>
              <span><input className={box + " w-full text-center"} type="number" value={disc.rate} onChange={(e) => setDiscounts(discounts.map((x, j) => j === i ? { ...x, rate: Number(e.target.value) } : x))} /></span>
              <span className="flex items-center gap-1">
                <input className={box + " w-full min-w-0"} type="date" value={disc.startDate} onChange={(e) => setDiscounts(discounts.map((x, j) => j === i ? { ...x, startDate: e.target.value } : x))} />
                <span>~</span>
                <input className={box + " w-full min-w-0"} type="date" value={disc.endDate} onChange={(e) => setDiscounts(discounts.map((x, j) => j === i ? { ...x, endDate: e.target.value } : x))} />
              </span>
              <span className="text-center"><button onClick={() => setDiscounts(discounts.filter((_, j) => j !== i))} className="font-bold">×</button></span>
            </div>
          ))}
        </div>
      </div>

      <button onClick={handleSubmit} className="mt-6 rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white">저장하기</button>
    </main>
  );
}