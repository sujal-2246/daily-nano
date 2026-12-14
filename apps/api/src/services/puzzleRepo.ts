import { PuzzleModel } from "../models/Puzzle";
import type { PuzzleDoc } from "./dto";
/** Published-only lookup with a projection that excludes solutionBits. */
export const findPublishedPuzzle = (
  dateKey: string,
): Promise<PuzzleDoc | null> =>
  PuzzleModel.findOne({ dateKey, status: "published" })
    .select(
      "puzzleId puzzleNumber dateKey rows columns rowClues columnClues difficulty",
    )
    .lean<PuzzleDoc>()
    .exec();
