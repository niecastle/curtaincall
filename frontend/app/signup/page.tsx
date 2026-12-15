"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { request } from "@/lib/request";

export default function SignupPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("");
  const [done, setDone] = useState(false);

  async function handleSignup() {
    try {
      await request("/api/auth/signup", "POST", { username, password, name, phone, email, birthDate, gender });
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "회원가입에 실패했습니다.");
    }
  }

  const formatPhone = (v: string) => {
    const d = v.replace(/\D/g, "").slice(0, 11);
    if (d.length <= 3) return d;
    if (d.length <= 7) return `${d.slice(0, 3)}-${d.slice(3)}`;
    return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
  };

  const fields = [
    { label: "아이디", value: username, set: setUsername, type: "text", ph: "" },
    { label: "비밀번호", value: password, set: setPassword, type: "password", ph: "4자 이상 입력해주세요." },
    { label: "이름", value: name, set: setName, type: "text", ph: "" },
    { label: "전화번호", value: phone, set: setPhone, type: "text", ph: "숫자만 입력해주세요." },
    { label: "이메일", value: email, set: setEmail, type: "email", ph: "" },
    { label: "생년월일", value: birthDate, set: setBirthDate, type: "date", ph: ""},
  ];

  return (
    <main className="mx-auto max-w-md p-10">
      <h1 className="mb-6 text-center text-2xl font-bold text-slate-800">회원가입</h1>
      <form onSubmit={(e) => { e.preventDefault(); handleSignup(); }}>
        <div className="space-y-2">
          {fields.map((f) => (
            <div key={f.label} className="flex items-center gap-2">
              <span className="w-16 shrink-0 text-sm font-bold">{f.label}</span>
              <input
                type={f.type}
                value={f.value}
                onChange={(e) => f.set(f.label === "전화번호" ? formatPhone(e.target.value) : e.target.value)}
                placeholder={f.ph}
                className="flex-1 rounded-full border border-gray-300 px-6 py-3 text-sm"
              />
            </div>
          ))}
          <div className="flex items-center gap-2">
            <span className="w-16 shrink-0 text-sm font-bold">성별</span>
            <div className="flex flex-1 gap-2">
              <button type="button" onClick={() => setGender("남")} className={`flex-1 rounded-full border py-3 text-sm ${gender === "남" ? "border-[#FF6B00] bg-orange-50 font-bold" : "border-gray-300"}`}>남</button>
              <button type="button" onClick={() => setGender("여")} className={`flex-1 rounded-full border py-3 text-sm ${gender === "여" ? "border-[#FF6B00] bg-orange-50 font-bold" : "border-gray-300"}`}>여</button>
            </div>
          </div>
        </div>
        {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
        <button type="submit" className="mt-4 w-full rounded-full bg-[#FF6B00] py-3 text-sm font-bold text-white">
          회원가입
        </button>
      </form>

      {done && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="mx-4 w-full max-w-sm rounded-2xl bg-white p-6 text-center">
            <h2 className="text-lg font-bold">회원가입이 완료되었습니다.</h2>
            <button onClick={() => router.push("/login")} className="mt-6 rounded-full bg-[#FF6B00] px-6 py-2 text-sm font-bold text-white">
              확인
            </button>
          </div>
        </div>
      )}
    </main>
  );
}