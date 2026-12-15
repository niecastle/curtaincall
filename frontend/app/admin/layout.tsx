"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const MENUS = [
  { href: "/admin", label: "대시보드" },
  { href: "/admin/performances", label: "상품 메뉴" },
  {
    href: "/admin/tickets/manage",
    label: "티켓 메뉴",
    children: [
      { href: "/admin/tickets/manage", label: "티켓 관리" },
      { href: "/admin/tickets/issue", label: "티켓 발권" },
      { href: "/admin/tickets/assign", label: "티켓 배정" },
    ],
  },
  {
    href: "/admin/stats/sales",
    label: "통계 메뉴",
    children: [
      { href: "/admin/stats/total", label: "전체 판매현황" },
      { href: "/admin/stats/sales", label: "상품별 판매현황" },
      { href: "/admin/stats/buyers", label: "상품별 예매자현황" },
    ],
  },
  { href: "/admin/inquiries", label: "문의 관리" },
  { href: "/admin/members", label: "회원 관리" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user") ?? "null");
      if (user?.role === "ADMIN" || user?.role === "MANAGER") setAllowed(true);
      else router.push("/");
    } catch {
      router.push("/");
    }
  }, [router]);

  if (!allowed) return null;

  return (
    <div>
      <header className="relative flex items-center border-b border-slate-200 bg-white px-6 py-4 text-sm font-bold text-black">
        <Link href="/admin" className="flex items-center gap-2">
          <img src="/logo-orange.png" alt="극단 커튼콜" className="h-8 w-auto" />
          <span className="text-[#FF6B00]">관리자</span>
        </Link>
        <nav className="absolute left-1/2 flex -translate-x-1/2 gap-6">
          {MENUS.map((menu) => {
            const active = menu.href === "/admin" ? pathname === "/admin" : pathname.startsWith(menu.href.split("/").slice(0, 3).join("/"));
            return (
              <div key={menu.href} className="group relative py-2">
                <Link href={menu.href} className={active ? "text-[#FF6B00]" : "text-black"}>{menu.label}</Link>
              </div>
            );
          })}
        </nav>
        <Link href="/" className="ml-auto rounded-full bg-[#FF6B00] px-4 py-2 text-white">홈페이지</Link>
      </header>
      {pathname.startsWith("/admin/tickets") && (
        <div className="mt-4 flex justify-center gap-6 bg-white py-3 text-sm font-bold">
          <Link href="/admin/tickets/manage" className={pathname === "/admin/tickets/manage" ? "text-[#FF6B00]" : "text-black"}>티켓 관리</Link>
          <Link href="/admin/tickets/issue" className={pathname === "/admin/tickets/issue" ? "text-[#FF6B00]" : "text-black"}>티켓 발권</Link>
          <Link href="/admin/tickets/assign" className={pathname === "/admin/tickets/assign" ? "text-[#FF6B00]" : "text-black"}>티켓 배정</Link>
        </div>
      )}
      {pathname.startsWith("/admin/stats") && (
        <div className="mt-4 flex justify-center gap-6 bg-white py-3 text-sm font-bold">
          <Link href="/admin/stats/total" className={pathname === "/admin/stats/total" ? "text-[#FF6B00]" : "text-black"}>전체 판매현황</Link>
          <Link href="/admin/stats/sales" className={pathname === "/admin/stats/sales" ? "text-[#FF6B00]" : "text-black"}>상품별 판매현황</Link>
          <Link href="/admin/stats/buyers" className={pathname === "/admin/stats/buyers" ? "text-[#FF6B00]" : "text-black"}>상품별 예매자현황</Link>
        </div>
      )}
      <main className="mx-auto max-w-7xl px-4 py-10">{children}</main>
    </div>
  );
}