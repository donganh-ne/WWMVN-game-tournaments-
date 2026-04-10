"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";

export type SerializedTeam = {
  _id: string;
  name: string;
  image: string;
};

export type SerializedEventTeamEntry = {
  team: SerializedTeam | null;
  points: number;
  wins: number;
  losses: number;
  rank: number;
};

export type SerializedEventDetail = {
  _id: string;
  name: string;
  image: string;
  description: string;
  prizes: string;
  status: "draft" | "active" | "completed";
  teams: SerializedEventTeamEntry[];
};

export type SerializedMatchDetail = {
  _id: string;
  roundName: string;
  team1: SerializedTeam | null;
  team2: SerializedTeam | null;
  team1Score: number;
  team2Score: number;
  matchTime: string;
  winnerId: string | null;
  status: string;
};

type Props = {
  event: SerializedEventDetail;
  matches: SerializedMatchDetail[];
};

function abbrevTeam(name: string | null | undefined): string {
  const n = (name ?? "?").trim();
  const alnum = n.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  if (alnum.length >= 3) return alnum.slice(0, 3);
  return n.slice(0, 3).toUpperCase().padEnd(3, "·");
}

function teamTag(name: string | null | undefined): string {
  const n = (name ?? "?").trim();
  const w = n.split(/\s+/)[0] ?? n;
  return w.replace(/[^a-zA-Z0-9]/g, "").slice(0, 4).toUpperCase() || "?";
}

function groupTeamsIntoRegions(teams: SerializedEventTeamEntry[]) {
  const regionTags = ["LCK", "LPL", "LEC", "LCS", "VCS"];
  const out: { region: string; headline: string; entries: SerializedEventTeamEntry[] }[] = [];
  for (let i = 0; i < teams.length; i += 2) {
    const slice = teams.slice(i, i + 2);
    const region = regionTags[Math.floor(i / 2) % regionTags.length];
    const headline = slice.map((e) => teamTag(e.team?.name)).join(" · ");
    out.push({ region, headline, entries: slice });
  }
  return out;
}

function matchesByRound(matches: SerializedMatchDetail[]) {
  const map = new Map<string, SerializedMatchDetail[]>();
  for (const m of matches) {
    const list = map.get(m.roundName) ?? [];
    list.push(m);
    map.set(m.roundName, list);
  }
  return [...map.entries()];
}

function isMatchFinished(m: SerializedMatchDetail) {
  if (m.winnerId) return true;
  const s = m.status.toLowerCase();
  return s.includes("complete") || s.includes("done") || s.includes("finished") || s === "completed";
}

function statusLabel(status: SerializedEventDetail["status"]) {
  switch (status) {
    case "active":
      return { text: "Đang diễn ra", className: "bg-accent-green/15 text-accent-green border-accent-green/40" };
    case "draft":
      return { text: "Sắp tới", className: "bg-accent-blue/15 text-accent-blue border-accent-blue/40" };
    case "completed":
      return { text: "Đã hoàn thành", className: "bg-bg-card text-text-muted border-border-dark" };
    default:
      return { text: status, className: "bg-bg-card text-text-muted border-border-dark" };
  }
}

