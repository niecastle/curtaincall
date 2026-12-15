"use client";

import { useEffect, useState } from "react";
import { request } from "@/lib/request";
import Sidebar from "@/components/Sidebar";

type InquiryAnswer = { id: number; content: string; authorUsername: string, regDate?: string };
type Inquiry = { id?: number; inquiryId?: number; title: string; content: string; category: string; authorUsername: string; regDate: string; imageUrls?: string; answerCount?: number; answers?: InquiryAnswer[] };

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [tab, setTab] = useState<"waiting" | "done">("waiting");
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  const [replies, setReplies] = useState<Record<number, string>>({});
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [detailAnswers, setDetailAnswers] = useState<Record<number, InquiryAnswer[]>>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deletePid, setDeletePid] = useState<number | null>(null);
  const [users, setUsers] = useState<{ username: string; name: string }[]>([]);
  const [appliedKeyword, setAppliedKeyword] = useState("");
  const [appliedCategory, setAppliedCategory] = useState("");
  const [bigImage, setBigImage] = useState("");

  useEffect(() => {
    request<{ username: string; name: string }[]>("/api/auth/users", "GET").then(setUsers).catch(() => {});
  }, []);
  const nameOf = (username: string) => users.find((u) => u.username === username)?.name ?? "";

  const loadPosts = async () => {
    const data = await request<{ dtoList: Inquiry[] }>("/api/inquiries", "GET");
    setInquiries(data.dtoList ?? []);
  };

  useEffect(() => { loadPosts().catch(() => setInquiries([])); }, []);

  const waiting = inquiries.filter((p) => (p.answerCount ?? 0) === 0);
  const done = inquiries.filter((p) => (p.answerCount ?? 0) > 0);
  const filtered = (tab === "waiting" ? waiting : done)
    .filter((p) => !category || p.category === category)
    .filter((p) => !keyword || p.title.includes(keyword) || p.authorUsername.includes(keyword))
    .sort((a, b) => (b.regDate ?? "").localeCompare(a.regDate ?? ""));

  const handleReply = async (inquiryId: number) => {
    if (!replies[inquiryId]?.trim()) return;
    await request(`/api/inquiries/${inquiryId}/answers`, "POST", { content: replies[inquiryId], authorUsername: "admin" });
    setReplies((prev) => ({ ...prev, [inquiryId]: "" }));
    await loadPosts();
  };

  const toggleOpen = async (pid: number) => {
    if (openId === pid) { setOpenId(null); return; }
    setOpenId(pid);
    const data = await request<{ answers: InquiryAnswer[] }>(`/api/inquiries/${pid}`, "GET").catch(() => null);
    if (data) setDetailAnswers((prev) => ({ ...prev, [pid]: data.answers ?? [] }));
  };

  const handleEditComment = async (answerId: number, pid: number) => {
    if (!editText.trim()) return;
    await request(`/api/answers/${answerId}`, "PUT", { content: editText });
    setEditingId(null);
    const data = await request<{ answers: InquiryAnswer[] }>(`/api/inquiries/${pid}`, "GET").catch(() => null);
    if (data) setDetailAnswers((prev) => ({ ...prev, [pid]: data.answers ?? [] }));
  };

  const handleDeleteComment = async (answerId: number, pid: number) => {
    await request(`/api/answers/${answerId}`, "DELETE");
    setDeleteId(null);
    setDeletePid(null);
    await loadPosts();
    const data = await request<{ answers: InquiryAnswer[] }>(`/api/inquiries/${pid}`, "GET").catch(() => null);
    if (data) setDetailAnswers((prev) => ({ ...prev, [pid]: data.answers ?? [] }));
  };

  return (
    <main className="mx-auto flex w-full max-w-7xl gap-16 px-4 py-10">
      <div className="flex-1">
        <h1 className="text-2xl font-bold">1:1 문의 관리</h1>
        <div className="mt-4 flex items-center gap-4 border-b border-slate-200 pb-3 text-sm">
          <button onClick={() => setTab("waiting")} className={`flex items-center gap-2 ${tab === "waiting" ? "text-black font-bold" : "text-slate-400"}`}>
            답변 대기
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FF6B00] text-xs text-white">{waiting.length}</span>
          </button>
          <span className="text-slate-300">|</span>
          <button onClick={() => setTab("done")} className={`flex items-center gap-2 ${tab === "done" ? "text-black font-bold" : "text-slate-400"}`}>
            답변 완료
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 bg-white text-xs text-slate-500">{done.length}</span>
          </button>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-2 text-sm">
          <div className="ml-auto flex items-center gap-2">
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-full border border-slate-300 px-3 py-2">
            <option value="">전체 카테고리</option>
            {[...new Set(inquiries.map((p) => p.category))].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="제목, 작성자 검색" className="rounded-full border border-slate-300 px-4 py-2" />
          <button onClick={() => { setAppliedKeyword(keyword); setAppliedCategory(category); }} className="rounded-full bg-[#FF6B00] px-4 py-2 font-bold text-white">검색</button>
        </div>
        </div>

        <div className="mt-6 overflow-x-auto text-xs">
          <div className="grid min-w-[900px] grid-cols-[60px_100px_1fr_140px_120px_100px] gap-3 border-b-2 border-black px-2 pb-2 font-bold whitespace-nowrap">
            <span>번호</span><span>카테고리</span><span>제목</span><span>작성자</span><span>작성일</span><span>상태</span>
          </div>
          {filtered.map((p) => {
            const pid = p.inquiryId ?? p.id!;
            return (
              <div key={pid}>
                <button onClick={() => toggleOpen(pid)} className="grid w-full min-w-[900px] grid-cols-[60px_100px_1fr_140px_120px_100px] gap-3 border-b border-slate-200 px-2 py-3 text-left whitespace-nowrap hover:bg-orange-50">
                  <span>{pid}</span>
                  <span className="font-bold text-[#FF6B00]">{p.category}</span>
                  <span>{p.title}{p.imageUrls ? " 🖼️" : ""}</span>
                  <span className="max-w-32 truncate">{p.authorUsername}</span>
                  <span>{p.regDate?.slice(0, 10)}</span>
                  <span className={(p.answerCount ?? 0) > 0 ? "font-bold text-green-600" : "font-bold text-red-500"}>{(p.answerCount ?? 0) > 0 ? "답변 완료" : "답변 대기"}</span>
                </button>

                {openId === pid && (
                  <div className="min-w-[900px] space-y-4 border-b border-slate-200 bg-slate-50 px-4 py-4 text-sm">
                    <div className="rounded-2xl bg-white p-4">{p.content}</div>
                    {p.imageUrls && (
                      <div className="flex gap-2">
                        {p.imageUrls.split(",").filter(Boolean).map((url) => (
                        <img key={url} src={`http://127.0.0.1:8080${url.trim()}`} alt="" onClick={() => setBigImage(`http://127.0.0.1:8080${url.trim()}`)} className="h-32 w-32 cursor-pointer rounded-lg object-cover" />
                        ))}
                      </div>
                    )}
                    {(detailAnswers[pid]?.length ?? 0) > 0 && (
                      <div className="rounded-2xl bg-white p-4">
                        <p className="mb-1 text-xs font-bold text-slate-500">관리자 답변</p>
                        {detailAnswers[pid].map((c) => (
                          <div key={c.id} className="flex items-center justify-between gap-2">
                            {editingId === c.id ? (
                              <input value={editText} onChange={(e) => setEditText(e.target.value)} className="flex-1 rounded-full border px-3 py-1 text-sm" />
                            ) : (
                              <div>
                                <p>{c.content}</p>
                                <p className="mt-4 text-xs text-slate-500">{c.regDate ? c.regDate.slice(0, 16).replace("T", " ") : ""}</p>
                              </div>
                            )}
                            <div className="flex shrink-0 gap-2">
                              {editingId === c.id ? (
                                <button onClick={() => handleEditComment(c.id, pid)} className="rounded-full bg-[#FF6B00] px-3 py-1 text-xs font-bold text-white">완료</button>
                              ) : (
                                <button onClick={() => { setEditingId(c.id); setEditText(c.content); }} className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-bold">수정</button>
                              )}
                              <button onClick={() => { setDeleteId(c.id); setDeletePid(pid); }} className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-500">삭제</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {(p.answerCount ?? 0) === 0 && (
                      <div className="flex items-end gap-2">
                          <textarea value={replies[pid] ?? ""} onChange={(e) => setReplies((prev) => ({ ...prev, [pid]: e.target.value }))} placeholder="답변을 입력하세요" rows={4} className="flex-1 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm" />
                          <button onClick={() => setConfirmId(pid)} className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white">완료</button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {confirmId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={() => setConfirmId(null)}>
          <div className="mx-4 w-full max-w-sm rounded-2xl bg-white p-6 text-center" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold">답변이 회원에게 전송됩니다.</h2>
            <div className="mt-6 flex justify-center gap-2">
              <button onClick={() => setConfirmId(null)} className="rounded-full border px-6 py-2 text-sm font-bold">취소</button>
              <button onClick={async () => { const id = confirmId; setConfirmId(null); await handleReply(id); }} className="rounded-full bg-[#FF6B00] px-6 py-2 text-sm font-bold text-white">확인</button>
            </div>
          </div>
        </div>
      )}

      {deleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={() => { setDeleteId(null); setDeletePid(null); }}>
          <div className="mx-4 w-full max-w-sm rounded-2xl bg-white p-6 text-center" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold">답변을 삭제할까요?</h2>
            <div className="mt-6 flex justify-center gap-2">
              <button onClick={() => { setDeleteId(null); setDeletePid(null); }} className="rounded-full border px-6 py-2 text-sm font-bold">취소</button>
              <button onClick={() => { if (deletePid !== null) handleDeleteComment(deleteId, deletePid); }} className="rounded-full bg-red-500 px-6 py-2 text-sm font-bold text-white">삭제</button>
            </div>
          </div>
        </div>
      )}

      {bigImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setBigImage("")}>
          <img src={bigImage} alt="" className="max-h-[90vh] max-w-[90vw] rounded-2xl" />
        </div>
      )}
    </main>
  );
}