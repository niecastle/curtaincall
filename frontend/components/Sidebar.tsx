"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const menus: Record<string, { title: string; items: { label: string; href: string }[] }> = {
  performances: {
    title: "공연",
    items: [
      { label: "공연 예매", href: "/performances" },
      { label: "좌석 배치도", href: "/venue" },
      { label: "예매 안내", href: "/booking-guide" },
      { label: "관람 안내", href: "/viewing-guide" },
    ],
  },
  venue: {
    title: "극장/대관",
    items: [
      { label: "공간 안내", href: "/space" },
      { label: "편의 시설", href: "/facilities" },
      { label: "대관", href: "/rental" },
    ],
  },
  faq: {
    title: "FAQ",
    items: [
      { label: "자주 하는 질문", href: "/faq" },
      { label: "1:1 문의", href: "/inquiry" },
    ],
  },
  mypage: {
    title: "마이페이지",
    items: [
      { label: "내 정보", href: "/mypage" },
      { label: "나의 예매 내역", href: "/mypage/bookings" },
      { label: "내 문의", href: "/inquiry" },
    ],
  },
  admin: {
    title: "관리자",
    items: [
      { label: "관리자 정보", href: "/mypage" },
      { label: "회원 정보", href: "/admin/members" },
      { label: "예매 내역", href: "/admin/bookings" },
      { label: "1:1 문의 관리", href: "/admin/inquiries" },
    ],
  },
};

function getSection(pathname: string) {
  if (pathname.startsWith("/performances") || pathname.startsWith("/venue") || pathname.startsWith("/booking-guide") || pathname.startsWith("/viewing-guide")) return "performances";
  if (pathname.startsWith("/space") || pathname.startsWith("/facilities") || pathname.startsWith("/rental")) return "venue";
  if (pathname.startsWith("/faq") || pathname.startsWith("/inquiry")) return "faq";
  if (pathname.startsWith("/admin")) return "admin";
  if (pathname.startsWith("/mypage")) return "mypage";
  return null;
}

export default function Sidebar() {
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    try {
  const stored = localStorage.getItem("user");
  if (stored) {
    const u = JSON.parse(stored);
    setIsAdmin(u?.username === "admin");
  }
} catch {
  setIsAdmin(false);
}
  }, []);
  const section = getSection(pathname);
  if (!section) return null;
  const menu = menus[isAdmin && section === "mypage" ? "admin" : section];

  return (
    <aside className="h-fit w-48 shrink-0 border-y-2 border-black py-4">
      <h2 className="text-lg font-bold">{menu.title}</h2>
      <ul className="mt-4 space-y-2">
        {menu.items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className={`text-sm ${pathname === item.href ? "font-bold" : ""}`}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}