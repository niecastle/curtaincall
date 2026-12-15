"use client";

import { useState } from "react";
import Link from "next/link";
import { request } from "@/lib/request";

type LoginResponse = {
  id: number;
  username: string;
  name: string;
  phone: string;
  email: string;
  role: string;
};

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleLogin() {
    try {
      const data = await request<LoginResponse>("/api/auth/login", "POST", { username, password });
      localStorage.setItem("user", JSON.stringify(data));
      window.location.href =
        data.role === "ADMIN" || data.role === "MANAGER" ? "/admin" : "/";
    } catch (e) {
      setError(e instanceof Error ? e.message : "지금은 로그인할 수 없습니다. 잠시 후 다시 시도해주세요.");
    }
  }

  return (
    <main className="mx-auto max-w-md p-10">
      <h1 className="mb-6 text-center text-2xl font-bold text-slate-800">로그인</h1>
      <form onSubmit={(e) => { e.preventDefault(); handleLogin(); }}>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-12 shrink-0 text-sm font-bold">ID</span>
            <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="아이디" className="w-full rounded-full border border-gray-300 px-6 py-2 text-sm" />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-12 shrink-0 text-sm font-bold">PW</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="비밀번호" className="w-full rounded-full border border-gray-300 px-6 py-2 text-sm" />
          </div>
        </div>
        {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
        <button type="submit" className="mt-4 w-full rounded-full bg-[#FF6B00] py-3 text-sm font-bold text-white">
          로그인
        </button>
      </form>

      <a
        href={`https://kauth.kakao.com/oauth/authorize?client_id=${process.env.NEXT_PUBLIC_KAKAO_REST_API_KEY}&redirect_uri=${process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI}&response_type=code`}
        className="mt-10 flex w-full items-center justify-center gap-2 rounded-full bg-yellow-300 py-3 text-sm font-bold text-slate-800">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 3C6.5 3 2 6.6 2 11c0 2.6 1.6 4.9 4 6.3L5 21l3.8-2.1c1 .3 2.1.4 3.2.4 5.5 0 10-3.6 10-8s-4.5-8-10-8z" />
        </svg>
        카카오로 로그인
      </a>
      <a
        href={`https://accounts.google.com/o/oauth2/v2/auth?client_id=${process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}&redirect_uri=${process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI}&response_type=code&scope=openid%20email%20profile`}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-full border border-gray-300 bg-white py-3 text-sm font-bold text-slate-800">
        <svg className="h-5 w-5" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.2 3.7-8.8z" />
          <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-6-2.2-7-5.1l-3.9 3C3.1 21.3 7.2 24 12 24z" />
          <path fill="#FBBC05" d="M5 14.3c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3l-3.9-3C.4 8.2 0 10 0 12s.4 3.8 1.1 5.3l3.9-3z" />
          <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.2 0 3.1 2.7 1.1 6.7l3.9 3c1-2.9 3.8-5 7-5z" />
        </svg>
        구글로 로그인
      </a>
      <p className="mt-4 text-center text-sm text-slate-500">
        아직 계정이 없나요? <Link href="/signup" className="font-bold text-slate-800">회원가입</Link>
      </p>
    </main>
  );
}