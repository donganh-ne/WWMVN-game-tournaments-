import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import Team from "@/models/Team";
import Event from "@/models/Event";
import Match from "@/models/Match";
import Vod from "@/models/Vod";

const LCK_TEAMS = [
  { username: "t1_user", teamName: "T1", leader: "Faker", members: ["Zeus", "Oner", "Faker", "Gumayusi", "Keria"], logo: "/logos/t1.svg" },
  { username: "geng_user", teamName: "Gen.G", leader: "Chovy", members: ["Kiin", "Canyon", "Chovy", "Peyz", "Lehends"], logo: "/logos/geng.svg" },
  { username: "hle_user", teamName: "Hanwha Life Esports", leader: "Zeka", members: ["Doran", "Peanut", "Zeka", "Viper", "Delight"], logo: "/logos/hle.svg" },
  { username: "dk_user", teamName: "Dplus KIA", leader: "ShowMaker", members: ["Kingen", "Lucid", "ShowMaker", "Aiming", "Kellin"], logo: "/logos/dk.svg" },
  { username: "drx_user", teamName: "DRX", leader: "Paduck", members: ["Rascal", "Sponge", "Paduck", "Teddy", "BeryL"], logo: "/logos/drx.svg" },
  { username: "kt_user", teamName: "KT Rolster", leader: "Bdd", members: ["PerfecT", "Cuzz", "Bdd", "Deft", "Life"], logo: "/logos/kt.svg" },
  { username: "kdf_user", teamName: "Kwangdong Freecs", leader: "BuLLDoG", members: ["DuDu", "YoungJae", "BuLLDoG", "Envyy", "Andil"], logo: "/logos/kdf.svg" },
  { username: "brion_user", teamName: "OK BRION", leader: "Karis", members: ["Morgan", "UmTi", "Karis", "Hena", "Execute"], logo: "/logos/brion.svg" },
  { username: "ns_user", teamName: "Nongshim RedForce", leader: "Callme", members: ["DnDn", "Sylvie", "Callme", "Jiwoo", "Effort"], logo: "/logos/ns.svg" },
  { username: "bnk_user", teamName: "BNK FearX", leader: "Clozer", members: ["Clear", "Raptor", "Clozer", "Deokdam", "Moham"], logo: "/logos/fearx.svg" },
];

const LCK_MATCHES_WEEK1_5 = [
  { round: "Tuần 1 - Ngày 1", t1: 0, t2: 1, s1: 2, s2: 0, pts: 3 },
  { round: "Tuần 1 - Ngày 1", t1: 2, t2: 3, s1: 2, s2: 1, pts: 3 },
  { round: "Tuần 1 - Ngày 2", t1: 4, t2: 5, s1: 0, s2: 2, pts: 3 },
  { round: "Tuần 1 - Ngày 2", t1: 6, t2: 7, s1: 2, s2: 1, pts: 3 },
  { round: "Tuần 1 - Ngày 3", t1: 8, t2: 9, s1: 1, s2: 2, pts: 3 },
  { round: "Tuần 2 - Ngày 1", t1: 0, t2: 3, s1: 2, s2: 0, pts: 3 },
  { round: "Tuần 2 - Ngày 1", t1: 1, t2: 4, s1: 2, s2: 1, pts: 3 },
  { round: "Tuần 2 - Ngày 2", t1: 5, t2: 8, s1: 2, s2: 0, pts: 3 },
  { round: "Tuần 2 - Ngày 2", t1: 2, t2: 9, s1: 2, s2: 0, pts: 3 },
  { round: "Tuần 2 - Ngày 3", t1: 6, t2: 0, s1: 0, s2: 2, pts: 3 },
  { round: "Tuần 3 - Ngày 1", t1: 1, t2: 2, s1: 1, s2: 2, pts: 3 },
  { round: "Tuần 3 - Ngày 1", t1: 3, t2: 5, s1: 2, s2: 1, pts: 3 },
  { round: "Tuần 3 - Ngày 2", t1: 7, t2: 0, s1: 0, s2: 2, pts: 3 },
  { round: "Tuần 3 - Ngày 2", t1: 9, t2: 6, s1: 2, s2: 0, pts: 3 },
  { round: "Tuần 3 - Ngày 3", t1: 4, t2: 8, s1: 2, s2: 1, pts: 3 },
  { round: "Tuần 4 - Ngày 1", t1: 0, t2: 2, s1: 2, s2: 1, pts: 3 },
  { round: "Tuần 4 - Ngày 1", t1: 1, t2: 5, s1: 2, s2: 0, pts: 3 },
  { round: "Tuần 4 - Ngày 2", t1: 3, t2: 9, s1: 2, s2: 0, pts: 3 },
  { round: "Tuần 4 - Ngày 2", t1: 4, t2: 7, s1: 1, s2: 2, pts: 3 },
  { round: "Tuần 4 - Ngày 3", t1: 6, t2: 8, s1: 2, s2: 1, pts: 3 },
  { round: "Tuần 5 - Ngày 1", t1: 0, t2: 4, s1: 2, s2: 0, pts: 3 },
  { round: "Tuần 5 - Ngày 1", t1: 1, t2: 3, s1: 0, s2: 2, pts: 3 },
  { round: "Tuần 5 - Ngày 2", t1: 2, t2: 5, s1: 2, s2: 0, pts: 3 },
  { round: "Tuần 5 - Ngày 2", t1: 7, t2: 9, s1: 1, s2: 2, pts: 3 },
  { round: "Tuần 5 - Ngày 3", t1: 8, t2: 6, s1: 2, s2: 1, pts: 3 },
];

