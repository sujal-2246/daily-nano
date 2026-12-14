import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { utcDateKey, nextResetAt } from "@daily-nono/shared";
import { findPublishedPuzzle } from "./services/puzzleRepo";
import { toPublicDto, type PuzzleDoc } from "./services/dto";

export interface AppOptions {
  findPuzzle?: (dateKey: string) => Promise<PuzzleDoc | null>;
  clientOrigin?: string;
  rateLimitPerMin?: number;
  now?: () => Date;
}
export function createApp(o: AppOptions = {}) {
  const now = o.now ?? (() => new Date());
  const find = o.findPuzzle ?? findPublishedPuzzle;
  const app = express();
  app.disable("x-powered-by");
  app.use(helmet());
  if (o.clientOrigin) app.use(cors({ origin: o.clientOrigin }));
  app.use(express.json({ limit: "10kb" }));
  app.use(rateLimit({ windowMs: 60_000, limit: o.rateLimitPerMin ?? 60 }));
  app.get("/api/v1/healthz", (_q, r) => {
    r.json({ status: "ok" });
  });
  app.get("/api/v1/daily", async (_q, res, next) => {
    try {
      const t = now(),
        dateKey = utcDateKey(t);
      const doc = await find(dateKey);
      if (!doc) {
        console.error(
          JSON.stringify({
            level: "error",
            msg: "no published puzzle",
            dateKey,
          }),
        );
        res.status(404).json({
          error: {
            code: "PUZZLE_UNAVAILABLE",
            message: "Today's puzzle is not available.",
          },
        });
        return;
      }
      // Cached copies must not outlive UTC midnight.
      const ttl = Math.max(
        0,
        Math.min(
          60,
          Math.floor((Date.parse(nextResetAt(t)) - t.getTime()) / 1000),
        ),
      );
      res
        .set("Cache-Control", `public, max-age=${ttl}, must-revalidate`)
        .json(toPublicDto(doc, t));
    } catch (e) {
      next(e);
    }
  });
  app.use((_q: Request, r: Response) => {
    r.status(404).json({ error: { code: "NOT_FOUND", message: "Not found." } });
  });
  app.use((e: unknown, _q: Request, r: Response, _n: NextFunction) => {
    console.error(
      JSON.stringify({
        level: "error",
        msg: String(e instanceof Error ? e.stack : e),
      }),
    ); // stack stays in logs
    r.status(500).json({
      error: { code: "INTERNAL", message: "Something went wrong." },
    });
  });
  return app;
}
