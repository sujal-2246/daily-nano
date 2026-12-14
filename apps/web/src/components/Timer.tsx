import { useEffect, useRef, useState } from "react";
export const fmt = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};
/** Owns its own one-second tick so the grid never re-renders for the clock. */
export function Timer({
  running,
  initialMs,
  onChange,
}: {
  running: boolean;
  initialMs: number;
  onChange: (ms: number) => void;
}) {
  const [ms, setMs] = useState(initialMs);
  const acc = useRef(initialMs);
  const cb = useRef(onChange);
  cb.current = onChange;
  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const id = setInterval(() => {
      const n = Date.now();
      if (!document.hidden) acc.current += n - last;
      last = n;
      setMs(acc.current);
      cb.current(acc.current);
    }, 1000);
    return () => clearInterval(id);
  }, [running]);
  return <b>{fmt(ms)}</b>;
}
export function Countdown({
  resetAt,
  offset,
  onReset,
  label,
}: {
  resetAt: string;
  offset: number;
  onReset: () => void;
  label: (t: string) => string;
}) {
  const calc = () =>
    Math.max(
      0,
      Math.floor((Date.parse(resetAt) - (Date.now() + offset)) / 1000),
    );
  const [s, setS] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => {
      const v = calc();
      setS(v);
      if (v === 0) onReset();
    }, 1000);
    return () => clearInterval(id);
  });
  return (
    <span>
      {label(
        [(s / 3600) | 0, ((s % 3600) / 60) | 0, s % 60]
          .map((v) => String(v).padStart(2, "0"))
          .join(":"),
      )}
    </span>
  );
}
