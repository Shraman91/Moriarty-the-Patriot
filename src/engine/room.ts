import type { PlayableCase, Puzzle, Room } from "./schema";

export type Progress = {
  solved: Record<string, number>;
  evidence: string[];
  attempted: Record<string, number>;
  hints: Record<string, number>;
};

export const emptyProgress: Progress = { solved: {}, evidence: [], attempted: {}, hints: {} };

export function hasSolved(progress: Progress, id: string) {
  return Object.hasOwn(progress.solved, id);
}

export function puzzleIn(file: PlayableCase, puzzleId: string) {
  for (const room of file.rooms) {
    const puzzle = room.puzzles.find(({ id }) => id === puzzleId);
    if (puzzle) return { room, puzzle };
  }
}

export function ordinaryPuzzle(file: PlayableCase, room: Room, id: string) {
  return ![room.lock, room.callingCard.puzzle, room.blackboard, file.accusation].includes(id);
}

export function roomOpen(file: { rooms: readonly Pick<Room, "id" | "lock">[] }, roomId: string, progress: Progress) {
  const index = file.rooms.findIndex(({ id }) => id === roomId);
  return index >= 0 && file.rooms.slice(0, index).every(({ lock }) => hasSolved(progress, lock));
}

export function puzzleBlock(file: PlayableCase, room: Room, puzzle: Puzzle, progress: Progress) {
  if (!roomOpen(file, room.id, progress)) return "room";
  if (puzzle.requires.some((evidence) => !progress.evidence.includes(evidence))) return "evidence";
  if (puzzle.id === file.accusation && file.rooms.some(({ lock }) => !hasSolved(progress, lock))) return "lock";
  if (puzzle.id === room.callingCard.puzzle && !hasSolved(progress, room.lock)) return "lock";
  if (puzzle.id === room.lock || ordinaryPuzzle(file, room, puzzle.id)) {
    const prerequisites = room.puzzles.filter((candidate) =>
      ordinaryPuzzle(file, room, candidate.id) && candidate.layer < puzzle.layer,
    );
    if (prerequisites.some(({ id }) => !hasSolved(progress, id))) return "layer";
  }
}

export function solve(progress: Progress, puzzle: Puzzle, now: number): Progress {
  return {
    ...progress,
    solved: { ...progress.solved, [puzzle.id]: now },
    evidence: [...new Set([...progress.evidence, ...puzzle.awards])],
  };
}

export function caseFinished(file: { accusation: string; endings?: readonly { id: string }[] }, progress: Progress, endingId?: string) {
  return hasSolved(progress, file.accusation) && (!file.endings || file.endings.some(({ id }) => id === endingId));
}
