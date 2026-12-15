"use client";

import { useState } from "react";

const PERFORMANCE_LINKS = [
  { name: "나혜석", href: "/performances/na-hye-seok" },
  { name: "보이지 않는 그림", href: "/performances/invisible-picture" },
  { name: "에밀리", href: "/performances/emily" },
];

const SUGGESTIONS = [
  { emoji: "📍", label: "커튼콜 아트홀 위치", q: "커튼콜 아트홀 위치가 어디예요?" },
  { emoji: "🎭", label: "현재 공연 중인 작품", q: "현재 공연 중인 작품이 뭐예요?" },
  { emoji: "🎟️", label: "할인 혜택", q: "할인 혜택이 있어요?" },
  { emoji: "🚗", label: "주차 가능 여부", q: "주차 가능한가요?" },
  { emoji: "♿", label: "휠체어석 유무", q: "휠체어석 있나요?" },
];

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<
    { role: string; text: string; links?: { label: string; href: string }[] }[]
  >([]);

  const ask = async (q: string) => {
    if (!q.trim()) return;
    setQuestion("");
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8001/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let text = "";
      let started = false;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value);
        if (!started) {
          started = true;
          setLoading(false);
          setMessages((prev) => [...prev, { role: "bot", text }]);
        } else {
          const t = text;
          setMessages((prev) => {
            const copy = [...prev];
            copy[copy.length - 1] = { role: "bot", text: t };
            return copy;
          });
        }
      }
      const links = PERFORMANCE_LINKS
        .filter((p) => q.includes(p.name) || text.includes(p.name))
        .map((p) => ({ label: `${p.name} 예매 바로가기`, href: p.href }));

      if (links.length > 0) {
        setMessages((prev) => {
          const copy = [...prev];
          copy[copy.length - 1] = { ...copy[copy.length - 1], links };
          return copy;
        });
      }
    } catch {
      setMessages((prev) => [...prev, { role: "bot", text: "지금은 답변할 수 없습니다." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed right-6 top-32 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-orange-500 text-2xl font-bold text-black shadow-lg"
      >
        💬
      </button>
      {open && (
        <div className="fixed right-6 top-36 z-50 flex h-[500px] w-96 flex-col rounded-3xl border bg-white shadow-xl">
          <div className="flex items-center justify-between rounded-t-3xl bg-orange-300 px-4 py-3">
            <p className="text-base font-bold text-black">🔎ChatBot</p>
            <button onClick={() => setOpen(false)} className="text-lg font-bold text-black">×</button>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-4">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`rounded-xl px-3 py-2 text-sm ${m.role === "user" ? "ml-8 bg-orange-200 text-black" : "mr-8 bg-slate-100"
                  }`}
              >
                <p>{m.text}</p>
                {m.links && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {m.links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        className="rounded-full bg-[#FF6B00] px-3 py-1 text-xs text-white"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <p className="mr-8 animate-pulse rounded-xl bg-slate-100 px-3 py-2 text-sm">●●●</p>
            )}
          </div>
          <div className="flex flex-wrap gap-2 px-4 pb-2">
            {SUGGESTIONS.map((s) => (
              <button key={s.label} onClick={() => ask(s.q)} className="rounded-full border-2 border-orange-300 px-3 py-1 text-xs">
                {s.emoji} {s.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2 border-t border-slate-300 p-3">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && ask(question)}
              placeholder="궁금한 점을 물어보세요!"
              className="flex-1 rounded-full border border-slate-300 px-3 py-2 text-sm"
            />
            <button onClick={() => ask(question)} className="rounded-full bg-orange-300 px-4 py-2 text-sm font-bold text-black">전송</button>
          </div>
        </div>
      )}
    </>
  );
}