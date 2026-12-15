"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { request } from "@/lib/request";

function KakaoCallbackContent() {
  const params = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState("");
  const called = useRef(false);

  useEffect(() => {
    const code = params.get("code");
    if (!code) {
      setError("카카오 로그인에 실패했습니다.");
      return;
    }
    if (called.current) return;
    called.current = true;
    request<{ kakaoId: number; nickname: string; registered: boolean }>("/api/auth/kakao", "POST", { code })
      .then(async (info) => {
        if (info.registered) {
          const data = await request<{ id: number; username: string; name: string; phone: string; email: string }>(
            "/api/auth/kakao/login",
            "POST",
            { kakaoId: info.kakaoId }
          );
          localStorage.setItem("user", JSON.stringify(data));
          window.location.href = "/";
        } else {
          router.push(`/auth/kakao/complete?kakaoId=${info.kakaoId}&nickname=${encodeURIComponent(info.nickname)}`);
        }
      })
      .catch((e) => setError(e instanceof Error ? e.message : "카카오 로그인에 실패했습니다."));
  }, [params, router]);

  return (
    <main className="mx-auto max-w-md p-10 text-center">
      <p>카카오 로그인 중입니다...</p>
      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
    </main>
  );
}

export default function KakaoCallbackPage() {
  return (
    <Suspense>
      <KakaoCallbackContent />
    </Suspense>
  );
}