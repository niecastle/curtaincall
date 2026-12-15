"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";


const navItems = [
  {
    label: "공연",
    href: "/performances",
    children: [
      { label: "공연 예매", href: "/performances" },
      { label: "좌석배치도", href: "/venue" },
      { label: "예매안내", href: "/booking-guide" },
      { label: "관람안내", href: "/viewing-guide" },
    ],
  },
  {
    label: "극장/대관",
    href: "/space",
    children: [
      { label: "공간안내", href: "/space" },
      { label: "편의시설", href: "/facilities" },
      { label: "대관", href: "/rental" },
    ],
  },
  {
    label: "FAQ",
    href: "/faq",
    children: [
      { label: "자주 묻는 질문", href: "/faq" },
      { label: "1:1 문의", href: "/inquiry" },
    ],
  },
  {
    label: "극단 소개",
    href: "/company",
    children: [
      { label: "극단 커튼콜", href: "/company" },
    ],
  },
];

export default function Header() {
  const [user, setUser] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const pathname = usePathname();
  const [showLogout, setShowLogout] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("user");
    if (saved) setUser(JSON.parse(saved));
  }, []);

  useEffect(() => {
    setOpen(false);
    setActive(null);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    window.location.href = "/";
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60"
          onMouseEnter={() => setOpen(false)}
        />
      )}

      <header
        className="relative py-2 z-50 bg-[#FF6B00]"
        onMouseLeave={() => {
          setOpen(false);
          setActive(null);
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Link href="/">
            <img src="/logo.png" alt="극단 커튼콜" className="h-12 w-auto" />
          </Link>

          <nav>
            <ul className="flex gap-8">
              {navItems.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-base text-white font-bold"
                    onMouseEnter={() => {
                      setOpen(true);
                      setActive(item.label);
                    }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-4 text-white">
            {user ? (
              <>
                <span className="text-sm">{user.name}님</span>
                <Link href="/mypage" className="text-sm font-bold">MY</Link>
                <button onClick={() => setShowLogout(true)} aria-label="로그아웃">
                  <span className="text-sm font-bold">LOGOUT</span>
                </button>
              </>
            ) : (
              <Link href="/login" aria-label="로그인">
                <svg className="h-6 w-6" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </Link>
            )}
          </div>
        </div>

        {open && (
          <div className="absolute left-0 top-full w-full border-t bg-white text-slate-900">
            <div className="mx-auto grid max-w-7xl grid-cols-4 gap-8 px-4 py-8">
              {navItems.map((item) => (
                <div key={item.label} className="text-sm">
                  <p
                    className={`text-base ${active === item.label ? "font-bold" : ""}`}
                    onMouseEnter={() => setActive(item.label)}
                  >
                    {item.label}
                  </p>
                  <ul className="mt-6 space-y-4">
                    {item.children.map((child) => (
                      <li key={child.label}>
                        <Link
                          href={child.href}
                          className="text-sm hover:font-bold"
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {showLogout && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={() => setShowLogout(false)}>
            <div className="rounded-2xl bg-white px-3 px-10 py-6 text-center text-slate-900" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-lg font-bold">로그아웃하시겠습니까?</h2>
              <div className="mt-6 flex justify-center gap-2">
                <button onClick={() => setShowLogout(false)} className="rounded-full border px-6 py-2 text-sm font-bold">취소</button>
                <button onClick={() => { setShowLogout(false); handleLogout(); }} className="rounded-full bg-[#FF6B00] px-6 py-2 text-sm font-bold text-black">로그아웃</button>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}