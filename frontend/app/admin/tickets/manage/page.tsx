"use client";

import { useEffect, useState } from "react";
import { request } from "@/lib/request";
import { ticketNo } from "@/lib/ticketNo";

type Booking = {
  id: number;
  orderId: string;
  performanceSlug: string;
  performanceTitle: string;
  date: string;
  time: string;
  seats: string;
  finalAmount: number;
  status: string;
  regDate: string;
  userName?: string;
  username?: string;
  user?: { name?: string; username?: string };
};

type SortKey = "status" | "saleDate" | "showDate" | "title";

export default function AdminTicketsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tab, setTab] = useState<"order" | "ticket">("order");
  const [keywordType, setKeywordType] = useState<"ticketNo" | "name" | "username">("ticketNo");
  const [keyword, setKeyword] = useState("");
  const [performance, setPerformance] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [status, setStatus] = useState("");
  const [excludePast, setExcludePast] = useState(true);
  const [applied, setApplied] = useState({ keywordType: "ticketNo" as "ticketNo" | "name" | "username", keyword: "", performance: "", from: "", to: "", status: "", excludePast: true });
  const [searched, setSearched] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("saleDate");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showCancel, setShowCancel] = useState(false);
  const [allPerformances, setAllPerformances] = useState<{ slug: string; title: string; endDate: string }[]>([]);
  const [excludeEnded, setExcludeEnded] = useState(true);

    useEffect(() => {
    request<Booking[]>("/api/bookings/all", "GET").then(setBookings).catch(() => {});
    request<{ slug: string; title: string; endDate: string }[]>("/api/performances", "GET").then(setAllPerformances).catch(() => {});
    }, []);

  const today = new Date().toISOString().slice(0, 10);
  const performances = [...new Map(bookings.map((b) => [b.performanceSlug, b.performanceTitle])).entries()];
  const buyerName = (b: Booking) => b.userName ?? b.user?.name ?? "";
  const buyerId = (b: Booking) => b.username ?? b.user?.username ?? "";

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(sortDir === "desc" ? "asc" : "desc");
    else { setSortKey(key); setSortDir("desc"); }
  }

  const filtered = bookings.filter((b) => {
    if (applied.excludePast && b.date < today) return false;
    if (applied.status && b.status !== applied.status) return false;
    if (applied.performance && b.performanceSlug !== applied.performance) return false;
    if (applied.from && b.date < applied.from) return false;
    if (applied.to && b.date > applied.to) return false;
    if (applied.keyword) {
      if (applied.keywordType === "ticketNo" && !(b.seats ? b.seats.split(",").some((s) => ticketNo(b.orderId, s).includes(applied.keyword)) : false) && !b.orderId.includes(applied.keyword)) return false;
      if (applied.keywordType === "name" && !buyerName(b).includes(applied.keyword)) return false;
      if (applied.keywordType === "username" && !buyerId(b).includes(applied.keyword)) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const va = sortKey === "status" ? a.status : sortKey === "saleDate" ? (a.regDate ?? "") : sortKey === "showDate" ? a.date : a.performanceTitle;
    const vb = sortKey === "status" ? b.status : sortKey === "saleDate" ? (b.regDate ?? "") : sortKey === "showDate" ? b.date : b.performanceTitle;
    return sortDir === "desc" ? vb.localeCompare(va) : va.localeCompare(vb);
  });

  const tickets = sorted.flatMap((b) =>
    (b.seats ? b.seats.split(",") : []).map((seat) => ({
      ticketNo: ticketNo(b.orderId, seat),
      status: b.status,
      saleDate: (b.regDate ?? "").slice(0, 10),
      showDate: b.date,
      showTime: b.time,
      title: b.performanceTitle,
      seat: seat.trim(),
      buyer: buyerName(b),
      buyerId: buyerId(b),
    }))
  );

  const sortLabel = (key: SortKey, label: string) => `${label} ${sortKey === key ? (sortDir === "desc" ? "▼" : "▲") : ""}`;

  return (
    <main>
    <div>
      <div className="space-y-3 rounded-2xl border border-slate-200 p-4 text-sm">
        <div className="flex items-center gap-2">
          <button onClick={() => setTab("order")} className={`rounded-full px-4 py-2 font-bold ${tab === "order" ? "bg-[#FF6B00] text-white" : "border border-slate-300"}`}>주문정보</button>
          <button onClick={() => setTab("ticket")} className={`rounded-full px-4 py-2 font-bold ${tab === "ticket" ? "bg-[#FF6B00] text-white" : "border border-slate-300"}`}>티켓정보</button>
          <select value={keywordType} onChange={(e) => setKeywordType(e.target.value as any)} className="rounded-full border border-slate-300 px-3 py-2">
            <option value="ticketNo">티켓번호</option>
            <option value="name">회원 이름</option>
            <option value="username">회원 아이디</option>
          </select>
          <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="검색어를 입력하세요" className="w-64 rounded-full border border-slate-300 px-4 py-2" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select value={performance} disabled={keywordType === "ticketNo" && keyword !== ""} onChange={(e) => setPerformance(e.target.value)} className="rounded-full border border-slate-300 px-3 py-2 disabled:bg-slate-100">
            <option value="">전체 공연</option>
            {allPerformances.filter((p) => p.endDate >= today).map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
            {!excludeEnded && <option disabled>--- 판매 종료 ---</option>}
            {!excludeEnded && allPerformances.filter((p) => p.endDate < today).map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)}
            </select>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-full border border-slate-300 px-3 py-2" />
          <span>~</span>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-full border border-slate-300 px-3 py-2" />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-full border border-slate-300 px-3 py-2">
            <option value="">전체 결제 상태</option>
            <option value="PAID">결제 완료</option>
            <option value="PENDING">결제 대기</option>
            <option value="CANCELLED">취소</option>
          </select>
          <label className="flex items-center gap-1">
            <input type="checkbox" checked={excludePast} onChange={(e) => setExcludePast(e.target.checked)} />
            지난 회차 제외
          </label>
          <label className="flex items-center gap-1">
            <input type="checkbox" checked={excludeEnded} onChange={(e) => setExcludeEnded(e.target.checked)} />
            판매 종료 공연 제외
          </label>
          <button onClick={() => { setApplied({ keywordType, keyword, performance, from, to, status, excludePast }); setSearched(true); }} className="ml-auto rounded-full bg-[#FF6B00] px-6 py-2 text-sm font-bold text-white">조회</button>
        </div>
      </div>

      {searched && tab === "order" && (
        <>
        <div className="mt-6 mb-6 flex justify-between">
            <div>
                <p className="mt-1 text-slate-400 text-sm">결제상태·판매일·관람일시·공연명을 눌러 정렬이 가능합니다.</p>
                <p className="mt-1 text-slate-400 text-sm">예매건을 눌러 취소가 가능합니다.</p>
            </div>
            <button disabled={!selectedId} onClick={() => setShowCancel(true)} className="rounded-full bg-red-500 px-4 py-2 text-sm font-bold text-white disabled:bg-slate-300">티켓 취소</button>
        </div>
        <div className="mt-6 overflow-x-auto text-xs">
          <div className="grid grid-cols-[110px_90px_140px_140px_170px_120px_60px_80px_80px_100px] gap-4 border-b-2 border-black px-2 pb-2 font-bold whitespace-nowrap">
            <span>대표티켓번호</span>
            <button onClick={() => toggleSort("status")} className="text-left">{sortLabel("status", "결제상태")}</button>
            <button onClick={() => toggleSort("saleDate")} className="text-left">{sortLabel("saleDate", "판매일")}</button>
            <button onClick={() => toggleSort("showDate")} className="text-left">{sortLabel("showDate", "관람일시")}</button>
            <button onClick={() => toggleSort("title")} className="text-left">{sortLabel("title", "공연명")}</button>
            <span>좌석</span><span>총매수</span><span>주문자명</span><span>주문자ID</span><span className="text-right">금액</span>
          </div>
          {sorted.map((b) => (
            <div key={b.id} onClick={() => setSelectedId(b.id)} className={`grid grid-cols-[110px_90px_140px_140px_170px_120px_60px_80px_80px_100px] gap-4 border-b border-slate-200 px-2 py-3 whitespace-nowrap cursor-pointer ${selectedId === b.id ? "bg-orange-50" : ""}`}>              
              <span>{b.seats ? ticketNo(b.orderId, b.seats.split(",")[0]) : b.orderId}</span>
              <span>{b.status === "PAID" ? "결제 완료" : b.status === "PENDING" ? "결제 대기" : "취소"}</span>
              <span>{(b.regDate ?? "").slice(0, 16).replace("T", " ")}</span>
              <span>{b.date} {b.time}</span>
              <span className="font-bold whitespace-normal">{b.performanceTitle}</span>
              <span>{b.seats}</span>
              <span>{b.seats ? b.seats.split(",").length : 0}매</span>
              <span>{buyerName(b)}</span>
              <span className="max-w-40 truncate">{buyerId(b)}</span>
              <span className="text-right font-bold">{b.finalAmount.toLocaleString()}원</span>
            </div>
          ))}
        </div>
      </>
      )}

      {searched && tab === "ticket" && (
        <div className="mt-6 overflow-x-auto text-xs">
          <div className="grid grid-cols-[150px_120px_140px_160px_180px_140px_90px_90px] gap-4 border-b-2 border-black px-2 pb-2 font-bold whitespace-nowrap">
            <span>티켓번호</span>
            <button onClick={() => toggleSort("status")} className="text-left">{sortLabel("status", "결제 상태")}</button>
            <button onClick={() => toggleSort("saleDate")} className="text-left">{sortLabel("saleDate", "판매일")}</button>
            <button onClick={() => toggleSort("showDate")} className="text-left">{sortLabel("showDate", "관람일시")}</button>
            <button onClick={() => toggleSort("title")} className="text-left">{sortLabel("title", "공연명")}</button>
            <span>좌석</span><span>주문자명</span><span>주문자ID</span>
          </div>
          {tickets.map((t) => (
            <div key={t.ticketNo} className="grid grid-cols-[150px_120px_140px_160px_180px_140px_90px_90px] gap-4 border-b border-slate-200 px-2 py-3 whitespace-nowrap">
              <span>{t.ticketNo}</span>
              <span>{t.status === "PAID" ? "결제 완료" : t.status === "PENDING" ? "결제 대기" : "취소"}</span>
              <span>{t.saleDate}</span>
              <span>{t.showDate} {t.showTime}</span>
              <span className="font-bold whitespace-normal">{t.title}</span>
              <span>{t.seat}</span>
              <span>{t.buyer}</span>
              <span className="max-w-40 truncate">{t.buyerId}</span>
            </div>
          ))}
        </div>
      )}
    </div>
    {showCancel && (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50">
        <div className="w-80 rounded-lg bg-white p-6">
        <h3 className="text-lg font-bold">티켓을 취소할까요?</h3>
        <p className="mt-2 text-sm text-slate-600">취소하면 좌석이 다시 풀립니다. 테스트 결제라 실제 환불은 일어나지 않습니다.</p>
        <div className="mt-4 flex justify-end gap-2">
            <button onClick={() => setShowCancel(false)} className="rounded-full border border-slate-300 px-4 py-2 text-sm">닫기</button>
            <button onClick={async () => { if (!selectedId) return; await request(`/api/bookings/cancel/${selectedId}`, "PUT"); setShowCancel(false); setSelectedId(null); const data = await request<Booking[]>("/api/bookings/all", "GET"); setBookings(data); }} className="rounded-full bg-red-500 px-4 py-2 text-sm font-bold text-white">취소하기</button>
        </div>
        </div>
    </div>
    )}
    </main>
  );
}