function EventDetailTabsInner({ event, matches }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const mainTab = searchParams.get("tab") === "tournament" ? "tournament" : "overview";
  const subTab =
    searchParams.get("sub") === "matches" ? "matches" : "ranking";

  const setParams = useCallback(
    (next: { tab?: string; sub?: string | null }) => {
      const p = new URLSearchParams(searchParams.toString());
      if (next.tab !== undefined) {
        p.set("tab", next.tab);
        if (next.tab === "overview") p.delete("sub");
      }
      if (next.sub !== undefined) {
        if (next.sub === null) p.delete("sub");
        else p.set("sub", next.sub);
      }
      const q = p.toString();
      router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const rankingRows = [...event.teams].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.wins !== a.wins) return b.wins - a.wins;
    return a.losses - b.losses;
  });

  const regionGroups = useMemo(() => groupTeamsIntoRegions(event.teams), [event.teams]);
  const roundGroups = useMemo(() => matchesByRound(matches), [matches]);
  const bracketColumns = useMemo(() => roundGroups.slice(0, 4), [roundGroups]);

  const [rankingUpdatedLabel, setRankingUpdatedLabel] = useState("—");
  useEffect(() => {
    const latest = matches.reduce((acc, m) => {
      const t = new Date(m.matchTime).getTime();
      return Number.isFinite(t) && t > acc ? t : acc;
    }, 0);
    if (!latest) {
      setRankingUpdatedLabel("Theo dữ liệu giải đấu");
      return;
    }
    const hours = Math.max(1, Math.floor((Date.now() - latest) / 3600000));
    setRankingUpdatedLabel(`${hours} giờ trước`);
  }, [event._id, matches]);

  const st = statusLabel(event.status);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8">
      {/* Banner */}
      <div className="relative mb-10 overflow-hidden rounded-2xl border border-border-dark bg-bg-card shadow-[0_0_60px_-12px_rgba(139,92,246,0.35),0_0_40px_-8px_rgba(6,182,212,0.2)]">
        <div className="relative aspect-[21/9] min-h-[200px] w-full md:aspect-[3/1]">
          {event.image ? (
            <Image
              src={event.image}
              alt={event.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 1152px"
              priority
            />
          ) : (
            <div
              className="absolute inset-0 bg-gradient-to-br from-accent-purple/40 via-bg-dark to-accent-blue/30"
              aria-hidden
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-bg-dark via-bg-dark/60 to-transparent" />
          <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_80px_rgba(139,92,246,0.12)]" aria-hidden />
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide shadow-[0_0_20px_rgba(16,185,129,0.25)] ${st.className}`}
              >
                {st.text}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-text-primary drop-shadow-[0_0_24px_rgba(139,92,246,0.45)] md:text-4xl">
              {event.name}
            </h1>
          </div>
        </div>
      </div>

      {/* Main tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-border-dark pb-4">
        <button
          type="button"
          onClick={() => setParams({ tab: "overview" })}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            mainTab === "overview"
              ? "bg-accent-purple/20 text-accent-purple ring-1 ring-accent-purple/40"
              : "text-text-secondary hover:bg-bg-card hover:text-text-primary"
          }`}
        >
          Tổng Quan
        </button>
        <button
          type="button"
          onClick={() => setParams({ tab: "tournament" })}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            mainTab === "tournament"
              ? "bg-accent-purple/20 text-accent-purple ring-1 ring-accent-purple/40"
              : "text-text-secondary hover:bg-bg-card hover:text-text-primary"
          }`}
        >
          Giải Đấu
        </button>
      </div>

      {mainTab === "overview" && (
        <div className="space-y-8">
          <section className="rounded-xl border border-border-dark bg-bg-card p-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04),0_0_40px_-12px_rgba(6,182,212,0.12)]">
            <h2 className="mb-4 text-lg font-semibold tracking-tight text-text-primary">Tổng quan giải đấu</h2>
            <blockquote className="border-l-4 border-accent-purple/70 pl-5 text-text-secondary shadow-[inset_8px_0_24px_-8px_rgba(139,92,246,0.15)]">
              <p className="whitespace-pre-wrap font-serif text-base italic leading-relaxed text-text-secondary md:text-lg">
                <span className="text-accent-cyan">&ldquo;</span>
                {event.description || "Chưa có mô tả cho giải đấu này."}
                <span className="text-accent-cyan">&rdquo;</span>
              </p>
            </blockquote>
          </section>

          <section>
            <h2 className="mb-4 text-lg font-semibold text-text-primary">Thông tin nhanh</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="group rounded-xl border border-border-dark bg-bg-dark/80 p-4 shadow-[0_0_24px_-8px_rgba(59,130,246,0.25)] transition-colors hover:border-accent-blue/40 hover:bg-bg-card-hover">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-accent-blue/15 text-xl text-accent-blue shadow-[0_0_16px_rgba(59,130,246,0.35)]">
                  📍
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">Địa điểm</p>
                <p className="mt-1 text-sm font-medium text-text-primary">Trực tuyến / Chưa công bố</p>
              </div>
              <div className="group rounded-xl border border-border-dark bg-bg-dark/80 p-4 shadow-[0_0_24px_-8px_rgba(245,158,11,0.2)] transition-colors hover:border-accent-orange/40 hover:bg-bg-card-hover">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-accent-orange/15 text-xl text-accent-orange shadow-[0_0_16px_rgba(245,158,11,0.3)]">
                  🏆
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">Phần thưởng</p>
                <p className="mt-1 line-clamp-3 text-sm font-medium text-text-primary">
                  {event.prizes || "Chưa công bố"}
                </p>
              </div>
              <div className="group rounded-xl border border-border-dark bg-bg-dark/80 p-4 shadow-[0_0_24px_-8px_rgba(6,182,212,0.22)] transition-colors hover:border-accent-cyan/40 hover:bg-bg-card-hover">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-accent-cyan/15 text-xl text-accent-cyan shadow-[0_0_16px_rgba(6,182,212,0.35)]">
                  👥
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">Số đội</p>
                <p className="mt-1 text-sm font-medium text-text-primary">{event.teams.length} đội</p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border-dark bg-bg-card p-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
            <h2 className="mb-2 text-lg font-semibold text-text-primary">Các Đội Tham Dự</h2>
            <p className="mb-6 text-sm text-text-muted">Theo khu vực & đại diện</p>
            {event.teams.length === 0 ? (
              <p className="text-text-muted">Chưa có đội tham gia.</p>
            ) : (
              <div className="space-y-8">
                {regionGroups.map((group, gi) => (
                  <div key={`rg-${gi}`}>
                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-accent-purple drop-shadow-[0_0_12px_rgba(139,92,246,0.5)]">
                      {group.region} {group.headline}
                    </p>
                    <div className="flex flex-wrap gap-4">
                      {group.entries.map((entry, i) => (
                        <div
                          key={entry.team?._id ?? `slot-${gi}-${i}`}
                          className="flex min-w-[100px] flex-col items-center rounded-xl border border-border-dark bg-bg-dark/90 p-4 text-center shadow-[0_0_20px_-6px_rgba(6,182,212,0.15)] transition-all hover:border-accent-cyan/45 hover:shadow-[0_0_28px_-4px_rgba(6,182,212,0.35)]"
                        >
                          <div className="relative mb-2 h-14 w-14 overflow-hidden rounded-full border border-accent-purple/30 bg-bg-card shadow-[0_0_16px_rgba(139,92,246,0.25)]">
                            {entry.team?.image ? (
                              <Image src={entry.team.image} alt="" fill className="object-cover" sizes="56px" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-accent-blue/30 to-accent-purple/30 text-xs font-bold text-text-primary">
                                {(entry.team?.name ?? "?").slice(0, 2).toUpperCase()}
                              </div>
                            )}
                          </div>
                          <span className="line-clamp-2 text-sm font-semibold text-text-primary">
                            {entry.team?.name ?? "—"}
                          </span>
                          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-accent-cyan">
                            {teamTag(entry.team?.name)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-border-dark bg-gradient-to-b from-bg-card to-bg-dark/90 p-6 shadow-[0_0_48px_-12px_rgba(139,92,246,0.2)]">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-text-primary">Nhánh đấu</h2>
              <span className="rounded-md border border-accent-purple/40 bg-accent-purple/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-accent-purple shadow-[0_0_12px_rgba(139,92,246,0.3)]">
                Preview
              </span>
            </div>
            {matches.length === 0 ? (
              <p className="text-sm text-text-muted">Chưa có lịch nhánh đấu.</p>
            ) : (
              <div className="-mx-1 flex gap-0 overflow-x-auto pb-1">
                {bracketColumns.map(([roundName, roundMatches], ci) => (
                  <div
                    key={roundName}
                    className={`flex min-w-[148px] flex-shrink-0 flex-col px-3 ${
                      ci < bracketColumns.length - 1 ? "border-r border-border-dark/90" : ""
                    }`}
                  >
                    <div className="mb-3 text-center">
                      <span className="inline-block rounded-lg border border-accent-cyan/35 bg-accent-cyan/10 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-accent-cyan shadow-[0_0_14px_rgba(6,182,212,0.25)]">
                        {roundName}
                      </span>
                    </div>
                    <div className="flex flex-col gap-2">
                      {roundMatches.slice(0, 3).map((m) => {
                        const t1Win = m.winnerId && m.team1 && m.winnerId === m.team1._id;
                        const t2Win = m.winnerId && m.team2 && m.winnerId === m.team2._id;
                        return (
                          <div
                            key={m._id}
                            className="rounded-lg border border-border-dark bg-bg-dark/90 p-2 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]"
                          >
                            <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                              <span
                                className={`min-w-0 truncate ${t1Win ? "text-accent-green drop-shadow-[0_0_8px_rgba(16,185,129,0.6)]" : "text-text-secondary"}`}
                              >
                                {abbrevTeam(m.team1?.name)}
                              </span>
                              <span className="shrink-0 font-mono tabular-nums text-text-primary">
                                {m.team1Score}-{m.team2Score}
                              </span>
                              <span
                                className={`min-w-0 truncate text-right ${t2Win ? "text-accent-green drop-shadow-[0_0_8px_rgba(16,185,129,0.6)]" : "text-text-secondary"}`}
                              >
                                {abbrevTeam(m.team2?.name)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {mainTab === "tournament" && (
        <div>
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setParams({ tab: "tournament", sub: "ranking" })}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                subTab === "ranking"
                  ? "bg-accent-cyan/15 text-accent-cyan ring-1 ring-accent-cyan/35"
                  : "text-text-muted hover:text-text-secondary"
              }`}
            >
              Xếp Hạng
            </button>
            <button
              type="button"
              onClick={() => setParams({ tab: "tournament", sub: "matches" })}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                subTab === "matches"
                  ? "bg-accent-cyan/15 text-accent-cyan ring-1 ring-accent-cyan/35"
                  : "text-text-muted hover:text-text-secondary"
              }`}
            >
              Vòng Đấu
            </button>
          </div>

          {subTab === "ranking" && (
            <div className="space-y-8">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <h2 className="text-xl font-bold tracking-tight text-text-primary drop-shadow-[0_0_20px_rgba(6,182,212,0.2)] md:text-2xl">
                  Bảng Xếp Hạng Đội Tuyển
                </h2>
                <p className="text-sm text-text-muted">
                  Cập nhật lần cuối: <span className="text-accent-cyan">{rankingUpdatedLabel}</span>
                </p>
              </div>

              {rankingRows.length > 0 && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {rankingRows.slice(0, 4).map((row, idx) => {
                    const rank = idx + 1;
                    const badge =
                      rank === 1
                        ? { text: "Vô địch", className: "bg-accent-orange/15 text-accent-orange border-accent-orange/40 shadow-[0_0_16px_rgba(245,158,11,0.25)]" }
                        : rank === 2
                          ? { text: "Á quân", className: "bg-accent-cyan/15 text-accent-cyan border-accent-cyan/40 shadow-[0_0_16px_rgba(6,182,212,0.2)]" }
                          : { text: "Playoffs", className: "bg-accent-purple/15 text-accent-purple border-accent-purple/35 shadow-[0_0_14px_rgba(139,92,246,0.2)]" };
                    const ringGlow =
                      rank === 1
                        ? "shadow-[0_0_36px_-8px_rgba(245,158,11,0.45)] ring-1 ring-accent-orange/30"
                        : rank === 2
                          ? "shadow-[0_0_32px_-8px_rgba(6,182,212,0.35)] ring-1 ring-accent-cyan/25"
                          : "shadow-[0_0_28px_-8px_rgba(139,92,246,0.25)] ring-1 ring-accent-purple/20";

                    return (
                      <div
                        key={row.team?._id ?? `featured-${idx}`}
                        className={`relative overflow-hidden rounded-xl border border-border-dark bg-gradient-to-b from-bg-card to-bg-dark p-5 ${ringGlow}`}
                      >
                        <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-accent-purple/10 blur-2xl" aria-hidden />
                        <div className="mb-3 flex items-start justify-between gap-2">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-bg-dark font-mono text-lg font-bold text-accent-orange shadow-inner">
                            {rank}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${badge.className}`}
                          >
                            {badge.text}
                          </span>
                        </div>
                        <p className="mb-1 truncate text-lg font-bold text-text-primary">{row.team?.name ?? "—"}</p>
                        <p className="mb-4 font-mono text-2xl font-bold tabular-nums text-accent-cyan drop-shadow-[0_0_12px_rgba(6,182,212,0.35)]">
                          {row.points} <span className="text-sm font-semibold text-text-muted">điểm</span>
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          <span className="rounded border border-accent-green/30 bg-accent-green/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-accent-green">
                            {row.wins}W
                          </span>
                          <span className="rounded border border-accent-red/30 bg-accent-red/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-accent-red">
                            {row.losses}L
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="overflow-hidden rounded-xl border border-border-dark bg-bg-card shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-border-dark bg-bg-dark/90 text-text-muted">
                        <th className="px-4 py-3 font-semibold">Thứ Hạng</th>
                        <th className="px-4 py-3 font-semibold">Đội tuyển</th>
                        <th className="px-4 py-3 font-semibold text-right">Điểm Sức Mạnh</th>
                        <th className="px-4 py-3 font-semibold text-right">Thắng / Bại</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rankingRows.map((row, idx) => (
                        <tr
                          key={row.team?._id ?? `rank-${idx}`}
                          className="border-b border-border-dark/80 last:border-0 hover:bg-bg-card-hover/60"
                        >
                          <td className="px-4 py-3 font-mono text-accent-orange">{idx + 1}</td>
                          <td className="px-4 py-3 font-medium text-text-primary">{row.team?.name ?? "—"}</td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-accent-cyan">{row.points}</td>
                          <td className="px-4 py-3 text-right text-text-secondary">
                            <span className="text-accent-green">{row.wins}</span>
                            <span className="mx-1 text-text-muted">/</span>
                            <span className="text-accent-red">{row.losses}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {rankingRows.length === 0 && (
                  <p className="p-6 text-center text-text-muted">Chưa có dữ liệu xếp hạng.</p>
                )}
              </div>
            </div>
          )}

          {subTab === "matches" && (
            <div className="space-y-10">
              {matches.length === 0 ? (
                <p className="text-center text-text-muted">Chưa có trận đấu.</p>
              ) : (
                <>
                  <section className="rounded-xl border border-border-dark bg-gradient-to-b from-bg-card via-bg-card to-bg-dark/95 p-5 shadow-[0_0_48px_-16px_rgba(139,92,246,0.35)]">
                    <h3 className="mb-6 text-center text-sm font-bold uppercase tracking-[0.25em] text-accent-purple drop-shadow-[0_0_12px_rgba(139,92,246,0.45)]">
                      Sơ đồ vòng đấu
                    </h3>
                    <div className="-mx-1 flex gap-0 overflow-x-auto pb-2">
                      {roundGroups.map(([roundName, roundMatches], ri) => (
                        <div
                          key={roundName}
                          className={`flex min-w-[168px] flex-shrink-0 flex-col px-3 ${
                            ri < roundGroups.length - 1 ? "border-r border-border-dark/90" : ""
                          }`}
                        >
                          <div className="mb-4 text-center">
                            <span className="inline-block rounded-lg border border-accent-cyan/40 bg-accent-cyan/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-accent-cyan shadow-[0_0_18px_rgba(6,182,212,0.3)]">
                              {roundName}
                            </span>
                          </div>
                          <div className="flex flex-col gap-3">
                            {roundMatches.map((m) => {
                              const t1Win = m.winnerId && m.team1 && m.winnerId === m.team1._id;
                              const t2Win = m.winnerId && m.team2 && m.winnerId === m.team2._id;
                              return (
                                <div
                                  key={m._id}
                                  className="rounded-xl border border-border-dark bg-bg-dark/95 p-3 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05),0_4px_24px_-8px_rgba(0,0,0,0.5)]"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div
                                      className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-1 py-2 ${
                                        t1Win
                                          ? "bg-accent-green/10 shadow-[0_0_20px_rgba(16,185,129,0.25)] ring-1 ring-accent-green/35"
                                          : ""
                                      }`}
                                    >
                                      <div className="relative h-10 w-10 overflow-hidden rounded-full border border-border-dark shadow-md">
                                        {m.team1?.image ? (
                                          <Image src={m.team1.image} alt="" fill className="object-cover" sizes="40px" />
                                        ) : (
                                          <div className="flex h-full w-full items-center justify-center bg-bg-card text-[10px] font-bold">
                                            {(m.team1?.name ?? "?").slice(0, 2)}
                                          </div>
                                        )}
                                      </div>
                                      <span
                                        className={`w-full truncate text-center font-mono text-xs font-bold tracking-wide ${
                                          t1Win ? "text-accent-green" : "text-text-secondary"
                                        }`}
                                      >
                                        {abbrevTeam(m.team1?.name)}
                                      </span>
                                    </div>
                                    <div className="flex shrink-0 flex-col items-center gap-0.5 px-1">
                                      <span className="font-mono text-lg font-bold tabular-nums text-text-primary drop-shadow-[0_0_8px_rgba(6,182,212,0.25)]">
                                        {m.team1Score} <span className="text-text-muted">:</span> {m.team2Score}
                                      </span>
                                    </div>
                                    <div
                                      className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-1 py-2 ${
                                        t2Win
                                          ? "bg-accent-green/10 shadow-[0_0_20px_rgba(16,185,129,0.25)] ring-1 ring-accent-green/35"
                                          : ""
                                      }`}
                                    >
                                      <div className="relative h-10 w-10 overflow-hidden rounded-full border border-border-dark shadow-md">
                                        {m.team2?.image ? (
                                          <Image src={m.team2.image} alt="" fill className="object-cover" sizes="40px" />
                                        ) : (
                                          <div className="flex h-full w-full items-center justify-center bg-bg-card text-[10px] font-bold">
                                            {(m.team2?.name ?? "?").slice(0, 2)}
                                          </div>
                                        )}
                                      </div>
                                      <span
                                        className={`w-full truncate text-center font-mono text-xs font-bold tracking-wide ${
                                          t2Win ? "text-accent-green" : "text-text-secondary"
                                        }`}
                                      >
                                        {abbrevTeam(m.team2?.name)}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section>
                    <div className="mb-6 flex flex-col gap-1 border-b border-border-dark pb-4 sm:flex-row sm:items-end sm:justify-between">
                      <h3 className="text-lg font-bold text-text-primary drop-shadow-[0_0_16px_rgba(6,182,212,0.15)]">
                        Lịch thi đấu &amp; Kết quả
                      </h3>
                      <span className="text-xs text-text-muted">{matches.length} trận</span>
                    </div>
                    <div className="space-y-8">
                      {roundGroups.map(([roundName, roundMatches]) => (
                        <div key={roundName}>
                          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-accent-cyan">{roundName}</p>
                          <ul className="space-y-3">
                            {roundMatches.map((m) => {
                              const done = isMatchFinished(m);
                              const timeStr = new Date(m.matchTime).toLocaleString("vi-VN", {
                                dateStyle: "medium",
                                timeStyle: "short",
                              });
                              return (
                                <li
                                  key={m._id}
                                  className="flex flex-col gap-3 rounded-xl border border-border-dark bg-bg-card/90 p-4 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] transition-colors hover:border-accent-purple/35 md:flex-row md:items-center md:justify-between"
                                >
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-md border border-accent-purple/35 bg-accent-purple/10 px-2 py-1 text-[11px] font-semibold text-accent-purple">
                                      {m.roundName}
                                    </span>
                                    {done ? (
                                      <span className="rounded-full border border-accent-green/40 bg-accent-green/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent-green shadow-[0_0_12px_rgba(16,185,129,0.25)]">
                                        Kết thúc
                                      </span>
                                    ) : (
                                      <span className="rounded-full border border-accent-blue/35 bg-accent-blue/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-accent-blue">
                                        Sắp diễn ra
                                      </span>
                                    )}
                                    <span className="text-xs text-text-muted">{timeStr}</span>
                                  </div>
                                  <div className="flex items-center justify-center gap-3 font-mono text-sm font-bold md:justify-end">
                                    <span className="min-w-[3ch] text-center text-accent-cyan">{abbrevTeam(m.team1?.name)}</span>
                                    <span className="tabular-nums text-text-primary">
                                      {m.team1Score} <span className="text-text-muted">vs</span> {m.team2Score}
                                    </span>
                                    <span className="min-w-[3ch] text-center text-accent-cyan">{abbrevTeam(m.team2?.name)}</span>
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </section>
                </>
              )}
            </div>
          )}
        </div>
      )}

      <div className="mt-10">
        <Link
          href="/events"
          className="inline-flex items-center gap-2 text-sm font-medium text-accent-blue hover:text-accent-cyan"
        >
          ← Quay lại danh sách sự kiện
        </Link>
      </div>
    </div>
  );
}

function TabsFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 text-center text-text-muted">
      Đang tải…
    </div>
  );
}

export default function EventDetailClient(props: Props) {
  return (
    <Suspense fallback={<TabsFallback />}>
      <EventDetailTabsInner {...props} />
    </Suspense>
  );
}
