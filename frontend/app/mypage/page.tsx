"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { request } from "@/lib/request";

export default function MyPage() {
  const [user, setUser] = useState<any>(null);
  const [tab, setTab] = useState<"info" | "password">("info");
  const [editing, setEditing] = useState(false);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [newPw2, setNewPw2] = useState("");

  const [pwError, setPwError] = useState("");
  const [pwDone, setPwDone] = useState(false);

  const handleSave = async () => {
    if (!user) return;
    await request("/api/auth/me", "PUT", {
      username: user.username,
      phone,
      email,
    });
    localStorage.setItem("user", JSON.stringify({ ...user, phone, email }));
    setUser({ ...user, phone, email });
    setEditing(false);
  };

  const handleChangePw = async () => {
    if (!user) return;
    if (newPw !== newPw2) {
      setPwError("새 비밀번호가 일치하지 않습니다.");
      return;
    }
    try {
      await request("/api/auth/change-password", "POST", {
        username: user.username,
        currentPassword: currentPw,
        newPassword: newPw,
      });
      setPwError("");
      setCurrentPw("");
      setNewPw("");
      setNewPw2("");
      setPwDone(true);
    } catch (e) {
      setPwError(
        e instanceof Error ? e.message : "현재 비밀번호가 맞지 않습니다."
      );
    }
  };

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      const u = JSON.parse(stored);
      if (u) {
        setUser(u);
        setPhone(u.phone ?? "");
        setEmail(u.email ?? "");
      }
    }
  }, []);

  if (!user) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10">
        로그인이 필요합니다.
      </main>
    );
  }

  const isSocial =
    user.username?.startsWith("kakao_") ||
    user.username?.startsWith("google_");

  return (
    <main className="flex w-full gap-16 px-24 py-10">
      <Sidebar />
      <div className="flex-1">
        <h1 className="text-2xl font-bold">회원 정보</h1>

        <div className="mt-6 flex gap-2 border-b border-slate-200">
          <button
            onClick={() => setTab("info")}
            className={`px-4 py-2 text-sm font-bold ${
              tab === "info"
                ? "border-b-2 border-[#FF6B00] text-[#FF6B00]"
                : "text-slate-500"
            }`}
          >
            회원정보 수정
          </button>
          {!isSocial && (
            <button
              onClick={() => setTab("password")}
              className={`px-4 py-2 text-sm font-bold ${
                tab === "password"
                  ? "border-b-2 border-[#FF6B00] text-[#FF6B00]"
                  : "text-slate-500"
              }`}
            >
              비밀번호 변경
            </button>
          )}
        </div>

        {tab === "info" && (
          <>
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-4">
                <span className="w-28 shrink-0 whitespace-nowrap text-sm font-bold">
                  이름
                </span>
                <span className="w-80 rounded-full border border-slate-300 bg-slate-100 px-3 py-2 text-sm">
                  {user.name}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="w-28 shrink-0 whitespace-nowrap text-sm font-bold">
                  아이디
                </span>
                <span className="w-80 rounded-full border border-slate-300 bg-slate-100 px-3 py-2 text-sm">
                  {user.username}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="w-28 shrink-0 whitespace-nowrap text-sm font-bold">
                  전화번호
                </span>
                {editing ? (
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-80 rounded-full border border-slate-300 px-3 py-2 text-sm"
                  />
                ) : (
                  <span className="w-80 rounded-full border border-slate-300 px-3 py-2 text-sm">
                    {phone}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-4">
                <span className="w-28 shrink-0 whitespace-nowrap text-sm font-bold">
                  이메일
                </span>
                {editing ? (
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-80 rounded-full border border-slate-300 px-3 py-2 text-sm"
                  />
                ) : (
                  <span className="w-80 rounded-full border border-slate-300 px-3 py-2 text-sm">
                    {email}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              {editing ? (
                <button
                  onClick={handleSave}
                  className="rounded-full border-2 border-[#FF6B00] px-6 py-3 text-sm text-black"
                >
                  완료
                </button>
              ) : (
                <button
                  onClick={() => setEditing(true)}
                  className="rounded-full bg-[#FF6B00] px-6 py-3 text-sm font-bold text-white"
                >
                  회원 정보 수정
                </button>
              )}
            </div>
          </>
        )}

        {tab === "password" && !isSocial && (
          <div className="mt-6 space-y-3">
            <div>
              <div className="flex items-center gap-4">
                <span className="w-28 shrink-0 whitespace-nowrap text-sm font-bold">
                  현재 비밀번호
                </span>
                <input
                  type="password"
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  className="w-80 rounded-full border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              {pwError && (
                <p className="mt-1 pl-32 text-xs text-red-500">{pwError}</p>
              )}
            </div>
            <div className="flex items-center gap-4">
              <span className="w-28 shrink-0 whitespace-nowrap text-sm font-bold">
                새 비밀번호
              </span>
              <input
                type="password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                className="w-80 rounded-full border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-center gap-4">
              <span className="w-28 shrink-0 whitespace-nowrap text-sm font-bold">
                새 비밀번호 확인
              </span>
              <input
                type="password"
                value={newPw2}
                onChange={(e) => setNewPw2(e.target.value)}
                className="w-80 rounded-full border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="mt-4 flex gap-2">
              <button
                onClick={handleChangePw}
                className="rounded-full bg-[#FF6B00] px-6 py-3 text-sm font-bold text-white"
              >
                비밀번호 변경하기
              </button>
            </div>
          </div>
        )}
      </div>

      {pwDone && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
          onClick={() => setPwDone(false)}
        >
          <div
            className="mx-4 w-full max-w-sm rounded-2xl bg-white p-6 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold">비밀번호가 변경되었습니다.</h2>
            <button
              onClick={() => setPwDone(false)}
              className="mt-6 rounded-full bg-[#FF6B00] px-6 py-2 text-sm font-bold text-black"
            >
              확인
            </button>
          </div>
        </div>
      )}
    </main>
  );
}