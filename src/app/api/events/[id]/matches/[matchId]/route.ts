import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongodb";
import Match from "@/models/Match";
import Event from "@/models/Event";
import { requireAuth, jsonResponse, errorResponse } from "@/lib/utils";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; matchId: string }> }
) {
  const { error } = await requireAuth(["root", "admin"]);
  if (error) return error;

  await dbConnect();
  const { id: eventId, matchId } = await params;
  const body = await req.json();

  const match = await Match.findById(matchId);
  if (!match) return errorResponse("Match not found", 404);
  if (match.eventId.toString() !== eventId) return errorResponse("Match not in this event", 400);

  const event = await Event.findById(eventId);
  if (!event) return errorResponse("Event not found", 404);

  const oldWinnerId = match.winnerId?.toString();
  const oldPointsAwarded = match.pointsAwarded;

  if (body.team1Score !== undefined) match.team1Score = body.team1Score;
  if (body.team2Score !== undefined) match.team2Score = body.team2Score;
  if (body.roundName !== undefined) match.roundName = body.roundName;
  if (body.matchTime !== undefined) match.matchTime = new Date(body.matchTime);
  if (body.pointsAwarded !== undefined) match.pointsAwarded = body.pointsAwarded;
  if (body.status !== undefined) match.status = body.status;

  if (body.winnerId !== undefined) {
    if (oldWinnerId) {
      const oldWinnerTeam = event.teams.find(
        (t: any) => t.teamId.toString() === oldWinnerId
      );
      if (oldWinnerTeam) {
        oldWinnerTeam.points -= oldPointsAwarded;
        oldWinnerTeam.wins = Math.max(0, oldWinnerTeam.wins - 1);
      }
      const oldLoserId = oldWinnerId === match.team1Id.toString()
        ? match.team2Id.toString()
        : match.team1Id.toString();
      const oldLoserTeam = event.teams.find(
        (t: any) => t.teamId.toString() === oldLoserId
      );
      if (oldLoserTeam) {
        oldLoserTeam.losses = Math.max(0, oldLoserTeam.losses - 1);
      }
    }

    if (body.winnerId) {
      match.winnerId = body.winnerId;
      match.status = "completed";

      const winnerTeam = event.teams.find(
        (t: any) => t.teamId.toString() === body.winnerId
      );
      if (winnerTeam) {
        winnerTeam.points += match.pointsAwarded;
        winnerTeam.wins += 1;
      }

      const loserId = body.winnerId === match.team1Id.toString()
        ? match.team2Id.toString()
        : match.team1Id.toString();
      const loserTeam = event.teams.find(
        (t: any) => t.teamId.toString() === loserId
      );
      if (loserTeam) {
        loserTeam.losses += 1;
      }
    } else {
      match.winnerId = undefined;
    }

    event.teams.sort((a: any, b: any) => b.points - a.points);
    event.teams.forEach((t: any, i: number) => {
      t.rank = i + 1;
    });

    await event.save();
  }

  await match.save();

  const populated = await Match.findById(matchId)
    .populate("team1Id")
    .populate("team2Id")
    .populate("winnerId");

  return jsonResponse(populated);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; matchId: string }> }
) {
  const { error } = await requireAuth(["root", "admin"]);
  if (error) return error;

  await dbConnect();
  const { id: eventId, matchId } = await params;

  const match = await Match.findById(matchId);
  if (!match) return errorResponse("Match not found", 404);

  if (match.winnerId) {
    const event = await Event.findById(eventId);
    if (event) {
      const winnerTeam = event.teams.find(
        (t: any) => t.teamId.toString() === match.winnerId!.toString()
      );
      if (winnerTeam) {
        winnerTeam.points -= match.pointsAwarded;
        winnerTeam.wins = Math.max(0, winnerTeam.wins - 1);
      }
      const loserId = match.winnerId.toString() === match.team1Id.toString()
        ? match.team2Id.toString()
        : match.team1Id.toString();
      const loserTeam = event.teams.find(
        (t: any) => t.teamId.toString() === loserId
      );
      if (loserTeam) {
        loserTeam.losses = Math.max(0, loserTeam.losses - 1);
      }
      event.teams.sort((a: any, b: any) => b.points - a.points);
      event.teams.forEach((t: any, i: number) => {
        t.rank = i + 1;
      });
      await event.save();
    }
  }

  await Match.findByIdAndDelete(matchId);
  return jsonResponse({ message: "Match deleted" });
}
