import { Schema, model } from "mongoose";
const schema = new Schema({
  puzzleId: { type: String, required: true },
  puzzleNumber: { type: Number, required: true },
  dateKey: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  rows: { type: Number, required: true },
  columns: { type: Number, required: true },
  rowClues: { type: [[Number]], required: true },
  columnClues: { type: [[Number]], required: true },
  solutionBits: { type: Buffer, required: true, select: false }, // internal only
  difficulty: {
    type: String,
    enum: ["easy", "medium", "hard"],
    required: true,
  },
  status: { type: String, enum: ["draft", "published"], default: "draft" },
  contentVersion: { type: Number, default: 1 },
  publishedAt: { type: Date, default: null },
});
schema.index({ dateKey: 1 }, { unique: true });
schema.index({ puzzleNumber: 1 }, { unique: true });
schema.index({ dateKey: 1, status: 1 });
export const PuzzleModel = model("Puzzle", schema);
