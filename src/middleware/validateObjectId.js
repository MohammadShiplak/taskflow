import mongoose from "mongoose";

export function validateObjectId(req, res, next, id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ error: "Invalid id" });
  }
  next();
}
