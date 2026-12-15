import Sidebar from "@/components/Sidebar";

export default function RentalPage() {
  return (
    <main className="flex w-full gap-12 px-32 py-10">
      <Sidebar />
      <div className="flex-1">      
      <h1 className="text-center text-2xl font-bold">대관</h1>

      <div className="mt-10">
        <section className="flex gap-8 py-8">
          <h2 className="w-48 shrink-0 text-lg font-bold">대관 절차</h2>
          <div className="flex flex-1 items-center gap-2">
            <div className="flex flex-1 flex-col items-center rounded-full border-2 border-dashed px-4 py-6 text-center">
              <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6M9 16h6M9 8h6M5 3h14a1 1 0 011 1v16a1 1 0 01-1 1H5a1 1 0 01-1-1V4a1 1 0 011-1z" /></svg>
              <p className="mt-2 text-sm font-bold">대관공고 및 신청</p>
            </div>
            <span className="text-xl font-bold">&gt;</span>
            <div className="flex flex-1 flex-col items-center rounded-full border-2 border-dashed px-4 py-6 text-center">
              <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M12 3a9 9 0 100 18 9 9 0 000-18z" /></svg>
              <p className="mt-2 text-sm font-bold">심의</p>
            </div>
            <span className="text-xl font-bold">&gt;</span>
            <div className="flex flex-1 flex-col items-center rounded-full border-2 border-dashed px-4 py-6 text-center">
              <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.5-4.5L18 8v8l-7.5 4.5L3 16V8zM3 8l7.5 4.5L18 8M10.5 12v8.5" /></svg>
              <p className="mt-2 text-sm font-bold">승인통보</p>
            </div>
            <span className="text-xl font-bold">&gt;</span>
            <div className="flex flex-1 flex-col items-center rounded-full border-2 border-dashed px-4 py-6 text-center">
              <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 20.25a7.5 7.5 0 0115 0" /></svg>
              <p className="mt-2 text-sm font-bold">계약</p>
            </div>
            <span className="text-xl font-bold">&gt;</span>
            <div className="flex flex-1 flex-col items-center rounded-full border-2 border-dashed px-4 py-6 text-center">
              <svg className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9.75h19.5v7.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25v-7.5z" /></svg>
              <p className="mt-2 text-sm font-bold">대관료 납부</p>
            </div>
          </div>
        </section>

        <section className="flex gap-8 py-8">
          <h2 className="w-48 shrink-0 text-lg font-bold">대관 양식</h2>
          <div className="flex flex-col items-start gap-2">
            <button type="button" className="px-0 py-1 text-sm hover:underline">| &nbsp;대관신청서 (1관).hwp</button>
            <button type="button" className="px-0 py-1 text-sm hover:underline">| &nbsp;대관신청서 (2관).hwp</button>
            <button type="button" className="px-0 py-1 text-sm hover:underline">| &nbsp;공연계획서.hwp</button>
            <button type="button" className="px-0 py-1 text-sm hover:underline">| &nbsp;부대설비 사용 신청서.hwp</button>
          </div>
        </section>

        <section className="flex gap-8 py-8">
          <h2 className="w-48 shrink-0 text-lg font-bold">대관 문의</h2>
          <div className="text-sm leading-relaxed text-slate-900">
            <p>공연사업팀 02-1234-5678</p>
            <p>이메일 rental@curtaincall.com</p>
          </div>
        </section>
      </div>
      </div>
    </main>
  );
}