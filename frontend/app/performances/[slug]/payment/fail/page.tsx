import Link from "next/link";

export default function PaymentFailPage() {
  return (
    <main className="mx-auto max-w-2xl p-10 text-center">
      <h1 className="text-2xl font-bold">결제에 실패했습니다</h1>
      <p className="mt-4 text-sm text-slate-500">결제가 취소되었거나 실패했습니다. 다시 시도해주세요.</p>
      <Link 
        href="/" 
        className="mt-10 rounded-full bg-[#FF6B00] px-10 py-4 text-base font-bold text-white">
        메인으로 가기
      </Link>
    </main>
  );
}