"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";

const faqs = [
  {
    q: "티켓 수령방법 변경",
    a: "배송은 공연일 12일 전 예매분에 한해 배송 신청 가능하며, 할인 받은 예매건 또는 공연특성에 따라 배송 접수가 불가할 수 있습니다.\n 티켓 배송요금이 있으니 참고 부탁드립니다.",
  },
  {
    q: "할인율 변경",
    a: "할인율 변경은 불가능합니다. 예매하신 공연에서 할인율을 변경하고자 하시면 기존 예매건을 취소하고 원하시는 할인율 선택 후 다시 예매를 해 주셔야 합니다. \n ※ 다만 기존 예매건 취소 시 예매대기 서비스 등으로 인하여 동일좌석 재예매가 어려울 수 있음을 양지하여주시기 바랍니다.",
  },
  {
    q: "결제수단 변경",
    a: "결제 수단 변경은 불가능합니다. 예매하신 공연에서 결제수단을 변경하고자 하시면 기존 예매건을 취소하고 원하시는 결제수단으로 다시 예매를 해 주셔야 합니다. \n ※ 다만 기존 예매건 취소 시 예매대기 서비스 등으로 인하여 동일좌석 재예매가 어려울 수 있음을 양지하여주시기 바랍니다.",
  },
  {
    q: "현금영수증 신청",
    a: "현금영수증은 예매일 기준 3개월 이내의 예매건에 한해 홈페이지에서 발급 가능합니다. \n 커튼콜 홈페이지 예매건: 홈페이지 로그인 > 마이페이지 > 예매확인/취소 > 해당되는 건 선택 > 증빙서류발급. \n 이때, 현금영수증 발급일은 입금 날짜가 아닌 신청일 기준인 점 참고 바랍니다.",
  },
  {
    q: "환불계좌 불일치",
    a: "환불계좌 불일치의 경우는 아래 두 가지 경우입니다. 1. 환불계좌를 잘못 입력하는 경우 2. 본인명의의 계좌를 입력하지 않는 경우. \n 고객님께서 직접 고객센터에 환불계좌 재접수 해주셔서 환불 정보를 수정해 주셔야합니다. 고객센터 02-1234-5678 입니다.",
  },
  {
    q: "예매확인",
    a: "커튼콜 홈페이지에서 예매했을 경우 커튼콜 홈페이지 내에서만 예매내역 확인 가능합니다. \n NOL 티켓, YES24 등 예매처에서 보이지 않더라도 이는 오류가 아니며, 커튼콜 홈페이지 > 마이페이지를 확인 해주시기 바랍니다.",
  },
  {
    q: "휠체어석",
    a: "네. 1관 1층 I열 양쪽 끝과 2관 K열 양쪽 끝에 휠체어석이 있습니다.",
  },
];

export default function FaqPage() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <main className="flex w-full gap-16 px-32 py-10">
      <Sidebar />
      <div className="flex-1">
      <h1 className="text-center text-2xl font-bold">자주 묻는 질문</h1>
      <div className="mt-10 divide-y divide-slate-200 border-y-2 border-black">
        {faqs.map((item, idx) => (
            <div key={idx} className="py-2">
                <button
                onClick={() => setOpen(open === idx ? null : idx)}
                className="flex w-full items-center gap-3 px-2 py-4 text-left"
                >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.2-5.2M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
                    </svg>
                </span>
                <span className="flex-1 font-bold">{item.q}</span>
                <span>{open === idx ? "−" : "+"}</span>
                </button>
                {open === idx && (
                <p className="whitespace-pre-line mb-4 rounded bg-slate-100 px-4 py-4 text-sm leading-relaxed text-slate-900">{item.a}</p>
                )}
            </div>
        ))}
      </div>
      </div>
    </main>
  );
}