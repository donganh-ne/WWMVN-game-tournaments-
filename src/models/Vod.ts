import mongoose, { Schema, Document, Types } from "mongoose";

export interface IVod extends Document {
  _id: Types.ObjectId;
  title: string;
  thumbnail: string;
  youtubeUrl: string;
  uploadedBy: Types.ObjectId;
}

const VodSchema = new Schema<IVod>(
  {
    title: { type: String, required: true },
    thumbnail: { type: String, default: "" },
    youtubeUrl: { type: String, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export default mongoose.models.Vod || mongoose.model<IVod>("Vod", VodSchema);
