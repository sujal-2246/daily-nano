export type Cell = 0 | 1;
export interface PuzzleClues {
  rows: number;
  columns: number;
  rowClues: number[][];
  columnClues: number[][];
}
export interface Puzzle extends PuzzleClues {
  solution: Cell[][];
}
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  solutionCount: number;
}
