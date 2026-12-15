export type Performance = {
  slug: string;
  title: string;
  kind: string;
  period: string;
  time: string;
  venue: string;
  runtime: string;
  intermission: string;
  prices?: { r: number; s: number; a: number;}
  discount: string;
  age: string;
  description: string;
  status: "now" | "past";
  poster?: string;
  hero?: string;
};

export const performances: Performance[] = [
  {
    slug: "na-hye-seok",
    title: "나혜석",
    kind: "연극",
    period: "2026.12.05 - 2027.01.10",
    time: "화·수·목·금 | 19시 30분\n토·일 | 14시, 18시 30분\n*월요일 휴연",
    venue: "커튼콜 아트홀 2관",
    runtime: "100분",
    intermission: "없음",
    prices: { r: 55000, s: 44000, a: 33000 },
    discount: "예술인 20%, 재관람 30%, 40% 실물 할인권 40%, 장애인 및 국가유공자 50%",
    age: "12세 이상",
    description: "1920년대 경성에서 한국 최초 여성 서양화가 나혜석이 그림과 글을 쓰며 신여성으로 살아가는 이야기이다.",
    status: "now",
    poster: "/posters/na-hye-seok.webp",
    hero: "/heroes/na-hye-seok.webp",
  },
  {
    slug: "invisible-picture",
    title: "보이지 않는 그림",
    kind: "뮤지컬",
    period: "2026.12.12 - 2027.01.24",
    time: "수·목·금 | 19시 30분\n토·일 | 15시, 19시\n*월·화요일 휴연",
    venue: "커튼콜 아트홀 1관",
    runtime: "120분",
    intermission: "15분 포함",
    prices: { r: 77000, s: 66000, a: 55000 },
    discount: "예술인 20%, 재관람 30%, 40% 실물 할인권 40%, 장애인 및 국가유공자 50%",
    age: "8세 이상",
    description: "1906년 스웨덴에서 추상화를 처음 그린 화가 힐마 아프 클린트가 자기 그림은 죽은 뒤 20년이 지나서야 공개하라고 유언을 남기는 이야기이다.",
    status: "now",
    poster: "/posters/invisible-picture.webp",
    hero: "/heroes/invisible-picture.webp",
  },
  {
    slug: "emily",
    title: "에밀리, 방 안의 시인",
    kind: "연극",
    period: "2027.01.12 - 2027.02.14",
    time: "화·수·목·금 | 20시\n토·일 | 14시, 18시\n*월요일 휴연",
    venue: "커튼콜 아트홀 2관",
    runtime: "90분",
    intermission: "없음",
    prices: { r: 44000, s: 44000, a: 44000 },
    discount: "예술인 20%, 재관람 30%, 40% 실물 할인권 40%, 장애인 및 국가유공자 50%",
    age: "12세 이상",
    description: "19세기 미국에서 방 안에서만 살며 1,800편의 시를 쓴 에밀리 디킨슨의 이야기이다.",
    status: "now",
    poster: "/posters/emily.webp",
    hero: "/heroes/emily.webp",
  },
  {
    slug: "red-room-painter",
    title: "붉은 방의 화가",
    kind: "연극",
    period: "2026.06.01 - 2026.07.15",
    time: "화·수·목·금 | 19시 30분\n토·일 | 14시, 18시\n*월요일 휴연",
    venue: "커튼콜 아트홀 2관",
    runtime: "100분",
    intermission: "없음",
    prices: { r: 44000, s: 44000, a: 44000 },
    discount: "예술인 20%, 재관람 (지난 유료 티켓 소지자) 30%, 장애인 및 국가유공자 50%",
    age: "12세 이상",
    description: "붉은 방에 갇힌 화가가 마지막 그림을 완성하며 과거와 화해하는 이야기이다.",
    status: "past",
    poster: "/posters/red-room-painter.webp",
  },
  {
    slug: "letter",
    title: "편지",
    kind: "연극",
    period: "2026.08.12 - 2026.09.15",
    time: "화·수·목·금 | 19시 30분\n토·일 | 14시, 18시\n*월요일 휴연",
    venue: "커튼콜 아트홀 2관",
    runtime: "90분",
    intermission: "없음",
    prices: { r: 38000, s: 38000, a: 38000 },
    discount: "예술인 20%, 재관람 30%, 장애인 및 국가유공자 50%",
    age: "12세 이상",
    description: "30년 만에 도착한 한 통의 편지가 두 사람의 삶을 다시 이어주는 이야기이다.",
    status: "past",
    poster: "/posters/letter.webp",
  },
  {
    slug: "kepler",
    title: "케플러",
    kind: "뮤지컬",
    period: "2026.10.08 - 2026.11.19",
    time: "수·목·금 | 19시 30분\n토·일 | 15시, 19시\n*월·화요일 휴연",
    venue: "커튼콜 아트홀 1관",
    runtime: "120분",
    intermission: "15분 포함",
    prices: { r: 77000, s: 66000, a: 55000 },
    discount: "예술인 20%, 재관람 30%, 장애인 및 국가유공자 50%",
    age: "8세 이상",
    description: "별의 궤도를 쫓던 천문학자 케플러가 우주와 가족 사이에서 선택하는 이야기이다.",
    status: "past",
    poster: "/posters/kepler.webp",
  },
  {
    slug: "chopin",
    title: "쇼팽",
    kind: "뮤지컬",
    period: "2025.04.02 - 2025.05.20",
    time: "수·목·금 | 19시 30분\n토·일 | 15시, 19시 30분\n*월·화요일 휴연",
    venue: "커튼콜 아트홀 1관",
    runtime: "120분",
    intermission: "15분 포함",
    prices: { r: 77000, s: 66000, a: 55000 },
    discount: "예술인 20%, 재관람 30%, 장애인 및 국가유공자 50%",
    age: "8세 이상",
    description: "피아노 선율 속에 조국을 그리던 쇼팽의 마지막 시절을 그린 이야기이다.",
    status: "past",
    poster: "/posters/chopin.webp",
  },
];

export function getPerformance(slug: string) {
  return performances.find((p) => p.slug === slug);
}