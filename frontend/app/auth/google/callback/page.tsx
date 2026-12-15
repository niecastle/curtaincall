"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { request } from "@/lib/request";

function GoogleCallbackContent() {
  const params = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState("");
  const called = useRef(false);

  useEffect(() => {
    const code = params.get("code");
    if (!code) {
      setError("구글 로그인에 실패했습니다.");
      return;
    }
    if (called.current) return;
    called.current = true;
    request<{ googleId: string; name: string; email: string; registered: boolean }>("/api/auth/google", "POST", { code })
      .then(async (info) => {
        if (info.registered) {
          const data = await request<{ id: number; username: string; name: string; phone: string; email: string }>(
            "/api/auth/google/login",
            "POST",
            { googleId: info.googleId }
          );
          localStorage.setItem("user", JSON.stringify(data));
          window.location.href = "/";
        } else {
          router.push(`/auth/google/complete?googleId=${encodeURIComponent(info.googleId)}&name=${encodeURIComponent(info.name)}&email=${encodeURIComponent(info.email)}`);
        }
      })
      .catch((e) => setError(e instanceof Error ? e.message : "구글 로그인에 실패했습니다."));
  }, [params, router]);

  return (
    <main className="mx-auto max-w-md p-10 text-center">
      <p>구글 로그인 중입니다...</p>
      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
    </main>
  );
}

export default function GoogleCallbackPage() {
  return (
    <Suspense>
      <GoogleCallbackContent />
    </Suspense>
  );
}