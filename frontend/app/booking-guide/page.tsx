"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";

export default function BookingGuidePage() {
  const [tab, setTab] = useState<"booking" | "cancel">("booking");

  return (
    <main className="flex w-full gap-16 px-32 py-10">
      <Sidebar />
      <div className="flex-1">
        <h1 className="text-center text-2xl font-bold">예매안내</h1>

        <div className="mt-8 flex justify-center gap-2">
          <button
            onClick={() => setTab("booking")}
            className={`rounded px-4 py-2 text-sm font-bold ${tab === "booking" ? "rounded-full bg-[#FF6B00] text-white" : "rounded-full bg-slate-100"}`}>
            예매안내
          </button>
          <button
            onClick={() => setTab("cancel")}
            className={`rounded px-4 py-2 text-sm font-bold ${tab === "cancel" ? "rounded-full bg-[#FF6B00] text-white" : "rounded-full bg-slate-100"}`}>
            취소/변경/환불
          </button>
        </div>

        {tab === "booking" ? (
          <div className="mt-10">
            <section className="flex gap-8 py-8">
              <h2 className="w-48 shrink-0 text-lg font-bold">온라인</h2>
              <p className="text-sm leading-relaxed text-slate-900">
                커튼콜 홈페이지 PC 및 모바일에서 예매 가능하며 예매가능시간은 공연별로 상이하오니 공연별 상세페이지를 참고하여주시기 바랍니다.
              </p>
            </section>

            <section className="flex gap-8 py-8">
              <h2 className="w-48 shrink-0 text-lg font-bold">현장구매</h2>
              <div className="text-sm leading-relaxed text-slate-900">
                <p>- 당일 공연의 해당 회차에 한하여 현장구매가 가능합니다.</p>
                <p>- 1관 매표소 : 공연시작 1시간 30분 전</p>
                <p>- 2관 매표소 : 공연시작 1시간 전</p>
              </div>
            </section>

            <section className="flex gap-8 py-8">
              <h2 className="w-48 shrink-0 text-lg font-bold">예매방법</h2>
              <div className="flex flex-1 items-center gap-2">
                <div className="flex flex-1 flex-col items-center rounded-full border-2 border-dashed px-4 py-6 text-center">
                  <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 20.25a7.5 7.5 0 0115 0" /></svg>
                  <p className="mt-2 text-sm font-bold">회원가입 및 로그인</p>
                </div>
                <span className="text-xl font-bold">&gt;</span>
                <div className="flex flex-1 flex-col items-center rounded-full border-2 border-dashed px-4 py-6 text-center">
                  <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.2-5.2M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" /></svg>
                  <p className="mt-2 text-sm font-bold">공연선택</p>
                </div>
                <span className="text-xl font-bold">&gt;</span>
                <div className="flex flex-1 flex-col items-center rounded-full border-2 border-dashed px-4 py-6 text-center">
                  <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 8.25h18M5.25 5.25h13.5a1.5 1.5 0 011.5 1.5v12a1.5 1.5 0 01-1.5 1.5h-13.5a1.5 1.5 0 01-1.5-1.5v-12a1.5 1.5 0 011.5-1.5z" /></svg>
                  <p className="mt-2 text-sm font-bold">예매일시/좌석 선택</p>
                </div>
                <span className="text-xl font-bold">&gt;</span>
                <div className="flex flex-1 flex-col items-center rounded-full border-2 border-dashed px-4 py-6 text-center">
                  <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9.75h19.5v7.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25v-7.5z" /></svg>
                  <p className="mt-2 text-sm font-bold">결제선택/예매완료</p>
                </div>
              </div>
            </section>

            <section className="flex gap-8 py-8">
              <h2 className="w-48 shrink-0 text-lg font-bold">예매 수수료</h2>
              <div className="text-sm leading-relaxed text-slate-900">
                <p>유료공연예매 : 예매 수수료 없음</p>
                <p>무료공연예매 : 예매 수수료 없음</p>
              </div>
            </section>

            <section className="flex gap-8 py-8">
              <h2 className="w-48 shrink-0 text-lg font-bold">결제방법</h2>
              <p className="text-sm leading-relaxed text-slate-900">신용카드, 무통장 입금, 휴대폰 결제</p>
            </section>
          </div>
        ) : (
          <div className="mt-10">
            <section className="flex gap-8 py-8">
              <h2 className="w-48 shrink-0 text-lg font-bold">취소</h2>
              <p className="text-sm leading-relaxed text-slate-900">
                마이페이지 &gt; 나의 예매내역 &gt; 연동예매내역에서 취소와 환불이 가능합니다.
              </p>
            </section>

            <section className="flex gap-8 py-8">
              <h2 className="w-48 shrink-0 text-lg font-bold">취소 마감시간</h2>
              <div className="text-sm leading-relaxed text-slate-900">
                <p>관람일 전일 (평일/주말/공휴일 오후 5시, 토요일 오전 11시)</p>
                <p>- 관람일 전일 오후 5시 이후(토요일은 오전 11시) 또는 관람일 당일 예매하신 건에 대해서는 예매 후 취소/변경/환불 불가</p>
                <p>- 토요일이 공휴일인 경우 토요일 오전 11시 기준으로 적용됩니다.</p>
              </div>
            </section>

            <section className="flex gap-8 py-8">
              <h2 className="w-48 shrink-0 text-lg font-bold">취소수수료</h2>
              <table className="w-full table-auto border-x-0 border-y-2 border-black text-sm text-slate-900">
                <thead>
                  <tr>
                    <th className="w-48 whitespace-nowrap border-x-0 border-b border-slate-200 px-4 py-2 text-left">구분</th>
                    <th className="whitespace-nowrap border-x-0 border-b border-slate-200 px-4 py-2 text-left">취소 수수료율</th>
                    <th className="border-x-0 border-b border-slate-200 px-4 py-2 text-left">비고</th>
                  </tr>
                </thead>
                <tbody className="break-keep">
                  <tr>
                    <td className="whitespace-nowrap border-x-0 border-b border-slate-200 px-4 py-2">예매 후 7일 이내</td>
                    <td className="whitespace-nowrap border-x-0 border-b border-slate-200 px-4 py-2">없음</td>
                    <td rowSpan={5} className="border-x-0 border-b border-slate-200 px-4 py-2 align-middle">
                      - 예매당일에 취소하는 경우 이외에는 예매수수료가 환불되지 않음. <br />
                      - 예매 후 7일 이내라도 취소시점이 공연일로부터 10일 이내라면 <br />
                      &nbsp;&nbsp;그에 해당하는 취소수수료 부과
                    </td>
                  </tr>
                  <tr>
                    <td className="whitespace-nowrap border-x-0 border-b border-slate-200 px-4 py-2">예매 후 8일 ~ 관람일 10일 전</td>
                    <td className="border-x-0 border-b border-slate-200 px-4 py-2">
                      뮤지컬, 콘서트, 클래식 등 공연권 <br />: 장당 4,000원<br />
                      연극, 전시 등 입장권 <br />: 장당 2,000원<br />
                      (단, 티켓 금액의 10% 이내)
                    </td>
                  </tr>
                  <tr>
                    <td className="whitespace-nowrap border-x-0 border-b border-slate-200 px-4 py-2">관람일 9일 전 ~ 7일 전</td>
                    <td className="whitespace-nowrap border-x-0 border-b border-slate-200 px-4 py-2">티켓금액의 10%</td>
                  </tr>
                  <tr>
                    <td className="whitespace-nowrap border-x-0 border-b border-slate-200 px-4 py-2">관람일 6일 전 ~ 3일 전</td>
                    <td className="whitespace-nowrap border-x-0 border-b border-slate-200 px-4 py-2">티켓금액의 20%</td>
                  </tr>
                  <tr>
                    <td className="whitespace-nowrap border-x-0 border-b border-slate-200 px-4 py-2">관람일 2일 전 ~ 1일 전</td>
                    <td className="whitespace-nowrap border-x-0 border-b border-slate-200 px-4 py-2">티켓금액의 30%</td>
                  </tr>
                </tbody>
              </table>
            </section>

            <section className="flex gap-8 py-8">
              <h2 className="w-48 shrink-0 text-lg font-bold">변경</h2>
              <div className="text-sm leading-relaxed text-slate-900">
                <p>예매 후 각종 변경은 기존 예매 건을 취소하고 원하시는 할인 권종/결제 수단 선택 후 다시 예매를 해 주셔야 합니다.</p>
                <p>- 다만 기존 예매건 취소 시 기간에 따라 취소수수료가 발생할 수 있으며, 예매대기 서비스 등으로 인하여 동일좌석 재예매가 어려울 수 있음을 양지하여 주시기 바랍니다.</p>
              </div>
            </section>

            <section className="flex gap-8 py-8">
              <h2 className="w-48 shrink-0 text-lg font-bold">환불</h2>
              <div className="text-sm leading-relaxed text-slate-900">
                <p>입장권 환불 및 취소는 티켓 예매시 선택한 결제수단으로만 가능합니다.</p>
                <p>- 신용카드 : 예매취소 3~5일 후 해당 카드사에서 승인 내역 취소</p>
                <p>- 무통장입금 : 반드시 예매자 본인 명의의 계좌로만 환불 가능, 환불신청일로부터 영업일 기준 5일 이내 고객 지정계좌로 환불 조치</p>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}