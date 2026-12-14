import { useCallback, useEffect, useRef, useState } from "react";
import { isPuzzleSolved, utcDateKey } from "@daily-nono/shared";
import { S } from "./strings/en";
import {
  fetchDaily,
  readCachedPuzzle,
  ApiError,
  type DailyPuzzle,
} from "./api/daily";
import { Board, type Tool } from "./components/Board";
import { Timer, Countdown, fmt } from "./components/Timer";
import {
  loadProgress,
  saveProgress,
  loadStats,
  addDay,
  streak,
  hintDismissed,
  dismissHint,
} from "./storage/storage";

type Load =
  | { k: "loading" }
  | { k: "missing" }
  | { k: "down" }
  | { k: "ready"; p: DailyPuzzle; cached: boolean; offset: number };

export default function App() {
  const [st, setSt] = useState<Load>({ k: "loading" });
  const load = useCallback(async () => {
    setSt({ k: "loading" });
    try {
      const p = await fetchDaily();
      setSt({
        k: "ready",
        p,
        cached: false,
        offset: Date.parse(p.serverTime) - Date.now(),
      });
    } catch (e) {
      const kind = e instanceof ApiError ? e.kind : "down";
      const c =
        kind === "down" ? readCachedPuzzle(utcDateKey(new Date())) : null;
      setSt(c ? { k: "ready", p: c, cached: true, offset: 0 } : { k: kind });
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  if (st.k === "ready")
    return (
      <Game
        key={st.p.puzzleId}
        puzzle={st.p}
        cached={st.cached}
        offset={st.offset}
        onReload={load}
      />
    );
  return (
    <main>
      <h1>{S.app.title}</h1>
      <section className="panel" role="status">
        <p>
          {st.k === "loading"
            ? S.state.loading
            : st.k === "missing"
              ? S.state.missing
              : S.state.down}
        </p>
        {st.k !== "loading" && (
          <button onClick={() => void load()}>{S.state.retry}</button>
        )}
      </section>
    </main>
  );
}

function Game({
  puzzle: p,
  cached,
  offset,
  onReload,
}: {
  puzzle: DailyPuzzle;
  cached: boolean;
  offset: number;
  onReload: () => Promise<void>;
}) {
  const C = p.size.columns,
    total = p.size.rows * C;
  const shape = {
    rows: p.size.rows,
    columns: C,
    rowClues: p.clues.rows,
    columnClues: p.clues.columns,
  };
  const init = useRef(loadProgress(p.puzzleId, total)).current;
  const cellsRef = useRef(init.cellStates);
  const elapsed = useRef(init.elapsedMs);
  const [cells, setCells] = useState(init.cellStates);
  const [tool, setTool] = useState<Tool>("fill");
  const [started, setStarted] = useState(init.started);
  const [done, setDone] = useState(init.completedAt);
  const [days, setDays] = useState(loadStats);
  const [dlg, setDlg] = useState(false),
    [help, setHelp] = useState(false),
    [hint, setHint] = useState(!hintDismissed());
  const [shareMsg, setShareMsg] = useState("");
  const persist = (c: number[], s: boolean, d: string | null) =>
    saveProgress(p.puzzleId, {
      version: 1,
      cellStates: c,
      elapsedMs: elapsed.current,
      started: s,
      completedAt: d,
    });
  const apply = useCallback(
    (i: number, v: number) => {
      if (done || cellsRef.current[i] === v) return;
      const next = cellsRef.current.slice();
      next[i] = v;
      cellsRef.current = next;
      setCells(next);
      setStarted(true);
      if (isPuzzleSolved(next, shape)) {
        const at = new Date().toISOString();
        setDone(at);
        setDays(addDay(days, p.dateKey));
        persist(next, true, at);
        setDlg(true);
      } else persist(next, true, null);
    },
    [done, days],
  );
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = ({ f: "fill", x: "mark", e: "erase" } as Record<string, Tool>)[
        e.key.toLowerCase()
      ];
      if (t) setTool(t);
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, []);
  const n = streak(days, p.dateKey);
  const share = async () => {
    const t = S.completion.shareText(p.puzzleNumber, fmt(elapsed.current));
    try {
      if (navigator.share) {
        await navigator.share({ text: t });
        return;
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(t);
      setShareMsg(S.completion.shareCopied);
    } catch {
      setShareMsg(t);
    }
  };
  return (
    <main>
      <div className="top">
        <h1>{S.app.title}</h1>
        <button
          aria-expanded={help}
          aria-label={S.help.label}
          onClick={() => setHelp(!help)}
        >
          {S.help.button}
        </button>
      </div>
      <div className="meta">
        <span>{S.puzzle.number(p.puzzleNumber)}</span>
        <span>
          {new Intl.DateTimeFormat("en", {
            dateStyle: "medium",
            timeZone: "UTC",
          }).format(new Date(p.dateKey + "T00:00:00Z"))}
        </span>
        <Countdown
          resetAt={p.resetAt}
          offset={offset}
          onReset={() => void onReload()}
          label={S.puzzle.resetIn}
        />
      </div>
      {cached && (
        <div className="banner" role="status">
          <span>{S.state.cached}</span>
          <button onClick={() => void onReload()}>{S.state.retry}</button>
        </div>
      )}
      {hint && (
        <div className="hint">
          <span>{S.hint.text}</span>
          <button
            onClick={() => {
              dismissHint();
              setHint(false);
            }}
          >
            {S.hint.dismiss}
          </button>
        </div>
      )}
      {help && (
        <section className="panel">
          <p>{S.help.body}</p>
          <div className="ex" aria-hidden="true">
            {[1, 1, 1, 0, 1, 1].map((v, i) => (
              <b key={i} className={v ? "f" : ""} />
            ))}
          </div>
          <p>{S.help.example}</p>
        </section>
      )}
      <div className="tools" role="group">
        {(["fill", "mark", "erase"] as Tool[]).map((t) => (
          <button key={t} aria-pressed={tool === t} onClick={() => setTool(t)}>
            {S.tools[t]}
          </button>
        ))}
      </div>
      <div className="stats">
        <span>
          {S.stats.time}{" "}
          <Timer
            running={started && !done}
            initialMs={init.elapsedMs}
            onChange={(ms) => {
              elapsed.current = ms;
              persist(cellsRef.current, true, null);
            }}
          />
        </span>
        <span>
          {S.stats.streak}{" "}
          <b>
            {n} {n === 1 ? S.stats.day : S.stats.days}
          </b>
        </span>
        {done && (
          <>
            <span className="solved">{S.stats.solved}</span>
            <button onClick={() => setDlg(true)}>{S.stats.showResult}</button>
          </>
        )}
      </div>
      <Board
        rows={p.clues.rows}
        cols={p.clues.columns}
        cells={cells}
        tool={tool}
        locked={!!done}
        onApply={apply}
      />
      {dlg && (
        <section className="panel" role="dialog" aria-labelledby="dt">
          <h2 id="dt">{S.completion.title}</h2>
          <p>
            {S.completion.info(
              p.puzzleNumber,
              fmt(elapsed.current),
              `${n} ${n === 1 ? S.stats.day : S.stats.days}`,
            )}
          </p>
          <p>{S.completion.note}</p>
          <div className="row">
            <button onClick={() => void share()}>
              {shareMsg === S.completion.shareCopied
                ? S.completion.shareCopied
                : S.completion.share}
            </button>
            <button onClick={() => setDlg(false)}>{S.completion.close}</button>
          </div>
          {shareMsg && shareMsg !== S.completion.shareCopied && (
            <output>{shareMsg}</output>
          )}
        </section>
      )}
      <div aria-live="polite" style={{ position: "absolute", left: -9999 }}>
        {done ? S.completion.announce : ""}
      </div>
    </main>
  );
}
