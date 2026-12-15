"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { request } from "@/lib/request";

function GoogleCompleteContent() {
  const params = useSearchParams();
  const googleId = params.get("googleId") ?? "";
  const [name] = useState(params.get("name") ?? "");
  const [phone, setPhone] = useState("");
  const [email] = useState(params.get("email") ?? "");
  const [error, setError] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("");

  function formatPhone(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  }

  async function handleSubmit() {
    if (!googleId) {
      setError("구글 로그인 정보가 없습니다.");
      return;
    }
    try {
      const data = await request<{ id: number; username: string; name: string; phone: string; email: string, birthDate: string, gender: string }>(
        "/api/auth/google/complete",
        "POST",
        { googleId, name, phone, email }
      );
      localStorage.setItem("user", JSON.stringify(data));
      window.location.href = "/";
    } catch (e) {
      setError(e instanceof Error ? e.message : "저장에 실패했습니다.");
    }
  }

  return (
    <main className="mx-auto max-w-md p-10">
      <h1 className="text-xl font-bold">추가 정보를 입력해주세요</h1>
      <p className="mt-2 text-sm text-slate-500">구글 이름: {name}</p>
      <input className="mt-4 w-full rounded border bg-slate-200 p-2" placeholder="이름" value={name} disabled />
      <input className="mt-2 w-full rounded border bg-slate-200 p-2" placeholder="이메일" value={email} disabled />
      <input className="mt-2 w-full rounded border p-2" placeholder="전화번호" value={phone} onChange={(e) => setPhone(formatPhone(e.target.value))} />
      <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="w-full rounded-full border border-gray-300 px-6 py-3 text-sm" />
      <div className="flex gap-2">
        <button type="button" onClick={() => setGender("남")} className={`flex-1 rounded-full border py-3 text-sm ${gender === "남" ? "border-[#FF6B00] bg-orange-50 font-bold" : "border-gray-300"}`}>남</button>
        <button type="button" onClick={() => setGender("여")} className={`flex-1 rounded-full border py-3 text-sm ${gender === "여" ? "border-[#FF6B00] bg-orange-50 font-bold" : "border-gray-300"}`}>여</button>
      </div>
      <button onClick={handleSubmit} disabled={!name || !phone || !email} className="mt-4 w-full rounded bg-[#FF6B00] py-3 text-sm font-bold text-black disabled:bg-slate-300">
        가입 완료
      </button>
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </main>
  );
}

export default function GoogleCompletekPage() {
  return (
    <Suspense>
      <GoogleCompleteContent />
    </Suspense>
  );
}