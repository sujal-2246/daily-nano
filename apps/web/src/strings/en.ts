export const S = {
  app: { title: "Daily Nono" },
  puzzle: {
    number: (n: number) => `Puzzle #${n}`,
    resetIn: (t: string) => `Next puzzle in ${t}`,
  },
  board: { label: "Puzzle board" },
  hint: {
    text: "Fill cells so each line matches its numbers.",
    dismiss: "Dismiss",
  },
  help: {
    button: "?",
    label: "How to play",
    body: "Each number is a run of filled cells in that row or column. Runs are separated by at least one empty cell.",
    example: "Clue 3 2 means three filled, a gap, then two filled.",
  },
  tools: { fill: "Fill", mark: "Mark empty", erase: "Erase" },
  stats: {
    time: "Time",
    streak: "Streak",
    day: "day",
    days: "days",
    solved: "Solved",
    showResult: "Show result",
  },
  cell: {
    label: (r: number, c: number, s: string) => `Row ${r}, column ${c}, ${s}`,
    states: ["unknown", "filled", "marked empty"],
  },
  clue: {
    row: (r: number, a: number[]) => `Row ${r} clue: ${a.join(" ")}`,
    col: (c: number, a: number[]) => `Column ${c} clue: ${a.join(" ")}`,
  },
  completion: {
    title: "Solved!",
    info: (n: number, t: string, s: string) =>
      `Puzzle #${n} in ${t}. Streak: ${s}`,
    note: "Stats are stored on this device only and do not sync.",
    share: "Share result",
    shareCopied: "Copied",
    close: "Close",
    announce: "Puzzle solved.",
    shareText: (n: number, t: string) => `Daily Nono #${n} — Solved in ${t}`,
  },
  state: {
    loading: "Loading today’s puzzle…",
    missing: "Today’s puzzle is not available yet.",
    down: "Could not reach the puzzle server.",
    retry: "Try again",
    cached: "Offline: showing a saved copy of today’s puzzle.",
    loadError: "Something went wrong.",
  },
};
