import mongoose, { Schema, Document, Types } from "mongoose";

export interface IMatch extends Document {
  _id: Types.ObjectId;
  eventId: Types.ObjectId;
  roundName: string;
  team1Id: Types.ObjectId;
  team2Id: Types.ObjectId;
  team1Score: number;
  team2Score: number;
  matchTime: Date;
  winnerId?: Types.ObjectId;
  pointsAwarded: number;
  status: "upcoming" | "ongoing" | "completed";
}

const MatchSchema = new Schema<IMatch>(
  {
    eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true },
    roundName: { type: String, required: true },
    team1Id: { type: Schema.Types.ObjectId, ref: "Team", required: true },
    team2Id: { type: Schema.Types.ObjectId, ref: "Team", required: true },
    team1Score: { type: Number, default: 0 },
    team2Score: { type: Number, default: 0 },
    matchTime: { type: Date, required: true },
    winnerId: { type: Schema.Types.ObjectId, ref: "Team" },
    pointsAwarded: { type: Number, default: 0 },
    status: { type: String, enum: ["upcoming", "ongoing", "completed"], default: "upcoming" },
  },
  { timestamps: true }
);

export default mongoose.models.Match || mongoose.model<IMatch>("Match", MatchSchema);
