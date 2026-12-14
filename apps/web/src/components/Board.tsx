import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { displayClue, lineMatchesClues } from "@daily-nono/shared";
import { S } from "../strings/en";
export type Tool = "fill" | "mark" | "erase";
interface Props {
  rows: number[][];
  cols: number[][];
  cells: number[];
  tool: Tool;
  locked: boolean;
  onApply: (i: number, v: number) => void;
}
const cellOf = (t: EventTarget | null) =>
  (t as HTMLElement | null)?.closest?.<HTMLElement>(".cell") ?? null;
export const Board = memo(function Board({
  rows,
  cols,
  cells,
  tool,
  locked,
  onApply,
}: Props) {
  const R = rows.length,
    C = cols.length;
  const [hl, setHl] = useState<{ r: number | null; c: number | null }>({
    r: null,
    c: null,
  });
  const [focus, setFocus] = useState(0);
  const drag = useRef<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const u = () => {
      drag.current = null;
    };
    addEventListener("pointerup", u);
    addEventListener("pointercancel", u);
    return () => {
      removeEventListener("pointerup", u);
      removeEventListener("pointercancel", u);
    };
  }, []);
  const rowOk = useMemo(
    () =>
      rows.map((c, y) => lineMatchesClues(cells.slice(y * C, (y + 1) * C), c)),
    [cells, rows, C],
  );
  const colOk = useMemo(
    () =>
      cols.map((c, x) =>
        lineMatchesClues(
          cells.filter((_, i) => i % C === x),
          c,
        ),
      ),
    [cells, cols, C],
  );
  const idx = (e: HTMLElement) => +e.dataset.y! * C + +e.dataset.x!;
  const valFor = (i: number) =>
    tool === "fill"
      ? cells[i] === 1
        ? 0
        : 1
      : tool === "mark"
        ? cells[i] === 2
          ? 0
          : 2
        : 0;
  const down = (e: PointerEvent) => {
    const c = cellOf(e.target);
    if (!c || locked) return;
    e.preventDefault();
    c.focus();
    const i = idx(c);
    drag.current = valFor(i);
    onApply(i, drag.current);
  };
  const move = (e: PointerEvent) => {
    if (drag.current === null) return;
    const c = cellOf(document.elementFromPoint(e.clientX, e.clientY));
    if (c) onApply(idx(c), drag.current);
  };
  const over = (e: PointerEvent) => {
    const t = e.target as HTMLElement,
      c = cellOf(t),
      r = t.closest<HTMLElement>(".rc"),
      k = t.closest<HTMLElement>(".cc");
    if (c) setHl({ r: +c.dataset.y!, c: +c.dataset.x! });
    else if (r) setHl({ r: +r.dataset.r!, c: null });
    else if (k) setHl({ r: null, c: +k.dataset.c! });
  };
  const key = (e: KeyboardEvent) => {
    const c = cellOf(e.target);
    if (!c) return;
    let x = +c.dataset.x!,
      y = +c.dataset.y!;
    const m = (
      {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
      } as Record<string, number[]>
    )[e.key];
    if (m) {
      e.preventDefault();
      x = Math.max(0, Math.min(C - 1, x + m[0]));
      y = Math.max(0, Math.min(R - 1, y + m[1]));
      setFocus(y * C + x);
      root.current?.querySelectorAll<HTMLElement>(".cell")[y * C + x]?.focus();
    } else if ((e.key === " " || e.key === "Enter") && !locked) {
      e.preventDefault();
      onApply(y * C + x, valFor(y * C + x));
    }
  };
  const clue = (a: number[]) =>
    displayClue(a).map((n, i) => <i key={i}>{n}</i>);
  const out = [<div key="corner" />];
  cols.forEach((c, x) =>
    out.push(
      <div
        key={"c" + x}
        className={`cc${colOk[x] ? " ok" : ""}${hl.c === x ? " on" : ""}`}
        data-c={x}
        aria-label={S.clue.col(x + 1, displayClue(c))}
      >
        {clue(c)}
      </div>,
    ),
  );
  rows.forEach((r, y) => {
    out.push(
      <div
        key={"r" + y}
        className={`rc${rowOk[y] ? " ok" : ""}${hl.r === y ? " on" : ""}`}
        data-r={y}
        aria-label={S.clue.row(y + 1, displayClue(r))}
      >
        {clue(r)}
      </div>,
    );
    for (let x = 0; x < C; x++) {
      const i = y * C + x;
      out.push(
        <button
          key={i}
          className={`cell${x % 5 === 4 && x < C - 1 ? " bx" : ""}${y % 5 === 4 && y < R - 1 ? " by" : ""}${hl.r === y || hl.c === x ? " hl" : ""}`}
          data-v={cells[i]}
          data-x={x}
          data-y={y}
          tabIndex={i === focus ? 0 : -1}
          aria-label={S.cell.label(y + 1, x + 1, S.cell.states[cells[i]])}
        />,
      );
    }
  });
  return (
    <div id="wrap">
      <div
        id="board"
        ref={root}
        role="group"
        aria-label={S.board.label}
        style={{ gridTemplateColumns: `auto repeat(${C}, var(--c))` }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerOver={over}
        onPointerLeave={() => setHl({ r: null, c: null })}
        onFocus={(e) => {
          const c = cellOf(e.target);
          if (c) {
            setHl({ r: +c.dataset.y!, c: +c.dataset.x! });
            setFocus(idx(c));
          }
        }}
        onKeyDown={key}
      >
        {out}
      </div>
    </div>
  );
});
