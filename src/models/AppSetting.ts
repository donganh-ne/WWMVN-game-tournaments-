import mongoose, { Schema, Document } from "mongoose";

export interface IAppSetting extends Document {
  key: string;
  value: string;
}

const AppSettingSchema = new Schema<IAppSetting>(
  {
    key: { type: String, required: true, unique: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export default mongoose.models.AppSetting || mongoose.model<IAppSetting>("AppSetting", AppSettingSchema);
