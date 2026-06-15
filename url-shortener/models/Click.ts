import mongoose, { Schema, Document, Model } from "mongoose";

export interface IClick extends Document {
  urlId: mongoose.Types.ObjectId;
  timestamp: Date;
  userAgent?: string;
  ip?: string;
  referer?: string;
}

const ClickSchema = new Schema<IClick>({
  urlId: {
    type: Schema.Types.ObjectId,
    ref: "Url",
    required: true,
    index: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
  userAgent: {
    type: String,
  },
  ip: {
    type: String,
  },
  referer: {
    type: String,
  },
});

const Click: Model<IClick> = mongoose.models.Click || mongoose.model<IClick>("Click", ClickSchema);

export default Click;
