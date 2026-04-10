import mongoose, { Schema, Document, Types } from "mongoose";

export interface ITeam extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  name: string;
  leaderName: string;
  members: string[];
  image: string;
}

const TeamSchema = new Schema<ITeam>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    name: { type: String, default: "" },
    leaderName: { type: String, default: "" },
    members: [{ type: String }],
    image: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.Team || mongoose.model<ITeam>("Team", TeamSchema);
