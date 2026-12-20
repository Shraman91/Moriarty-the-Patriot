import type { CodingPuzzle, Puzzle } from "./schema";

export type PaperPuzzle = Exclude<Puzzle, CodingPuzzle>;
export type PaperAnswer = string | string[] | Record<string, string>;

export function isCodingPuzzle(puzzle: Puzzle): puzzle is CodingPuzzle {
  return puzzle.type === "write" || puzzle.type === "debug" || puzzle.type === "cipher";
}

export function checkAnswer(puzzle: PaperPuzzle, answer: PaperAnswer): boolean {
  switch (puzzle.type) {
    case "trace":
      return typeof answer === "string" && answer.replaceAll("\r\n", "\n").trim() === puzzle.answer.trim();
    case "interrogation":
      return answer === puzzle.answer;
    case "fill":
    case "parsons":
      return Array.isArray(answer)
        && answer.length === puzzle.answer.length
        && puzzle.answer.every((token, index) => answer[index] === token);
    case "deduction":
      return typeof answer === "object"
        && !Array.isArray(answer)
        && Object.keys(answer).length === puzzle.rows.length
        && puzzle.rows.every(({ id }) => answer[id] === puzzle.answer[id]);
  }
}
