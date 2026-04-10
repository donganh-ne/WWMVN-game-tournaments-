import mongoose, { Schema, Document, Types } from "mongoose";

export interface IEventTeam {
  teamId: Types.ObjectId;
  points: number;
  wins: number;
  losses: number;
  rank: number;
}

export interface IEvent extends Document {
  _id: Types.ObjectId;
  name: string;
  image: string;
  description: string;
  prizes: string;
  status: "draft" | "active" | "completed";
  teams: IEventTeam[];
  createdBy: Types.ObjectId;
}

const EventTeamSchema = new Schema<IEventTeam>(
  {
    teamId: { type: Schema.Types.ObjectId, ref: "Team", required: true },
    points: { type: Number, default: 0 },
    wins: { type: Number, default: 0 },
    losses: { type: Number, default: 0 },
    rank: { type: Number, default: 0 },
  },
  { _id: false }
);

const EventSchema = new Schema<IEvent>(
  {
    name: { type: String, required: true },
    image: { type: String, default: "" },
    description: { type: String, default: "" },
    prizes: { type: String, default: "" },
    status: { type: String, enum: ["draft", "active", "completed"], default: "draft" },
    teams: [EventTeamSchema],
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export default mongoose.models.Event || mongoose.model<IEvent>("Event", EventSchema);
