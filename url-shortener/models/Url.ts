import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUrl extends Document {
  originalUrl: string;
  shortCode: string;
  title?: string;
  createdAt: Date;
}

const UrlSchema = new Schema<IUrl>({
  originalUrl: {
    type: String,
    required: [true, "Original URL is required"],
    trim: true,
  },
  shortCode: {
    type: String,
    required: [true, "Short code is required"],
    unique: true,
    trim: true,
    index: true,
  },
  title: {
    type: String,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Url: Model<IUrl> = mongoose.models.Url || mongoose.model<IUrl>("Url", UrlSchema);

export default Url;
