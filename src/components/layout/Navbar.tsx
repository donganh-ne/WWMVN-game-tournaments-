"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const NAV_LINKS = [
  { href: "/", label: "Trang Chủ" },
  { href: "/bxh", label: "BXH" },
  { href: "/dang-ky", label: "Đăng Ký GVG" },
  { href: "/events", label: "Sự Kiện" },
  { href: "/vod", label: "VOD" },
] as const;

const inkEase: [number, number, number, number] = [0.32, 0.72, 0, 1];
const brushEase: [number, number, number, number] = [0.23, 1, 0.32, 1];

const menuOverlay = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.4, ease: inkEase },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.3, ease: inkEase },
  },
};

const menuItem = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.08 + i * 0.06,
      duration: 0.5,
      ease: brushEase,
    },
  }),
  exit: {
    opacity: 0,
    y: -10,
    transition: { duration: 0.2 },
  },
};

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const user = session?.user as any;

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <nav
        className="fixed left-0 right-0 top-0 z-50 flex justify-center px-4 pt-4"
        aria-label="Điều hướng chính"
      >
        <div className="flex items-center gap-1 rounded-full border border-gold-primary/20 bg-white-card/95 px-2 py-2 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.08),0_0_0_1px_rgba(184,147,78,0.06)_inset]">
          {/* Logo — logo.png */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 rounded-full px-3 py-1 transition hover:bg-gold-primary/5"
            aria-label="Trang chủ GVG Tournament"
          >
            <Image
              src="/logo.png"
              alt="GVG Tournament"
              width={36}
              height={36}
              className="h-9 w-9 rounded-full border border-gold-primary/20 object-cover"
            />
            <span className="hidden font-heading text-sm font-semibold tracking-[0.08em] text-gold-dark md:inline">
              GVG TOURNAMENT
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden items-center gap-0.5 md:flex">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.href} href={link.href} active={pathname === link.href}>
                {link.label}
              </NavLink>
            ))}
            {user?.role === "user" && (
              <NavLink href="/my-team" active={pathname === "/my-team"}>
                Đội Của Tôi
              </NavLink>
            )}
            {(user?.role === "admin" || user?.role === "root") && (
              <NavLink href="/admin" active={pathname.startsWith("/admin")}>
                Admin
              </NavLink>
            )}
          </div>

          {/* Desktop user area */}
          <div className="hidden items-center gap-1.5 md:flex">
            <div className="mx-1 h-5 w-px bg-gold-primary/15" aria-hidden />
            {session ? (
              <div className="flex items-center gap-1.5">
                <span className="rounded-full px-2.5 py-1 text-sm font-medium text-ink-secondary">
                  {user?.name}
                  <span className="ml-1.5 rounded-full border border-gold-primary/25 bg-gold-primary/10 px-1.5 py-0.5 font-display text-[10px] font-semibold uppercase tracking-[0.1em] text-gold-dark">
                    {user?.role}
                  </span>
                </span>
                {user?.role !== "root" && (
                  <Link
                    href="/change-password"
                    className="rounded-full border border-gold-primary/15 px-3 py-1.5 text-sm text-ink-secondary transition hover:border-gold-primary/30 hover:text-gold-dark"
                  >
                    Đổi Mật Khẩu
                  </Link>
                )}
                <button
                  onClick={() => signOut()}
                  className="rounded-full border border-vermilion/20 px-3 py-1.5 text-sm text-ink-secondary transition hover:border-vermilion/50 hover:text-vermilion"
                >
                  Đăng Xuất
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="rounded-full bg-gold-primary px-5 py-2 text-sm font-bold uppercase tracking-[0.08em] text-white transition hover:bg-gold-light active:scale-[0.98]"
              >
                Đăng Nhập
              </Link>
            )}
          </div>

          {/* Hamburger button */}
          <button
            className="flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition hover:text-gold-dark md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={menuOpen}
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor">
              <motion.path
                d={menuOpen ? "M5 15L15 5" : "M3 7h14"}
                strokeWidth={1.5}
                strokeLinecap="round"
                animate={menuOpen ? { rotate: 0 } : { rotate: 0 }}
                transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
              />
              <motion.path
                d="M3 13h14"
                strokeWidth={1.5}
                strokeLinecap="round"
                animate={{ opacity: menuOpen ? 0 : 1 }}
                transition={{ duration: 0.2 }}
              />
              <motion.path
                d={menuOpen ? "M5 5L15 15" : "M3 10h14"}
                strokeWidth={1.5}
                strokeLinecap="round"
                animate={menuOpen ? { rotate: 0 } : { rotate: 0 }}
                transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
              />
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-bg-primary/98 px-6"
            variants={menuOverlay}
            initial="hidden"
            animate="visible"
            exit="exit"
            aria-modal="true"
            role="dialog"
            aria-label="Menu điều hướng"
          >
            <div className="flex flex-col items-center gap-3">
              {NAV_LINKS.map((link, i) => (
                <motion.div
                  key={link.href}
                  variants={menuItem}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  custom={i}
                >
                  <MobileNavLink href={link.href} active={pathname === link.href}>
                    {link.label}
                  </MobileNavLink>
                </motion.div>
              ))}
              {user?.role === "user" && (
                <motion.div variants={menuItem} initial="hidden" animate="visible" exit="exit" custom={NAV_LINKS.length}>
                  <MobileNavLink href="/my-team" active={pathname === "/my-team"}>
                    Đội Của Tôi
                  </MobileNavLink>
                </motion.div>
              )}
              {(user?.role === "admin" || user?.role === "root") && (
                <motion.div variants={menuItem} initial="hidden" animate="visible" exit="exit" custom={NAV_LINKS.length + 1}>
                  <MobileNavLink href="/admin" active={pathname.startsWith("/admin")}>
                    Admin
                  </MobileNavLink>
                </motion.div>
              )}
            </div>

            <motion.div
              className="brush-divider w-48"
              variants={menuItem}
              initial="hidden"
              animate="visible"
              exit="exit"
              custom={NAV_LINKS.length + 2}
            />

            <motion.div
              className="flex flex-col items-center gap-3"
              variants={menuItem}
              initial="hidden"
              animate="visible"
              exit="exit"
              custom={NAV_LINKS.length + 3}
            >
              {session ? (
                <>
                  <span className="text-sm text-ink-secondary">
                    {user?.name}
                    <span className="ml-2 rounded-full border border-gold-primary/30 bg-gold-primary/10 px-2 py-0.5 font-display text-[10px] font-semibold uppercase tracking-[0.1em] text-gold-dark">
                      {user?.role}
                    </span>
                  </span>
                  {user?.role !== "root" && (
                    <Link
                      href="/change-password"
                      className="rounded-full border border-gold-primary/20 px-6 py-3 text-sm font-medium text-ink-secondary transition hover:border-gold-primary/40 hover:text-gold-dark"
                    >
                      Đổi Mật Khẩu
                    </Link>
                  )}
                  <button
                    onClick={() => signOut()}
                    className="rounded-full border border-vermilion/25 px-6 py-3 text-sm font-medium text-vermilion transition hover:border-vermilion/50 hover:bg-vermilion/5"
                  >
                    Đăng Xuất
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="rounded-full bg-gold-primary px-8 py-3 text-sm font-bold uppercase tracking-[0.08em] text-white transition hover:bg-gold-light active:scale-[0.98]"
                >
                  Đăng Nhập
                </Link>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function NavLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full px-3.5 py-2 text-sm font-medium transition ${
        active
          ? "bg-gold-primary/10 text-gold-dark"
          : "text-ink-secondary hover:bg-gold-primary/5 hover:text-gold-dark"
      }`}
    >
      {children}
    </Link>
  );
}

function MobileNavLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`block rounded-full px-8 py-3 text-center text-lg font-medium transition ${
        active
          ? "bg-gold-primary/10 text-gold-dark"
          : "text-ink-secondary hover:bg-gold-primary/5 hover:text-gold-dark"
      }`}
    >
      {children}
    </Link>
  );
}
