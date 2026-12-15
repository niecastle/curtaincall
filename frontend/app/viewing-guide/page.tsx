import Sidebar from "@/components/Sidebar";

export default function ViewingGuidePage() {
  return (
    <main className="flex w-full gap-12 px-32 py-10">
      <Sidebar />
      <div className="flex-1">   
      <h1 className="text-center text-2xl font-bold">관람안내</h1>
      <div className="mt-10 space-y-10">
        <section className="flex gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-2xl">🔇</span>
          <div>
            <h2 className="text-lg font-bold">감상을 방해할 만한 행동 삼가</h2>
            <ul className="mt-2 list-disc pl-5 text-sm leading-relaxed text-slate-900">
              <li>객석 내 음식물 반입 및 섭취</li>
              <li>공연 중 옆 사람과의 대화</li>
              <li>공연 중 서서 관람하는 행위</li>
              <li>지정석 이외의 자리에 앉는 행위</li>
              <li>음주 후 공연 관람</li>
            </ul>
          </div>
        </section>

        <section className="flex gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-2xl">⏰</span>
          <div>
            <h2 className="text-lg font-bold">공연장 도착은 30분 전, 객석 입장은 10분 전</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-900">
              원칙적으로 공연 시작 이후 공연장 입장은 금지이나 지연 관객을 위한 입장이 있다면 안내원의 안내에 따라 빈좌석에 착석하여주시고 휴식 시간에 본 좌석으로 이동하여주시기 바랍니다.
            </p>
          </div>
        </section>

        <section className="flex gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-2xl">📷</span>
          <div>
            <h2 className="text-lg font-bold">사진 촬영 금지</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-900">
              공연 중 사전 허가를 받지 않은 모든 사진 촬영이 제한됩니다.
            </p>
          </div>
        </section>

        <section className="flex gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-2xl">👶</span>
          <div>
            <h2 className="text-lg font-bold">어린이 동행 시 출입 가능한 나이 사전 체크</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-900">
              공연 내용에 따라 관람 가능 연령이 나뉘어 있으며 관람 연령에 따라 입장이 불가한 경우 입장이 제한됩니다.
            </p>
          </div>
        </section>

        <section className="flex gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-2xl">🥤</span>
          <div>
            <h2 className="text-lg font-bold">음식물은 로비에서, 공연장 내 취식 금지</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-900">
              생수를 제외한 음료 및 음식물은 공연장 안으로 가져갈 수 없습니다.
            </p>
          </div>
        </section>
      </div>
      </div>
    </main>
  );
}