const VODS = [
  { title: "T1 vs Gen.G - Highlights Tuần 1", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
  { title: "Faker Zed Outplay - LCK Spring 2026", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
  { title: "Gen.G Canyon Nidalee Jungle Guide", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
  { title: "LCK Spring 2026 - Top 10 Plays Tuần 3", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
  { title: "HLE vs DK - Grand Final Recap", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
  { title: "Meta Analysis: Patch 14.5 LCK Impact", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
];

export async function POST() {
  await dbConnect();

  const existingEvent = await Event.findOne({ name: "LCK Spring 2026" });
  if (existingEvent) {
    return NextResponse.json({ error: "Sample data already exists" }, { status: 400 });
  }

  let rootUser = await User.findOne({ role: "root" });
  if (!rootUser) {
    const hashed = await bcrypt.hash(process.env.ROOT_PASSWORD || "root123456", 12);
    rootUser = await User.create({
      username: process.env.ROOT_USERNAME || "root",
      password: hashed,
      role: "root",
    });
  }

  let adminUser = await User.findOne({ role: "admin" });
  if (!adminUser) {
    const hashed = await bcrypt.hash("admin123", 12);
    adminUser = await User.create({
      username: "lck_admin",
      password: hashed,
      role: "admin",
      createdBy: rootUser._id,
    });
  }

  const teamIds: string[] = [];
  const userIds: string[] = [];

  for (const t of LCK_TEAMS) {
    const existing = await User.findOne({ username: t.username });
    if (existing) {
      userIds.push(existing._id.toString());
      const team = await Team.findOne({ userId: existing._id });
      teamIds.push(team ? team._id.toString() : "");
      continue;
    }

    const hashed = await bcrypt.hash("player123", 12);
    const user = await User.create({
      username: t.username,
      password: hashed,
      role: "user",
      createdBy: adminUser._id,
    });
    userIds.push(user._id.toString());

    const team = await Team.create({
      userId: user._id,
      name: t.teamName,
      leaderName: t.leader,
      members: t.members,
      image: t.logo,
    });
    user.teamId = team._id;
    await user.save();
    teamIds.push(team._id.toString());
  }

  const event = await Event.create({
    name: "LCK Spring 2026",
    image: "",
    description:
      "LCK Spring 2026 là giải đấu League of Legends chuyên nghiệp hàng đầu Hàn Quốc. " +
      "10 đội tuyển mạnh nhất tranh tài qua format Bo3 round-robin để giành suất tham dự MSI 2026. " +
      "Giải đấu diễn ra từ tháng 1 đến tháng 4 năm 2026 tại LoL Park, Seoul.",
    prizes: "Vô địch: 300,000,000 KRW\nÁ quân: 100,000,000 KRW\nHạng 3-4: 50,000,000 KRW\nVé tham dự MSI 2026",
    status: "active",
    teams: teamIds.map((tid) => ({
      teamId: tid,
      points: 0,
      wins: 0,
      losses: 0,
      rank: 0,
    })),
    createdBy: adminUser._id,
  });

  const baseDate = new Date("2026-01-15T14:00:00Z");

  for (let i = 0; i < LCK_MATCHES_WEEK1_5.length; i++) {
    const m = LCK_MATCHES_WEEK1_5[i];
    const team1Id = teamIds[m.t1];
    const team2Id = teamIds[m.t2];
    const winnerId = m.s1 > m.s2 ? team1Id : team2Id;

    const matchTime = new Date(baseDate.getTime() + i * 2 * 24 * 60 * 60 * 1000);

    await Match.create({
      eventId: event._id,
      roundName: m.round,
      team1Id,
      team2Id,
      team1Score: m.s1,
      team2Score: m.s2,
      matchTime,
      winnerId,
      pointsAwarded: m.pts,
      status: "completed",
    });

    const winnerEntry = event.teams.find((t: any) => t.teamId.toString() === winnerId);
    const loserEntry = event.teams.find((t: any) => t.teamId.toString() === (winnerId === team1Id ? team2Id : team1Id));
    if (winnerEntry) {
      winnerEntry.points += m.pts;
      winnerEntry.wins += 1;
    }
    if (loserEntry) {
      loserEntry.losses += 1;
    }
  }

  event.teams.sort((a: any, b: any) => b.points - a.points);
  event.teams.forEach((t: any, i: number) => { t.rank = i + 1; });
  await event.save();

  for (const v of VODS) {
    await Vod.create({
      title: v.title,
      thumbnail: "",
      youtubeUrl: v.url,
      uploadedBy: adminUser._id,
    });
  }

  const standings = event.teams.map((t: any, i: number) => {
    const team = LCK_TEAMS.find((_, idx) => teamIds[idx] === t.teamId.toString());
    return `${i + 1}. ${team?.teamName || "?"} - ${t.points} pts (${t.wins}W ${t.losses}L)`;
  });

  return NextResponse.json({
    message: "LCK Spring 2026 sample data created successfully",
    admin: { username: "lck_admin", password: "admin123" },
    playerPassword: "player123",
    event: event.name,
    standings,
    teams: LCK_TEAMS.map((t) => t.teamName),
    matches: LCK_MATCHES_WEEK1_5.length,
    vods: VODS.length,
  });
}
