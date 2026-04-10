import mongoose from "mongoose";
import { notFound } from "next/navigation";
import dbConnect from "@/lib/mongodb";
import Event from "@/models/Event";
import Match from "@/models/Match";
import "@/models/Team";
import EventDetailClient, {
  type SerializedEventDetail,
  type SerializedMatchDetail,
  type SerializedTeam,
} from "./EventDetailClient";

export const dynamic = "force-dynamic";

function toTeam(doc: unknown): SerializedTeam | null {
  if (!doc || typeof doc !== "object") return null;
  const o = doc as { _id?: unknown; name?: unknown; image?: unknown };
  if (o._id == null) return null;
  return {
    _id: String(o._id),
    name: typeof o.name === "string" && o.name ? o.name : "Đội không xác định",
    image: typeof o.image === "string" ? o.image : "",
  };
}

function serializeEventDetail(raw: Record<string, unknown>): SerializedEventDetail {
  const teamsRaw = Array.isArray(raw.teams) ? raw.teams : [];
  const teams = teamsRaw.map((t) => {
    const entry = t as Record<string, unknown>;
    const team = toTeam(entry.teamId);
    return {
      team,
      points: typeof entry.points === "number" ? entry.points : 0,
      wins: typeof entry.wins === "number" ? entry.wins : 0,
      losses: typeof entry.losses === "number" ? entry.losses : 0,
      rank: typeof entry.rank === "number" ? entry.rank : 0,
    };
  });

  return {
    _id: String(raw._id),
    name: typeof raw.name === "string" ? raw.name : "",
    image: typeof raw.image === "string" ? raw.image : "",
    description: typeof raw.description === "string" ? raw.description : "",
    prizes: typeof raw.prizes === "string" ? raw.prizes : "",
    status:
      raw.status === "draft" || raw.status === "active" || raw.status === "completed"
        ? raw.status
        : "draft",
    teams,
  };
}

function toIdString(ref: unknown): string | null {
  if (ref == null) return null;
  if (typeof ref === "object" && ref !== null && "_id" in ref) {
    return String((ref as { _id: unknown })._id);
  }
  return String(ref);
}

function serializeMatch(raw: Record<string, unknown>): SerializedMatchDetail {
  const winnerId = toIdString(raw.winnerId);

  return {
    _id: String(raw._id),
    roundName: typeof raw.roundName === "string" ? raw.roundName : "",
    team1: toTeam(raw.team1Id),
    team2: toTeam(raw.team2Id),
    team1Score: typeof raw.team1Score === "number" ? raw.team1Score : 0,
    team2Score: typeof raw.team2Score === "number" ? raw.team2Score : 0,
    matchTime:
      raw.matchTime instanceof Date
        ? raw.matchTime.toISOString()
        : typeof raw.matchTime === "string"
          ? raw.matchTime
          : new Date(0).toISOString(),
    winnerId,
    status: typeof raw.status === "string" ? raw.status : "upcoming",
  };
}

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) notFound();

  await dbConnect();

  const eventDoc = await Event.findById(id).populate("teams.teamId").lean();
  if (!eventDoc) notFound();

  const matchDocs = await Match.find({ eventId: id })
    .populate("team1Id")
    .populate("team2Id")
    .populate("winnerId")
    .sort({ matchTime: 1 })
    .lean();

  const event = serializeEventDetail(eventDoc as Record<string, unknown>);
  const matches = (matchDocs as Record<string, unknown>[]).map(serializeMatch);

  return <EventDetailClient event={event} matches={matches} />;
}
