"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { request } from "@/lib/request";

function PaymentSuccessContent() {
  const params = useSearchParams();
  const orderId = params.get("orderId") ?? "";
  const paymentKey = params.get("paymentKey") ?? "";
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const called = useRef(false);

  useEffect(() => {
    if (!orderId || !paymentKey) {
      setError("결제 정보가 없습니다.");
      return;
    }
    if (called.current) return;
    called.current = true;

    request(`/api/bookings/${orderId}/confirm`, "POST", { paymentKey })
      .then(() => setDone(true))
      .catch((e) =>
        setError(e instanceof Error ? e.message : "결제 확인에 실패했습니다.")
      );
  }, [orderId, paymentKey]);

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-7xl flex-col items-center justify-center px-4 py-10 text-center">
      <h1 className="text-3xl font-bold md:text-4xl">
        {done ? "결제가 완료되었습니다" : "결제를 확인하고 있습니다"}
      </h1>
      <p className="mt-4 text-sm text-slate-500">
        예매 내역은 마이페이지에서 자세히 확인할 수 있습니다.
      </p>
      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
      {done && (
        <Link
          href="/mypage/bookings"
          className="mt-10 rounded-full bg-[#FF6B00] px-10 py-4 text-base font-bold text-white"
        >
          예매내역 확인하기
        </Link>
      )}
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense>
      <PaymentSuccessContent />
    </Suspense>
  );
}