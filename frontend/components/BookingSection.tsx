"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Performance } from "@/lib/performances";
import BookingModal from "@/components/BookingModal";

export default function BookingSection({ performance }: { performance: Performance }) {
  const [showModal, setShowModal] = useState(false);
  const router = useRouter();

  function handleBookingClick() {
  const stored = localStorage.getItem("user");
  if (!stored) {
    alert("예매하려면 로그인이 필요합니다.");
    router.push("/login");
    return;
  }
  setShowModal(true);
  }

  return (
    <div className="mt-8">
      <button
        onClick={handleBookingClick}
        className="rounded-full bg-[#ff6b00] px-10 py-4 text-base font-bold text-white"
      >
        예매하기
    </button>

      {showModal && (
        <BookingModal
          performance={performance}
          onClose={() => setShowModal(false)}
          onConfirm={(date, time) => {
            setShowModal(false);
            router.push(`/performances/${performance.slug}/seats?date=${date}&time=${time}`);
          }}
        />
      )}
    </div>
  );
}