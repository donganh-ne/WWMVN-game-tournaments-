"use client";

import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

type TeamDoc = {
  _id: string;
  name?: string;
  userId?: { username?: string } | string;
};

type EventTeamEntry = {
  teamId: TeamDoc;
  points: number;
  wins: number;
  losses: number;
  rank: number;
};

type EventData = {
  _id: string;
  name: string;
  image: string;
  description: string;
  prizes: string;
  status: "draft" | "active" | "completed";
  teams: EventTeamEntry[];
};

type MatchDoc = {
  _id: string;
  roundName: string;
  team1Id: TeamDoc;
  team2Id: TeamDoc;
  team1Score: number;
  team2Score: number;
  matchTime: string;
  winnerId?: TeamDoc | string | null;
  pointsAwarded: number;
  status: string;
};

function teamLabel(t: TeamDoc | null | undefined): string {
  if (!t) return "?";
  if (t.name) return t.name;
  const u = t.userId;
  if (u && typeof u === "object" && "username" in u && u.username) return u.username;
  return String(t._id);
}

function winnerIdStr(m: MatchDoc): string {
  const w = m.winnerId;
  if (!w) return "";
  if (typeof w === "object" && w._id) return w._id;
  return String(w);
}

export default function AdminManageEventPage() {
  const params = useParams();
  const eventId = typeof params?.id === "string" ? params.id : "";
  const router = useRouter();
  const { data: session, status } = useSession();
  const role = session?.user?.role;

  const [event, setEvent] = useState<EventData | null>(null);
  const [matches, setMatches] = useState<MatchDoc[]>([]);
  const [allTeams, setAllTeams] = useState<TeamDoc[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [infoName, setInfoName] = useState("");
  const [infoDesc, setInfoDesc] = useState("");
  const [infoPrizes, setInfoPrizes] = useState("");
  const [infoStatus, setInfoStatus] = useState<"draft" | "active" | "completed">("draft");
  const [infoImageFile, setInfoImageFile] = useState<File | null>(null);
  const [infoSaving, setInfoSaving] = useState(false);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const [addTeamId, setAddTeamId] = useState("");
  const [teamBusy, setTeamBusy] = useState(false);

  const [showMatchForm, setShowMatchForm] = useState(false);
  const [roundName, setRoundName] = useState("");
  const [mTeam1, setMTeam1] = useState("");
  const [mTeam2, setMTeam2] = useState("");
  const [matchTime, setMatchTime] = useState("");
  const [pointsAwarded, setPointsAwarded] = useState(3);
  const [matchSubmitting, setMatchSubmitting] = useState(false);

  const [scoreEditingId, setScoreEditingId] = useState<string | null>(null);
  const [editS1, setEditS1] = useState(0);
  const [editS2, setEditS2] = useState(0);

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      router.replace("/");
      return;
    }
    if (role !== "admin" && role !== "root") {
      router.replace("/");
    }
  }, [status, role, router]);

  const refresh = useCallback(async () => {
    if (!eventId) return;
    setLoadError(null);
    try {
      const [evRes, mRes, tRes] = await Promise.all([
        fetch(`/api/events/${eventId}`, { credentials: "include" }),
        fetch(`/api/events/${eventId}/matches`, { credentials: "include" }),
        fetch("/api/teams", { credentials: "include" }),
      ]);
      const evJson = await evRes.json();
      if (!evRes.ok) throw new Error(evJson.error || "Không tải được sự kiện");
      const mJson = await mRes.json();
      if (!mRes.ok) throw new Error(mJson.error || "Không tải được trận đấu");
      const tJson = await tRes.json();
      if (!tRes.ok) throw new Error("Không tải danh sách đội");

      setEvent(evJson);
      setInfoName(evJson.name || "");
      setInfoDesc(evJson.description || "");
      setInfoPrizes(evJson.prizes || "");
      setInfoStatus(evJson.status || "draft");
      setMatches(Array.isArray(mJson) ? mJson : []);
      setAllTeams(Array.isArray(tJson) ? tJson : []);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "Lỗi tải");
      setEvent(null);
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    if (status !== "authenticated") return;
    if (role !== "admin" && role !== "root") return;
    refresh();
  }, [status, role, refresh]);

  const eventTeamIds = useMemo(() => {
    if (!event?.teams) return new Set<string>();
    return new Set(event.teams.map((et) => et.teamId._id));
  }, [event]);

  const availableToAdd = useMemo(() => {
    return allTeams.filter((t) => t._id && !eventTeamIds.has(t._id));
  }, [allTeams, eventTeamIds]);

  async function saveEventInfo(e: FormEvent) {
    e.preventDefault();
    if (!eventId) return;
    setInfoMsg(null);
    setInfoSaving(true);
    try {
      let image = event?.image || "";
      if (infoImageFile) {
        const fd = new FormData();
        fd.append("file", infoImageFile);
        const up = await fetch("/api/upload", { method: "POST", credentials: "include", body: fd });
        const upData = await up.json();
        if (!up.ok) throw new Error(upData.error || "Upload thất bại");
        image = upData.url || image;
      }

      const res = await fetch(`/api/events/${eventId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: infoName,
          description: infoDesc,
          prizes: infoPrizes,
          status: infoStatus,
          ...(image ? { image } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Cập nhật thất bại");
      setEvent(data);
      setInfoImageFile(null);
      setInfoMsg("Đã lưu thông tin sự kiện.");
    } catch (err) {
      setInfoMsg(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setInfoSaving(false);
    }
  }

  async function addTeam() {
    if (!eventId || !addTeamId) return;
    setTeamBusy(true);
    try {
      const res = await fetch(`/api/events/${eventId}/teams`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId: addTeamId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thêm được đội");
      setEvent(data);
      setAddTeamId("");
    } catch (e) {
      alert(e instanceof Error ? e.message : "Lỗi");
    } finally {
      setTeamBusy(false);
    }
  }

  async function removeTeam(teamId: string) {
    if (!eventId) return;
    if (!confirm("Gỡ đội khỏi sự kiện?")) return;
    setTeamBusy(true);
    try {
      const res = await fetch(`/api/events/${eventId}/teams`, {
        method: "DELETE",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không gỡ được đội");
      setEvent(data);
      await refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Lỗi");
    } finally {
      setTeamBusy(false);
    }
  }

  async function createMatch(e: FormEvent) {
    e.preventDefault();
    if (!eventId || !mTeam1 || !mTeam2 || mTeam1 === mTeam2) {
      alert("Chọn hai đội khác nhau.");
      return;
    }
    setMatchSubmitting(true);
    try {
      const res = await fetch(`/api/events/${eventId}/matches`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roundName,
          team1Id: mTeam1,
          team2Id: mTeam2,
          matchTime: new Date(matchTime).toISOString(),
          pointsAwarded,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Tạo trận thất bại");
      setMatches((prev) => [...prev, data]);
      setRoundName("");
      setMTeam1("");
      setMTeam2("");
      setMatchTime("");
      setPointsAwarded(3);
      setShowMatchForm(false);
      await refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Lỗi");
    } finally {
      setMatchSubmitting(false);
    }
  }

  function openScoreEdit(m: MatchDoc) {
    setScoreEditingId(m._id);
    setEditS1(m.team1Score ?? 0);
    setEditS2(m.team2Score ?? 0);
  }

  async function saveScores(matchId: string) {
    if (!eventId) return;
    try {
      const res = await fetch(`/api/events/${eventId}/matches/${matchId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ team1Score: editS1, team2Score: editS2 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Cập nhật điểm thất bại");
      setMatches((prev) => prev.map((x) => (x._id === matchId ? { ...x, ...data } : x)));
      setScoreEditingId(null);
      await refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Lỗi");
    }
  }

  async function setWinner(m: MatchDoc, winnerTeamId: string) {
    if (!eventId) return;
    try {
      const res = await fetch(`/api/events/${eventId}/matches/${m._id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          winnerId: winnerTeamId === "" ? null : winnerTeamId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Cập nhật người thắng thất bại");
      setMatches((prev) => prev.map((x) => (x._id === m._id ? { ...x, ...data } : x)));
      await refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Lỗi");
    }
  }

  async function deleteMatch(matchId: string) {
    if (!eventId) return;
    if (!confirm("Xóa trận đấu này?")) return;
    try {
      const res = await fetch(`/api/events/${eventId}/matches/${matchId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Xóa thất bại");
      setMatches((prev) => prev.filter((x) => x._id !== matchId));
      await refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Lỗi");
    }
  }

  if (status === "loading" || (status === "authenticated" && role !== "admin" && role !== "root")) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-bg-dark px-4 py-8">
        <div className="mx-auto max-w-5xl animate-pulse space-y-4">
          <div className="h-10 w-64 rounded bg-bg-card" />
          <div className="h-48 rounded-xl border border-border-dark bg-bg-card" />
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") return null;

  if (!eventId) {
    return <div className="p-8 text-accent-red">Thiếu ID sự kiện.</div>;
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-bg-dark px-4 py-8">
      <div className="mx-auto max-w-5xl space-y-10">
        <div>
          <Link href="/admin" className="text-sm text-accent-blue hover:underline">
            ← Admin
          </Link>
          <h1 className="mt-2 font-heading text-2xl font-bold text-text-primary">
            Quản lý sự kiện
            {event && (
              <span className="text-text-secondary">
                {" "}
                — <span className="text-accent-cyan">{event.name}</span>
              </span>
            )}
          </h1>
        </div>

        {loading && <p className="text-text-muted">Đang tải...</p>}
        {loadError && (
          <div className="rounded-lg border border-accent-red/40 bg-accent-red/10 px-4 py-3 text-accent-red">{loadError}</div>
        )}

        {event && (
          <>
            {/* Section 1 */}
            <section className="rounded-xl border border-border-dark bg-bg-card p-6">
              <h2 className="mb-4 text-lg font-semibold text-text-primary">Thông tin sự kiện</h2>
              <form onSubmit={saveEventInfo} className="space-y-4">
                <div className="grid gap-4 lg:grid-cols-2">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium uppercase text-text-muted">Tên</span>
                    <input
                      value={infoName}
                      onChange={(e) => setInfoName(e.target.value)}
                      className="rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-text-primary outline-none focus:border-accent-blue"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium uppercase text-text-muted">Trạng thái</span>
                    <select
                      value={infoStatus}
                      onChange={(e) => setInfoStatus(e.target.value as typeof infoStatus)}
                      className="rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-text-primary outline-none focus:border-accent-purple"
                    >
                      <option value="draft">draft</option>
                      <option value="active">active</option>
                      <option value="completed">completed</option>
                    </select>
                  </label>
                </div>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium uppercase text-text-muted">Mô tả</span>
                  <textarea
                    value={infoDesc}
                    onChange={(e) => setInfoDesc(e.target.value)}
                    rows={4}
                    className="resize-y rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-text-primary outline-none focus:border-accent-cyan"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium uppercase text-text-muted">Giải thưởng</span>
                  <textarea
                    value={infoPrizes}
                    onChange={(e) => setInfoPrizes(e.target.value)}
                    rows={3}
                    className="resize-y rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-text-primary outline-none focus:border-accent-green"
                  />
                </label>
                <div className="flex flex-wrap items-start gap-6">
                  <div>
                    <span className="text-xs font-medium uppercase text-text-muted">Ảnh hiện tại</span>
                    <div className="mt-2 flex gap-4">
                      {event.image ? (
                        <div className="relative h-28 w-44 overflow-hidden rounded-lg border border-border-dark">
                          <Image src={event.image} alt="" fill className="object-cover" unoptimized />
                        </div>
                      ) : (
                        <span className="text-sm text-text-muted">Chưa có ảnh</span>
                      )}
                    </div>
                  </div>
                  <div className="flex-1 min-w-[200px]">
                    <span className="text-xs font-medium uppercase text-text-muted">Đổi ảnh</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setInfoImageFile(e.target.files?.[0] ?? null)}
                      className="mt-2 w-full text-sm text-text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-accent-blue/20 file:px-3 file:py-1.5 file:text-accent-blue"
                    />
                  </div>
                </div>
                {infoMsg && (
                  <p className={`text-sm ${infoMsg.startsWith("Đã") ? "text-accent-green" : "text-accent-red"}`}>{infoMsg}</p>
                )}
                <button
                  type="submit"
                  disabled={infoSaving}
                  className="rounded-lg bg-accent-blue px-4 py-2 font-medium text-white hover:bg-accent-blue/90 disabled:opacity-50"
                >
                  {infoSaving ? "Đang lưu..." : "Lưu thông tin"}
                </button>
              </form>
            </section>

            {/* Section 2 */}
            <section className="rounded-xl border border-border-dark bg-bg-card p-6">
              <h2 className="mb-4 text-lg font-semibold text-text-primary">Đội tham gia</h2>
              <div className="mb-6 flex flex-wrap items-end gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs text-text-muted">Thêm đội</span>
                  <select
                    value={addTeamId}
                    onChange={(e) => setAddTeamId(e.target.value)}
                    className="min-w-[220px] rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-text-primary outline-none focus:border-accent-cyan"
                  >
                    <option value="">— Chọn đội —</option>
                    {availableToAdd.map((t) => (
                      <option key={t._id} value={t._id}>
                        {teamLabel(t)}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  disabled={!addTeamId || teamBusy}
                  onClick={addTeam}
                  className="rounded-lg bg-accent-purple px-4 py-2 text-sm font-medium text-white hover:bg-accent-purple/90 disabled:opacity-50"
                >
                  Thêm
                </button>
              </div>
              <div className="overflow-x-auto rounded-lg border border-border-dark">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-dark bg-bg-card-hover">
                      <th className="px-3 py-2 text-text-secondary">Hạng</th>
                      <th className="px-3 py-2 text-text-secondary">Đội</th>
                      <th className="px-3 py-2 text-text-secondary">Điểm</th>
                      <th className="px-3 py-2 text-text-secondary">Thắng</th>
                      <th className="px-3 py-2 text-text-secondary">Thua</th>
                      <th className="px-3 py-2 text-right text-text-secondary">Xóa</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...event.teams]
                      .sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0))
                      .map((et) => (
                        <tr key={et.teamId._id} className="border-b border-border-dark/60">
                          <td className="px-3 py-2 text-accent-cyan tabular-nums">{et.rank}</td>
                          <td className="px-3 py-2 font-medium text-text-primary">{teamLabel(et.teamId)}</td>
                          <td className="px-3 py-2 tabular-nums text-accent-green">{et.points}</td>
                          <td className="px-3 py-2 tabular-nums">{et.wins}</td>
                          <td className="px-3 py-2 tabular-nums">{et.losses}</td>
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => removeTeam(et.teamId._id)}
                              disabled={teamBusy}
                              className="text-xs text-accent-red hover:underline disabled:opacity-50"
                            >
                              Gỡ
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
                {event.teams.length === 0 && (
                  <p className="p-4 text-center text-sm text-text-muted">Chưa có đội nào trong sự kiện.</p>
                )}
              </div>
            </section>

            {/* Section 3 */}
            <section className="rounded-xl border border-border-dark bg-bg-card p-6">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-lg font-semibold text-text-primary">Trận đấu</h2>
                <button
                  type="button"
                  onClick={() => setShowMatchForm((v) => !v)}
                  className="rounded-lg bg-accent-orange px-4 py-2 text-sm font-bold text-bg-dark transition-colors hover:bg-accent-orange/90"
                >
                  Tạo Cặp Đấu Mới
                </button>
              </div>

              {showMatchForm && (
                <form onSubmit={createMatch} className="mb-8 grid gap-4 rounded-lg border border-accent-orange/30 bg-bg-dark/50 p-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 sm:col-span-2">
                    <span className="text-xs text-text-muted">Tên vòng</span>
                    <input
                      required
                      value={roundName}
                      onChange={(e) => setRoundName(e.target.value)}
                      className="rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-text-primary"
                      placeholder="VD: Vòng bảng A"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs text-text-muted">Đội 1</span>
                    <select
                      required
                      value={mTeam1}
                      onChange={(e) => setMTeam1(e.target.value)}
                      className="rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-text-primary"
                    >
                      <option value="">— Chọn —</option>
                      {event.teams.map((et) => (
                        <option key={et.teamId._id} value={et.teamId._id}>
                          {teamLabel(et.teamId)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs text-text-muted">Đội 2</span>
                    <select
                      required
                      value={mTeam2}
                      onChange={(e) => setMTeam2(e.target.value)}
                      className="rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-text-primary"
                    >
                      <option value="">— Chọn —</option>
                      {event.teams.map((et) => (
                        <option key={et.teamId._id} value={et.teamId._id}>
                          {teamLabel(et.teamId)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs text-text-muted">Thời gian</span>
                    <input
                      required
                      type="datetime-local"
                      value={matchTime}
                      onChange={(e) => setMatchTime(e.target.value)}
                      className="rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-text-primary"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs text-text-muted">Điểm thưởng</span>
                    <input
                      type="number"
                      min={0}
                      value={pointsAwarded}
                      onChange={(e) => setPointsAwarded(Number(e.target.value))}
                      className="rounded-lg border border-border-dark bg-bg-dark px-3 py-2 text-text-primary"
                    />
                  </label>
                  <div className="flex items-end gap-2 sm:col-span-2">
                    <button
                      type="submit"
                      disabled={matchSubmitting}
                      className="rounded-lg bg-accent-green px-4 py-2 font-medium text-white hover:bg-accent-green/90 disabled:opacity-50"
                    >
                      {matchSubmitting ? "Đang tạo..." : "Tạo trận"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowMatchForm(false)}
                      className="rounded-lg border border-border-dark px-4 py-2 text-text-secondary hover:bg-bg-card-hover"
                    >
                      Đóng
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-4">
                {matches.map((m) => {
                  const t1 = m.team1Id;
                  const t2 = m.team2Id;
                  const wVal = winnerIdStr(m);
                  const editing = scoreEditingId === m._id;
                  return (
                    <div
                      key={m._id}
                      className="rounded-xl border border-border-dark bg-bg-dark/80 p-4 transition-colors hover:border-accent-blue/40"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wide text-accent-purple">{m.roundName}</p>
                          <p className="mt-1 text-lg font-semibold text-text-primary">
                            {teamLabel(t1)} <span className="text-text-muted">vs</span> {teamLabel(t2)}
                          </p>
                          <p className="mt-1 text-sm text-text-secondary">
                            {new Date(m.matchTime).toLocaleString("vi-VN")}
                          </p>
                          <p className="mt-1 text-xs uppercase text-text-muted">Trạng thái: {m.status}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteMatch(m._id)}
                          className="rounded border border-accent-red/40 px-2 py-1 text-xs text-accent-red hover:bg-accent-red/10"
                        >
                          Xóa trận
                        </button>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-border-dark pt-4">
                        {editing ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="number"
                              value={editS1}
                              onChange={(e) => setEditS1(Number(e.target.value))}
                              className="w-20 rounded border border-border-dark bg-bg-card px-2 py-1 text-text-primary"
                            />
                            <span className="text-text-muted">—</span>
                            <input
                              type="number"
                              value={editS2}
                              onChange={(e) => setEditS2(Number(e.target.value))}
                              className="w-20 rounded border border-border-dark bg-bg-card px-2 py-1 text-text-primary"
                            />
                            <button
                              type="button"
                              onClick={() => saveScores(m._id)}
                              className="rounded bg-accent-blue px-3 py-1 text-sm text-white"
                            >
                              Lưu điểm
                            </button>
                            <button
                              type="button"
                              onClick={() => setScoreEditingId(null)}
                              className="text-sm text-text-muted hover:text-text-primary"
                            >
                              Hủy
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openScoreEdit(m)}
                            className="text-sm text-accent-cyan hover:underline"
                          >
                            Điểm:{" "}
                            <span className="font-mono text-text-primary">
                              {m.team1Score} — {m.team2Score}
                            </span>{" "}
                            (bấm để sửa)
                          </button>
                        )}

                        <label className="flex items-center gap-2 text-sm">
                          <span className="text-text-muted">Người thắng:</span>
                          <select
                            value={wVal}
                            onChange={(e) => setWinner(m, e.target.value)}
                            className="rounded-lg border border-border-dark bg-bg-card px-2 py-1.5 text-text-primary"
                          >
                            <option value="">Chưa chọn</option>
                            <option value={t1._id}>{teamLabel(t1)}</option>
                            <option value={t2._id}>{teamLabel(t2)}</option>
                          </select>
                        </label>
                      </div>
                    </div>
                  );
                })}
                {matches.length === 0 && (
                  <p className="text-center text-sm text-text-muted">Chưa có trận đấu nào.</p>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
