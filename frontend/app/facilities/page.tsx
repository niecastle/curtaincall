"use client";

import Sidebar from "@/components/Sidebar";
import { useState } from "react";

export default function FacilitiesPage() {
  const [open, setOpen] = useState(false);

  return (
    <main className="flex w-full gap-16 px-32 py-10">
      <Sidebar />
      <div className="flex-1">
      <h1 className="text-center text-2xl font-bold">편의시설</h1>
      <div className="mt-16 space-y-12 text-center">

       <section className="flex flex-col items-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
            <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="9" />
            <path strokeLinecap="round" d="M12 11v5M12 8h.01" />
            </svg>
        </span>
        <h2 className="mt-4 text-xl font-bold">인포메이션</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-900">
            공간안내, 극장 안내서비스 등 고객 편의를 위한 업무를 
            <br />
            대면으로 친절하고 신속하게 제공합니다.
        </p>
        <p className="mt-4 text-sm text-slate-900">
            <span className="font-bold">위치안내</span>
            <span className="mx-2 text-slate-300">|</span>
            극장 커튼콜 로비
        </p>
        <p className="mt-1 text-sm text-slate-900">
            <span className="font-bold">이용시간</span>
            <span className="mx-2 text-slate-300">|</span>
            12:00 - 22:00
        </p>
        </section>

        <section className="flex flex-col items-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
            <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3a2 2 0 100 4 2 2 0 000-4zM12 7v3m0 0c-4 0-6 2-6 5v6h12v-6c0-3-2-5-6-5z" />
            </svg>
          </span>
          <h2 className="mt-4 text-xl font-bold">물품보관소</h2>
          <p className="mt-2 text-sm font-bold">물품보관소 유실물 처리 규정</p>
          <ul className="mt-2 list-disc pl-5 text-left text-sm leading-relaxed text-slate-900">
            <li>물품보관 : 객석 내 가지고 들어갈 수 없는 물품 보관</li>
            <li>오페라글라스 현장 대여, 무릎담요 대여</li>
            <li>분실물 보관(최대 2개월)</li> 
          </ul>
            <button
            onClick={() => setOpen(true)}
            className="mt-4 text-sm text-slate-800 underline"
            >
            🔎 분실물 관련 자세한 사항은 유실물 처리 규정 확인
            </button>

            {open && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setOpen(false)}>
                <div className="mx-4 w-full max-w-lg rounded bg-white p-6 text-left" onClick={(e) => e.stopPropagation()}>
                <h3 className="text-lg font-bold">유실물 처리 규정</h3>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-900">
                    <li>분실물은 습득일로부터 최대 2개월간 보관합니다.</li>
                    <li>보관 기간이 지난 분실물은 폐기하거나 기증 처리합니다.</li>
                    <li>분실물 수령 시 본인 확인을 위해 신분증을 지참해 주세요.</li>
                    <li>귀중품(지갑, 휴대폰, 노트북 등)은 물품보관소에 맡겨 주세요.</li>
                    <li>분실물 문의는 공연 당일 물품보관소, 그 외에는 극단 커튼콜로 연락해 주세요.</li>
                </ul>
                <div className="mt-6 flex justify-end">
                  <button onClick={() => setOpen(false)} className="rounded bg-[#FF6B00] px-4 py-2 text-sm font-bold text-black">
                    닫기
                  </button>
                </div>
                </div>
            </div>
            )}
          <p className="mt-4 text-sm text-slate-900">
            <span className="font-bold">위치안내</span>
            <span className="mx-2 text-slate-300">|</span>
            극장 커튼콜 2층
          </p>
          <p className="mt-1 text-sm text-slate-900">
            <span className="font-bold">이용시간</span>
            <span className="mx-2 text-slate-300">|</span>
            공연 1시간 전 - 공연 종료시
          </p>
        </section>

        <section className="flex flex-col items-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
            <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 8h12v6a4 4 0 01-4 4H8a4 4 0 01-4-4V8zM16 9h2a2 2 0 010 4h-2M7 21h6" />
            </svg>
          </span>
          <h2 className="mt-4 text-xl font-bold">Cafe Velvet</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-900">
            공연 전후로 여유롭게 쉴 수 있는 극장 카페입니다.
            <br />
            커피, 차, 음료와 간단한 디저트를 판매하며, 
            <br />
            공연 시작 전에는 자리에서 마실 수 있는 음료만 테이크아웃이 가능합니다.
          </p>
          <p className="mt-4 text-sm text-slate-900">
            <span className="font-bold">위치안내</span>
            <span className="mx-2 text-slate-300">|</span>
            극장 커튼콜 로비
          </p>
          <p className="mt-1 text-sm text-slate-900">
            <span className="font-bold">이용시간</span>
            <span className="mx-2 text-slate-300">|</span>
            10:00 - 20:00
          </p>
        </section>
      </div>
    </div>
    </main>
  );
}