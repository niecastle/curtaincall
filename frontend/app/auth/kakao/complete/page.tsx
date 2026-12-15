"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { request } from "@/lib/request";

function KakaoCompleteContent() {
  const params = useSearchParams();
  const kakaoId = Number(params.get("kakaoId"));
  const nickname = params.get("nickname") ?? "";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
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
    if (!kakaoId) {
      setError("카카오 로그인 정보가 없습니다.");
      return;
    }
    try {
      const data = await request<{ id: number; username: string; name: string; phone: string; email: string, birthDate: string, gender: string }>(
        "/api/auth/kakao/complete",
        "POST",
        { kakaoId, nickname, name, phone, email }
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
      <p className="mt-2 text-sm text-slate-500">카카오 닉네임: {nickname}</p>
      <input className="mt-4 w-full rounded border p-2" placeholder="이름" value={name} onChange={(e) => setName(e.target.value)} />
      <input className="mt-2 w-full rounded border p-2" placeholder="전화번호" value={phone} onChange={(e) => setPhone(formatPhone(e.target.value))} />
      <input className="mt-2 w-full rounded border p-2" placeholder="이메일" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="w-full rounded-full border border-gray-300 px-6 py-3 text-sm" />
      <div className="flex gap-2">
        <button type="button" onClick={() => setGender("남")} className={`flex-1 rounded-full border py-3 text-sm ${gender === "남" ? "border-[#FF6B00] bg-orange-50 font-bold" : "border-gray-300"}`}>남</button>
        <button type="button" onClick={() => setGender("여")} className={`flex-1 rounded-full border py-3 text-sm ${gender === "여" ? "border-[#FF6B00] bg-orange-50 font-bold" : "border-gray-300"}`}>여</button>
      </div>
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
      <button onClick={handleSubmit} disabled={!name || !phone || !email} className="mt-4 w-full rounded bg-[#FF6B00] py-3 text-sm font-bold text-black disabled:bg-slate-300">
        가입 완료
      </button>
    </main>
  );
}

export default function KakaoCompletePage() {
  return (
    <Suspense>
      <KakaoCompleteContent />
    </Suspense>
  );
}