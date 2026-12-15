"use client";

import { useEffect, useState } from "react";
import { request } from "@/lib/request";
import Sidebar from "@/components/Sidebar";

const categories = ["예매 문의", "공연 문의", "좌석 문의", "결제 문의", "환불/취소 문의", "기타 문의"];

type Inquiry = {
  id: number;
  title: string;
  category?: string;
  authorUsername?: string;
  regDate?: string;
  content?: string;
  imageUrls?: string;
  answers?: { id: number; content: string }[];
  answerCount?: number;
};

export default function InquiryPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [modal, setModal] = useState(false);
  const [done, setDone] = useState(false);
  const [category, setCategory] = useState(categories[0]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [openId, setOpenId] = useState<number | null>(null);
  const [detail, setDetail] = useState<Inquiry | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editCategory, setEditCategory] = useState(categories[0]);
  const [editImages, setEditImages] = useState<string[]>([]);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const loadPosts = () => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    fetch("/api/inquiries")
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : data.dtoList || data.content || [];
        setInquiries(list.filter((p: Inquiry) => p.authorUsername === user.username));
      })
      .catch(() => setInquiries([]));
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim()) return;
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    let imageUrls = "";
    if (files.length > 0) {
      const formData = new FormData();
      files.forEach((f) => formData.append("files", f));
      const uploadRes = await fetch("/api/files/upload", { method: "POST", body: formData });
      if (uploadRes.ok) {
        const urls = await uploadRes.json();
        imageUrls = urls.join(",");
      }
    }
    const res = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content, category, authorUsername: user.username, imageUrls }),
    });
    if (res.ok) {
      setModal(false);
      setDone(true);
      setTitle("");
      setContent("");
      setFiles([]);
      setPreviews([]);
    }
  };

  if (done) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 text-center">
        <h1 className="text-2xl font-bold">문의가 완료되었습니다.</h1>
        <p className="mt-4 text-sm text-slate-900">답변까지 1-2일 정도 소요됩니다.</p>
        <button
          onClick={() => {
            setDone(false);
            loadPosts();
          }}
          className="mt-8 rounded-2xl bg-slate-800 px-4 py-2 text-sm font-bold text-white"
        >
          문의 내역 보기
        </button>
      </main>
    );
  }

  return (
    <main className="flex w-full gap-16 px-32 py-10">
      <Sidebar />
      <div className="flex-1">
        <h1 className="text-center text-2xl font-bold">1:1 문의</h1>
        <div className="mt-10 text-right justify-between">
          <button onClick={() => setModal(true)} className="rounded-full bg-[#FF6B00] px-6 py-3 text-base font-bold text-white">
            문의하기
          </button>
        </div>
        {inquiries.length === 0 ? (
          <p className="mt-10 text-center text-sm text-slate-400">문의 내역이 없습니다.</p>
        ) : (
          <ul className="mt-10 space-y-3">
            {inquiries.map((p) => (
              <li key={p.id} className="rounded-2xl bg-slate-100 p-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={async () => {
                      if (openId === p.id) {
                        setOpenId(null);
                        return;
                      }
                      setOpenId(p.id);
                      const data = await fetch(`/api/inquiries/${p.id}`).then((res) => res.json());
                      setDetail(data);
                    }}
                    className="flex flex-1 items-center gap-2 rounded-xl bg-white px-4 py-3 text-left"
                  >
                    <span className="rounded-full border-2 border-[#FF6B00] bg-orange-100 px-2 py-1 text-xs font-bold">{p.category}</span>
                    <span className="flex-1 text-sm">{p.title}</span>
                    {(p.answerCount ?? 0) > 0 && (
                      <span className="rounded-full bg-[#FF6B00] px-2 py-1 text-xs text-white">답변완료</span>
                    )}
                  </button>
                  <span className="shrink-0 font-bold text-xs text-slate-500">{p.regDate?.slice(0, 10)}</span>
                  {(p.answerCount ?? 0) === 0 && (
                    <button
                      onClick={() => {
                        setOpenId(p.id);
                        fetch(`/api/inquiries/${p.id}`)
                          .then((res) => res.json())
                          .then((data) => {
                            setDetail(data);
                            setEditId(p.id);
                            setEditTitle(data.title);
                            setEditContent(data.content || "");
                            setEditCategory(data.category || categories[0]);
                            setEditImages(data.imageUrls ? data.imageUrls.split(",") : []);
                          });
                      }}
                      className="shrink-0 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-bold">
                      수정
                    </button>
                  )}
                  <button
                    onClick={() => setDeleteId(p.id)}
                    className="shrink-0 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-bold text-red-500">
                    삭제
                  </button>
                </div>
                {openId === p.id && detail && (
                  <div className="mt-3 space-y-3">
                    <div className="rounded-xl bg-white px-4 py-3">
                      <p className="text-sm font-bold text-slate-500">내용</p>
                      <p className="rounded-xl bg-white px-4 py-3 text-sm leading-relaxed">{detail.content}</p>
                    </div>
                    {detail.imageUrls && (
                      <div className="rounded-xl bg-white px-4 py-3">
                        <p className="text-sm font-bold text-slate-500">첨부파일</p>
                        <div className="mt-2 flex gap-2">
                          {detail.imageUrls.split(",").map((url) => (
                            <img key={url} src={`http://127.0.0.1:8080${url}`} alt="첨부 사진" className="h-40 w-auto rounded-lg object-cover" />
                          ))}
                        </div>
                      </div>
                    )}
                    {detail.answers?.length ? (
                      <>
                        <p className="text-sm font-bold text-slate-500">관리자 답변</p>
                        <div className="rounded-2xl bg-white p-4 text-sm">
                          {detail.answers.map((c) => (
                            <p key={c.id}>{c.content}</p>
                          ))}
                        </div>
                      </>
                    ) : null}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        {deleteId !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={() => setDeleteId(null)}>
            <div className="mx-4 w-full max-w-sm rounded-2xl bg-white p-6 text-center" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-lg font-bold">삭제할까요?</h2>
              <p className="mt-2 text-sm text-slate-500">삭제한 문의는 다시 볼 수 없어요.</p>
              <div className="mt-6 flex justify-center gap-2">
                <button onClick={() => setDeleteId(null)} className="rounded-full bg-slate-100 px-6 py-2 text-sm font-bold">취소</button>
                <button
                  onClick={async () => {
                    await fetch(`/api/inquiries/${deleteId}`, { method: "DELETE" });
                    setDeleteId(null);
                    setOpenId(null);
                    loadPosts();
                  }}
                  className="rounded-full bg-red-500 px-6 py-2 text-sm font-bold text-white"
                >
                  삭제
                </button>
              </div>
            </div>
          </div>
        )}
        {modal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setModal(false)}>
            <div className="mx-4 w-full max-w-lg rounded bg-white p-6" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-lg font-bold">문의하기</h2>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-4 w-full rounded-full border border-slate-300 px-3 py-2 text-sm font-bold">
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="제목" className="mt-2 w-full rounded-full border border-slate-300 px-3 py-2 text-sm" />
              <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="내용" rows={6} className="mt-2 w-full rounded-2xl border border-slate-300 px-3 py-2 text-sm" />
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  const selected = Array.from(e.target.files || []);
                  setFiles(selected);
                  setPreviews(selected.map((f) => URL.createObjectURL(f)));
                }}
                className="mt-2 w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-[#FF6B00] file:px-4 file:py-2 file:text-sm file:font-bold file:text-white"
              />
              <div className="mt-2 flex gap-2">
                {previews.map((src) => (
                  <img key={src} src={src} alt="미리보기" className="h-20 w-20 object-cover" />
                ))}
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button onClick={() => setModal(false)} className="rounded-full bg-slate-100 px-4 py-2 text-sm font-bold">취소</button>
                <button onClick={handleSubmit} className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-black">작성 완료</button>
              </div>
            </div>
          </div>
        )}
        {editId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setEditId(null)}>
            <div className="mx-4 w-full max-w-lg rounded bg-white p-6" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-lg font-bold">문의 수정</h2>
              <select value={editCategory} onChange={(e) => setEditCategory(e.target.value)} className="mt-4 w-full rounded-full border border-slate-300 px-3 py-2 text-sm font-bold">
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="mt-2 w-full rounded-full border border-slate-300 px-3 py-2 text-sm" />
              <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} rows={6} className="mt-2 w-full rounded-2xl border border-slate-300 px-3 py-2 text-sm" />
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  const selected = Array.from(e.target.files || []);
                  setFiles(selected);
                  setPreviews(selected.map((f) => URL.createObjectURL(f)));
                }}
                className="mt-2 w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-[#FF6B00] file:px-3 file:py-1 file:text-sm file:font-bold file:text-white"
              />
              <div className="mt-2 flex gap-2">
                {editImages.map((url) => (
                  <div key={url} className="relative">
                    <img src={`http://127.0.0.1:8080${url}`} alt="첨부 사진" className="h-20 w-20 object-cover" />
                    <button
                      onClick={() => setEditImages(editImages.filter((u) => u !== url))}
                      className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-black text-xs font-bold text-white"
                    >
                      ×
                    </button>
                  </div>
                ))}
                {previews.map((src) => (
                  <div key={src} className="relative">
                    <img src={src} alt="미리보기" className="h-20 w-20 object-cover" />
                    <button
                      onClick={() => setPreviews(previews.filter((p) => p !== src))}
                      className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-black text-xs font-bold text-white"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button onClick={() => setEditId(null)} className="rounded-full bg-slate-100 px-4 py-2 text-sm font-bold">취소</button>
                <button
                  onClick={async () => {
                    let imageUrls = editImages.join(",");
                    if (files.length > 0) {
                      const formData = new FormData();
                      files.forEach((f) => formData.append("files", f));
                      const uploadRes = await fetch("/api/files/upload", { method: "POST", body: formData });
                      if (uploadRes.ok) {
                        const urls = await uploadRes.json();
                        imageUrls = [...editImages, ...urls].join(",");
                      }
                    }
                    await fetch(`/api/inquiries/${editId}`, {
                      method: "PUT",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ title: editTitle, content: editContent, category: editCategory, authorUsername: detail?.authorUsername, imageUrls }),
                    });
                    setEditId(null);
                    setOpenId(null);
                    setFiles([]);
                    setPreviews([]);
                    loadPosts();
                  }}
                  className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white"
                >
                  수정 완료
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}