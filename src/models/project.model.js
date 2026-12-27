import mongoose from "mongoose";
import {
  PROJECT_STATUS,
  PROJECT_STATUS_VALUES,
} from "../constants/project.constants.js";

const { Schema } = mongoose;

const projectSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    status: {
      type: String,
      enum: PROJECT_STATUS_VALUES,
      default: PROJECT_STATUS.NOT_STARTED,
    },
    startDate: Date,
    endDate: Date,
    color: {
      type: String,
      match: /^#[0-9a-fA-F]{6}$/,
      default: "#3b82f6",
    },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

projectSchema.index(
  { owner: 1, name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } },
);
projectSchema.index({ owner: 1, status: 1, createdAt: -1 });
projectSchema.index({ owner: 1, createdAt: -1, _id: -1 });

export default mongoose.model("Project", projectSchema);
