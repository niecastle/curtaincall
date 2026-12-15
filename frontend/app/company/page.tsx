import Link from "next/link";

const strengths = [
  { word: "창작", line1: "다양한 분야의 인물을 소재로", line2: "새로운 작품을 만듭니다." },
  { word: "다양성", line1: "연극과 뮤지컬을 넘나들며", line2: "시대와 장르를 가리지 않습니다." },
  { word: "소통", line1: "관객과 가까이에서 만나,", line2: "공연 후에도 이어지는 이야기를 만듭니다." },
];

const awardsByYear = [
  {
    year: "2026",
    awards: [
      "《나혜석》 — 제3회 푸른 커튼 무대예술상 작품상",
      "《보이지 않는 그림》 — 제2회 별빛 창작극상 미술상",
    ],
  },
  {
    year: "2025",
    awards: [
      "《붉은 방의 화가》 — 제5회 새벽별 연극상 의상디자인상",
      "《편지》 — 제1회 한빛 스테이지상 극본상",
    ],
  },
  {
    year: "2024",
    awards: [
      "《케플러》 — 제4회 달빛 무대예술상 작품상",
      "《쇼팽》 — 제2회 푸른 커튼 무대예술상 음악상",
    ],
  },
];

export default function CompanyPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <section className="text-center">
        <h1 className="mt-16 mb-8 text-3xl font-bold text-slate-800">ABOUT CURTAINCALL</h1>
        <section className="mx-auto max-w-2xl text-slate-800">
          <p>극단 커튼콜은 연극과 뮤지컬을 중심으로 다양한 분야와 시대의 이야기를 무대에 올리는 극단입니다.</p>
          <p>역사와 문학, 미술 등 여러 분야의 인물을 소재로 창작 작품을 선보입니다.</p>
        </section>

        <div className="mt-10 grid grid-cols-3 gap-6">
            {strengths.map((s) => (
                <div key={s.word} className="p-4 text-center">
                <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#FF6B00] bg-orange-200 text-lg font-bold text-black">
                    {s.word}
                </div>
                <p className="text-sm text-slate-500">
                    {s.line1}
                    <br />
                    {s.line2}
                </p>
                </div>
            ))}
        </div>
      </section>

      <section className="mt-20 text-center">
        <h2 className="mb-8 text-2xl font-bold text-slate-800">AWARD</h2>
        <div className="mx-auto max-w-2xl space-y-8 text-left">
            {awardsByYear.map((y) => (
            <div key={y.year} className="flex items-start gap-6">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#FF6B00] font-medium text-white">
                {y.year}
                </div>
                <ul className="space-y-2 pt-4 text-sm text-slate-800">
                {y.awards.map((a) => (
                    <li key={a}>{a}</li>
                ))}
                </ul>
            </div>
            ))}
        </div>
        </section>
    </main>
  );
}