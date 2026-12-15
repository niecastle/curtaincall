"use client";

import { useEffect, useState } from "react";
import { request } from "@/lib/request";
import { loadTossPayments } from "@tosspayments/tosspayments-sdk";

type PaymentFormProps = {
  slug: string;
  title: string;
  date: string;
  time: string;
  seats: string;
};

type Discount = { name: string; rate: number; startDate: string; endDate: string };
type DbPerformance = { title: string; discounts: Discount[] };
type SeatGrade = { seatId: string; gradeName: string; price: number; color: string };
type DiscountOption = { key: string; label: string; rate: number; note: string };

function noteOf(name: string) {
  if (name.includes("재관람")) return "* 현장에 증빙 가능한 티켓을 준비해주세요. 증빙 티켓이 없다면 차액 지불 후 관람이 가능합니다.";
  if (name.includes("할인권")) return "* 현장에 증빙 가능한 할인권을 준비해주세요. 증빙 할인권이 없다면 차액 지불 후 관람이 가능합니다.";
  if (name.includes("장애인") || name.includes("국가유공자")) return "* 예매자 본인의 신분증을 준비해주세요. (복지카드, 국가보훈등록증) 본인이 아닌 경우 관람할 수 없습니다.";
  return "";
}

export default function PaymentForm({ slug, title, date, time, seats }: PaymentFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [error, setError] = useState("");
  const [discountCounts, setDiscountCounts] = useState<Record<string, Record<string, number>>>({});
  const [seatGrades, setSeatGrades] = useState<SeatGrade[]>([]);
  const [discountOptions, setDiscountOptions] = useState<DiscountOption[]>([
    { key: "general", label: "일반", rate: 0, note: "" },
  ]);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      const u = JSON.parse(stored);
      setName(u.name ?? "");
      setPhone(u.phone ?? "");
      setEmail(u.email ?? "");
    }
  }, []);

  useEffect(() => {
    Promise.all([
      request<DbPerformance>(`/api/performances/${slug}`, "GET"),
      request<SeatGrade[]>(`/api/performances/${slug}/seats`, "GET").catch(() => []),
    ])
      .then(([performance, grades]) => {
        setSeatGrades(grades);
        const discounts = (performance.discounts ?? [])
          .filter((d) => d.startDate <= date && date <= d.endDate)
          .sort((a, b) => a.rate - b.rate)
          .map((d, i) => ({
            key: `discount-${i}`,
            label: d.name,
            rate: d.rate / 100,
            note: noteOf(d.name),
          }));
        setDiscountOptions([
          { key: "general", label: "일반", rate: 0, note: "" },
          ...discounts,
        ]);
      })
      .catch(() => {});
  }, [slug, date]);

  const seatList = seats
    ? seats.split(",").map((s) => {
        const [id, grade] = s.split(":");
        return { id, grade };
      })
    : [];

  const seatInfo = new Map(seatGrades.map((s) => [s.seatId, s]));
  const priceOfSeat = (id: string) => seatInfo.get(id)?.price ?? 0;
  const colorOfSeat = (id: string) => seatInfo.get(id)?.color ?? "#38BDF8";
  const total = seatList.reduce((sum, s) => sum + priceOfSeat(s.id), 0);

  const gradeCounts = new Map<string, number>();
  const gradePrices = new Map<string, number>();
  seatList.forEach((s) => {
    gradeCounts.set(s.grade, (gradeCounts.get(s.grade) ?? 0) + 1);
    gradePrices.set(s.grade, priceOfSeat(s.id));
  });
  const grades = [...gradeCounts.keys()];
  const showGrade = grades.length > 1;

  function changeDiscount(grade: string, key: string, delta: number) {
    const used = Object.values(discountCounts[grade] ?? {}).reduce((a, b) => a + b, 0);
    const current = discountCounts[grade]?.[key] ?? 0;
    if (delta > 0 && used >= (gradeCounts.get(grade) ?? 0)) return;
    if (delta < 0 && current <= 0) return;
    setDiscountCounts({
      ...discountCounts,
      [grade]: { ...discountCounts[grade], [key]: current + delta },
    });
  }

  const discountAmount = Math.round(
    grades.reduce((sum, grade) => {
      const price = gradePrices.get(grade) ?? 0;
      return sum + discountOptions.reduce(
        (s, opt) => s + (discountCounts[grade]?.[opt.key] ?? 0) * price * opt.rate,
        0
      );
    }, 0)
  );
  const finalTotal = total - discountAmount;
  const allocated = grades.reduce(
    (sum, grade) => sum + Object.values(discountCounts[grade] ?? {}).reduce((a, b) => a + b, 0),
    0
  );

  async function handlePayment() {
    try {
      const stored = localStorage.getItem("user");
      const u = stored ? JSON.parse(stored) : null;
      const res = await request<{ orderId: string }>("/api/bookings", "POST", {
        userId: u?.id,
        performanceSlug: slug,
        performanceTitle: title,
        date,
        time,
        seats,
        totalAmount: total,
        discountAmount,
        finalAmount: finalTotal,
      });
      setOrderId(res.orderId);

      const tossPayments = await loadTossPayments(
        process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY as string
      );
      const payment = tossPayments.payment({ customerKey: `user-${u?.id}` });
      await payment.requestPayment({
        method: "CARD",
        amount: { currency: "KRW", value: finalTotal },
        orderId: res.orderId,
        orderName: title,
        successUrl: `${window.location.origin}/performances/${slug}/payment/success`,
        failUrl: `${window.location.origin}/performances/${slug}/payment/fail`,
        customerEmail: email,
        customerName: name,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "결제에 실패했습니다.");
    }
  }

  if (done) {
    return (
      <div className="rounded border p-6 text-center">
        <p className="text-lg font-bold text-slate-800">예매가 완료되었습니다.</p>
        <p className="text-sm text-slate-500">주문번호: {orderId}</p>
        <p className="mt-2 text-sm text-slate-500">
          {title} / {date} {time} / {seatList.map((s) => s.id).join(", ")}
        </p>
        <p className="mt-2 text-sm text-slate-500">이건 가짜 결제예요. 진짜 돈이 나가지 않았어요.</p>
      </div>
    );
  }

  return (
    <div className="flex gap-8">
      <div className="flex-1">
        <div className="flex-1">
          <h2 className="text-lg font-bold">선택된 좌석</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {seatList.map((s) => (
              <span
                key={s.id}
                style={{
                  borderColor: colorOfSeat(s.id),
                  backgroundColor: `${colorOfSeat(s.id)}33`,
                }}
                className="rounded-full border-2 px-4 py-2 text-base font-bold"
              >
                {showGrade ? `${s.grade}석 | ${s.id}` : s.id}
              </span>
            ))}
          </div>
        </div>

        <h2 className="mt-10 text-lg font-bold">할인 선택</h2>
        <div className="mt-4 rounded-2xl bg-slate-50 p-4">
          {grades.map((grade) => (
            <div key={grade} className="mt-2 first:mt-0">
              <p className="text-lg font-bold">{showGrade ? `${grade}석 ` : ""}{gradeCounts.get(grade)}매</p>
              {discountOptions.map((opt) => {
                const count = discountCounts[grade]?.[opt.key] ?? 0;
                const price = gradePrices.get(grade) ?? 0;
                const used = Object.values(discountCounts[grade] ?? {}).reduce((a, b) => a + b, 0);
                return (
                  <div key={opt.key}>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-full border border-slate-300 bg-white px-4 py-3 font-medium">
                      <span>{opt.label}</span>
                      <span className="flex items-center gap-3">
                        <span className="text-slate-500">{Math.round(price * (1 - opt.rate)).toLocaleString()}원</span>
                        <button onClick={() => changeDiscount(grade, opt.key, -1)} className="h-7 w-7 rounded-full bg-slate-100 font-bold">-</button>
                        <span className="w-4 text-center font-bold">{count}</span>
                        <button
                          onClick={() => changeDiscount(grade, opt.key, 1)}
                          disabled={used >= (gradeCounts.get(grade) ?? 0)}
                          className="h-7 w-7 rounded-full bg-slate-100 font-bold disabled:opacity-50"
                        >
                          +
                        </button>
                      </span>
                    </div>
                    {count > 0 && opt.note && (
                      <p className="mt-1 px-4 text-xs text-red-500">{opt.note}</p>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="w-80 shrink-0">
        <h2 className="mb-4 text-lg font-bold text-slate-800">예매자 정보 <span className="text-red-500">*</span></h2>
        <div className="space-y-3 rounded-xl p-4">
          <div className="flex items-center gap-4">
            <label className="w-20 shrink-0 text-base">예매자</label>
            <input value={name} disabled className="flex-1 rounded-xl border border-slate-300 bg-slate-100 px-3 py-2" />
          </div>
          <div className="flex items-center gap-4">
            <label className="w-20 shrink-0 text-base">이메일</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} className="flex-1 rounded-xl border border-slate-300 px-3 py-2" />
          </div>
          <div className="flex items-center gap-4">
            <label className="w-20 shrink-0 text-base">휴대폰</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="flex-1 rounded-xl border border-slate-300 px-3 py-2" />
          </div>
        </div>
        <p className="mt-2 whitespace-nowrap text-sm text-slate-500">티켓 수령 및 본인 확인을 위해 정확한 정보를 입력해주세요.</p>

        <div className="mb-6 mt-10">
          <h2 className="mb-4 text-lg font-bold text-slate-800">티켓 수령 방법</h2>
          <button className="rounded-full border-2 border-[#FF6B00] bg-orange-100 px-4 py-2 text-sm font-bold text-black">현장수령</button>
          <p className="mt-4 text-sm text-slate-500">
            예매 시 부여된 예약번호로 <br />관람 당일 티켓을 수령해 입장합니다.
          </p>
        </div>

        <div className="mb-6 mt-10">
          <p className="mb-4 text-right text-sm font-bold">
            할인 {discountAmount.toLocaleString()}원 / 최종 결제 {finalTotal.toLocaleString()}원
          </p>
          <button
            onClick={handlePayment}
            disabled={!name || !phone || !email || allocated !== seatList.length}
            className="w-full rounded-full bg-[#FF6B00] py-3 font-bold text-white disabled:bg-slate-300"
          >
            최종 결제하기
          </button>
          {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
        </div>
      </div>
    </div>
  );
}