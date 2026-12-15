"use client";

import { use, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { request } from "@/lib/request";
import Link from "next/link";

type Grade = { name: string; price: number; color: string };
type SeatGrade = { seatId: string; gradeName: string; price: number; color: string };

const COLORS = ["#38BDF8", "#F472B6", "#A3E635", "#FB923C", "#9CA3AF"];

const HALL1_ROWS: { row: string; count: number }[] = [
  { row: "A", count: 20 }, { row: "B", count: 20 }, { row: "C", count: 20 },
  { row: "D", count: 20 }, { row: "E", count: 20 }, { row: "F", count: 20 },
  { row: "G", count: 18 }, { row: "H", count: 18 }, { row: "I", count: 18 },
  { row: "J", count: 14 }, { row: "K", count: 22 }, { row: "L", count: 22 },
  { row: "M", count: 22 },
];

const HALL2_ROWS: { row: string; count: number }[] = [
  { row: "A", count: 10 }, { row: "B", count: 10 }, { row: "C", count: 10 },
  { row: "D", count: 10 }, { row: "E", count: 10 }, { row: "F", count: 10 },
  { row: "G", count: 10 }, { row: "H", count: 10 }, { row: "I", count: 10 },
  { row: "J", count: 10 },
];

export default function AdminSeatGradePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const [grades, setGrades] = useState<Grade[]>([]);
  const [selected, setSelected] = useState(0);
  const [assign, setAssign] = useState<Record<string, Grade>>({});
  const [gradeName, setGradeName] = useState("");
  const [gradePrice, setGradePrice] = useState(0);
  const [gradeColor, setGradeColor] = useState("#38BDF8");
  const [isUnsold, setIsUnsold] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [hall, setHall] = useState("2관");
  const painting = useRef(false);

  const me = JSON.parse(localStorage.getItem("user") ?? "null");
  const isAdmin = me?.role === "ADMIN";

  useEffect(() => {
    request<{ hall: string }>(`/api/performances/${slug}`, "GET").then((p) => setHall(p.hall)).catch(() => {});
  }, [slug]);

  useEffect(() => {
    request<SeatGrade[]>(`/api/performances/${slug}/seats`, "GET").then((list) => {
      const map: Record<string, Grade> = {};
      const seen = new Map<string, Grade>();
      list.forEach((s) => {
        const g = { name: s.gradeName, price: s.price, color: s.color };
        map[s.seatId] = g;
        if (!seen.has(s.gradeName)) seen.set(s.gradeName, g);
      });
      setAssign(map);
      setGrades(Array.from(seen.values()));
    }).catch(() => {});
  }, [slug]);

  const ROWS = hall === "1관" ? HALL1_ROWS : HALL2_ROWS;

  function paint(seatId: string) {
    if (!isAdmin || !grades[selected]) return;
    setAssign((prev) => ({ ...prev, [seatId]: grades[selected] }));
  }

  function addGrade() {
    const name = isUnsold ? "미판매석" : gradeName;
    if (!name) return;
    if (grades.some((g) => g.name === name)) {
      alert("이미 있는 등급입니다.");
      return;
    }
    setGrades([...grades, {
      name,
      price: isUnsold ? 0 : gradePrice,
      color: isUnsold ? "#9CA3AF" : gradeColor,
    }]);
    setGradeName("");
    setGradePrice(0);
    setIsUnsold(false);
  }

  function deleteGrade(index: number) {
    const target = grades[index];
    setGrades(grades.filter((_, j) => j !== index));
    setAssign((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((k) => { if (next[k].name === target.name) delete next[k]; });
      return next;
    });
  }

  async function handleSave() {
    const list: SeatGrade[] = Object.entries(assign).map(([seatId, g]) => ({
      seatId, gradeName: g.name, price: g.price, color: g.color,
    }));
    await request(`/api/performances/${slug}/seats`, "PUT", list);
  }

  return (
    <main>
      <div className="mb-8">
        <Link href={`/admin/performances/${slug}`} className="text-sm text-slate-500">← 목록으로</Link>
      </div>

      <div className="mx-auto max-w-3xl" onMouseUp={() => { painting.current = false; }}>
        <h1 className="text-2xl font-bold">좌석 등급 지정</h1>

        {isAdmin ? (
          <>
            <p className="mt-2 text-sm text-slate-500">등급을 선택한 채로 행 이름을 누르면 그 행 전체가 칠해집니다.</p>
            <p className="mt-1 text-sm text-slate-500">좌석을 하나씩 누르거나 드래그해서 바꿀 수도 있습니다.</p>
          </>
        ) : (
          <p className="mt-2 text-sm text-slate-500">좌석 등급을 확인할 수 있습니다.</p>
        )}

        <h2 className="mt-8 text-center text-lg font-bold">등급</h2>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {grades.map((g, i) => (
            <div key={g.name} className={`flex items-center rounded-full px-3 py-1 text-xs font-bold ${isAdmin && selected === i ? "ring-2 ring-black" : ""}`} style={{ backgroundColor: `${g.color}33`, border: `2px solid ${g.color}` }}>
              <button onClick={() => { if (isAdmin) setSelected(i); }}>{g.name} {g.price > 0 ? `${g.price.toLocaleString()}원` : ""}</button>
              {isAdmin && <button onClick={() => deleteGrade(i)} className="ml-2 font-bold">×</button>}
            </div>
          ))}
        </div>

        {isAdmin && (
          <>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
              <input className="rounded-full border border-slate-300 px-4 py-2" placeholder="등급명 (예: VIP석)" value={gradeName} onChange={(e) => setGradeName(e.target.value)} />
              {!isUnsold && <input type="text" inputMode="numeric" className="w-40 rounded-full border border-slate-300 px-4 py-2" placeholder="가격 (예: 33000)" value={gradePrice || ""} onChange={(e) => setGradePrice(Number(e.target.value.replace(/\D/g, "")))} />}
              <label className="flex items-center gap-1">
                <input type="checkbox" checked={isUnsold} onChange={(e) => setIsUnsold(e.target.checked)} />
                미판매석
              </label>
            </div>

            <div className="mt-3 flex items-center justify-center gap-3">
              {!isUnsold && (
                <div className="flex gap-2">
                  {COLORS.map((c) => (
                    <button key={c} type="button" onClick={() => setGradeColor(c)} className={`h-7 w-7 rounded-full ${gradeColor === c ? "ring-2 ring-black" : ""}`} style={{ backgroundColor: c }} />
                  ))}
                </div>
              )}
              <button onClick={addGrade} className="rounded-full border border-slate-300 px-3 py-1 text-xs">+ 등급 추가</button>
            </div>
          </>
        )}

        <div className="mt-8 flex justify-center">
          <div className="space-y-2">
            <p className="py-2 text-center text-sm font-bold">STAGE</p>
            {ROWS.map(({ row, count }) => (
              <div key={row}>
                {hall === "1관" && row === "A" && <p className="py-1 text-center text-xs font-bold">1F</p>}
                {hall === "1관" && row === "K" && <p className="py-1 text-center text-xs font-bold">2F</p>}
                <div className="flex items-center justify-center gap-1">
                  <span className={`w-6 font-bold ${isAdmin ? "cursor-pointer" : ""}`} onClick={() => { for (let i = 1; i <= count; i++) paint(`${row}${i}`); }}>{row}</span>
                  {Array.from({ length: count }, (_, i) => {
                    const seatId = `${row}${i + 1}`;
                    const g = assign[seatId];
                    const isWheelchair = hall === "1관" && row === "I" && (i === 0 || i === 1 || i === 16 || i === 17);
                    return (
                      <span key={seatId} className="flex items-center gap-1">
                        <button onMouseDown={() => { painting.current = true; paint(seatId); }} onMouseEnter={() => { if (painting.current) paint(seatId); }} className="h-6 w-6 rounded-full border-2 text-[10px]"
                          style={{
                            borderColor: g ? g.color : "#CBD5E1",
                            backgroundColor: g ? `${g.color}33` : isWheelchair ? "#BFDBFE" : "#F1F5F9",
                          }} title={seatId}>
                          {isWheelchair ? "♿" : ""}
                        </button>
                        {hall === "1관" && row !== "K" && row !== "L" && row !== "M" && i + 1 === Math.ceil(count / 2) && <span className="w-3" />}
                      </span>
                    );
                  })}
                  <span className="w-6 text-center font-bold">{row}</span>
                </div>
                {hall === "1관" && row === "J" && (
                  <div className="mt-1 flex justify-center gap-8 py-2 text-xs">
                    <span className="rounded border px-3 py-1">GATE 1</span>
                    <span className="w-32 rounded bg-slate-200 py-1 text-center font-bold">CONSOLE</span>
                    <span className="rounded border px-3 py-1">GATE 2</span>
                  </div>
                )}
                {hall === "1관" && row === "M" && (
                  <div className="mt-1 flex justify-center gap-52 py-2 text-xs">
                    <span className="rounded border px-3 py-1">GATE 3</span>
                    <span className="rounded border px-3 py-1">GATE 4</span>
                  </div>
                )}
                {hall === "2관" && row === "C" && (
                  <div className="mt-1 flex items-center justify-between py-2 text-xs">
                    <span className="rounded border border-slate-300 bg-white px-3 py-2 font-bold">GATE 1</span>
                    <span className="text-slate-400">통로</span>
                    <span className="rounded border border-slate-300 bg-white px-3 py-2 font-bold">GATE 2</span>
                  </div>
                )}
              </div>
            ))}

            {hall === "2관" && (
              <div className="flex items-center justify-center gap-1">
                <span className={`w-6 font-bold ${isAdmin ? "cursor-pointer" : ""}`} onClick={() => { ["K1", "K2", "K3", "K4"].forEach((seatId) => paint(seatId)); }}>K</span>
                {["K1", "K2"].map((seatId) => {
                  const g = assign[seatId];
                  return <button key={seatId} onMouseDown={() => { painting.current = true; paint(seatId); }} onMouseEnter={() => { if (painting.current) paint(seatId); }} className="h-6 w-6 rounded-full border-2 text-[10px]"
                    style={{
                      borderColor: g ? g.color : "#9CA3AF",
                      backgroundColor: g ? `${g.color}33` : "#E5E7EB",
                    }} title={seatId}>♿</button>;
                })}
                <span className="mx-4 w-32 rounded bg-slate-200 py-1 text-center text-xs font-bold text-black">CONSOLE</span>
                {["K3", "K4"].map((seatId) => {
                  const g = assign[seatId];
                  return <button key={seatId} onMouseDown={() => { painting.current = true; paint(seatId); }} onMouseEnter={() => { if (painting.current) paint(seatId); }} className="h-6 w-6 rounded-full border-2 text-[10px]"
                    style={{
                      borderColor: g ? g.color : "#9CA3AF",
                      backgroundColor: g ? `${g.color}33` : "#E5E7EB",
                    }} title={seatId}>♿</button>;
                })}
                <span className="w-6 text-center font-bold">K</span>
              </div>
            )}
          </div>
        </div>

        {isAdmin && (
          <div className="mt-12 flex justify-center gap-2">
            <button onClick={() => setShowConfirm(true)} className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-white">저장</button>
            <button onClick={() => setShowCancel(true)} className="rounded-full border border-slate-300 px-4 py-2 text-sm">취소</button>
          </div>
        )}
      </div>

      {showConfirm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="rounded-2xl bg-white p-8 text-center">
            <p>좌석 등급을 저장하시겠습니까?</p>
            <div className="mt-4 flex justify-center gap-3">
              <button onClick={() => setShowConfirm(false)} className="rounded-full border border-slate-300 px-4 py-2 text-sm">취소</button>
              <button onClick={async () => { await handleSave(); router.push(`/admin/performances/${slug}`); }} className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-black">확인</button>
            </div>
          </div>
        </div>
      )}

      {showCancel && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="rounded-2xl bg-white p-8 text-center">
            <p>취소하시겠습니까?</p>
            <p className="mt-1 text-sm text-slate-500">저장되지 않습니다.</p>
            <div className="mt-4 flex justify-center gap-3">
              <button onClick={() => setShowCancel(false)} className="rounded-full border border-slate-300 px-4 py-2 text-sm">계속하기</button>
              <button onClick={() => router.push(`/admin/performances/${slug}`)} className="rounded-full bg-[#FF6B00] px-4 py-2 text-sm font-bold text-black">취소하고 돌아가기</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}