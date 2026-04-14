"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";

export default function Navbar() {
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const user = session?.user as any;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border-dark bg-bg-dark/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-accent-blue to-accent-purple">
            <span className="text-sm font-bold text-white">GV</span>
          </div>
          <span className="text-lg font-bold tracking-tight text-text-primary">
            GVG TOURNAMENT
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          <NavLink href="/">Trang Chu</NavLink>
          <NavLink href="/bxh">BXH</NavLink>
          <NavLink href="/dang-ky">Dang Ky GVG</NavLink>
          <NavLink href="/events">Su Kien</NavLink>
          <NavLink href="/vod">VOD</NavLink>
          {user?.role === "user" && <NavLink href="/my-team">Doi Cua Toi</NavLink>}
          {(user?.role === "admin" || user?.role === "root") && (
            <NavLink href="/admin">Admin</NavLink>
          )}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {session ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-text-secondary">
                {user?.name}
                <span className="ml-1 rounded bg-accent-blue/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-accent-blue">
                  {user?.role}
                </span>
              </span>
              {user?.role !== "root" && (
                <Link
                  href="/change-password"
                  className="rounded-lg border border-border-dark px-3 py-1.5 text-sm text-text-secondary transition-colors hover:border-accent-cyan hover:text-accent-cyan"
                >
                  Doi Mat Khau
                </Link>
              )}
              <button
                onClick={() => signOut()}
                className="rounded-lg border border-border-dark px-3 py-1.5 text-sm text-text-secondary transition-colors hover:border-accent-red hover:text-accent-red"
              >
                Dang Xuat
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-accent-blue px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-accent-blue/80"
            >
              Dang Nhap
            </Link>
          )}
        </div>

        <button
          className="rounded-lg p-2 text-text-secondary md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-border-dark bg-bg-dark px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            <MobileNavLink href="/" onClick={() => setMenuOpen(false)}>Trang Chu</MobileNavLink>
            <MobileNavLink href="/bxh" onClick={() => setMenuOpen(false)}>BXH</MobileNavLink>
            <MobileNavLink href="/dang-ky" onClick={() => setMenuOpen(false)}>Dang Ky GVG</MobileNavLink>
            <MobileNavLink href="/events" onClick={() => setMenuOpen(false)}>Su Kien</MobileNavLink>
            <MobileNavLink href="/vod" onClick={() => setMenuOpen(false)}>VOD</MobileNavLink>
            {user?.role === "user" && (
              <MobileNavLink href="/my-team" onClick={() => setMenuOpen(false)}>Doi Cua Toi</MobileNavLink>
            )}
            {(user?.role === "admin" || user?.role === "root") && (
              <MobileNavLink href="/admin" onClick={() => setMenuOpen(false)}>Admin</MobileNavLink>
            )}
            {session ? (
              <button
                onClick={() => { signOut(); setMenuOpen(false); }}
                className="rounded-lg border border-border-dark px-3 py-2 text-left text-sm text-accent-red"
              >
                Dang Xuat
              </button>
            ) : (
              <MobileNavLink href="/login" onClick={() => setMenuOpen(false)}>Dang Nhap</MobileNavLink>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-lg px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-card hover:text-text-primary"
    >
      {children}
    </Link>
  );
}

function MobileNavLink({ href, children, onClick }: { href: string; children: React.ReactNode; onClick: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="rounded-lg px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-bg-card hover:text-text-primary"
    >
      {children}
    </Link>
  );
}
