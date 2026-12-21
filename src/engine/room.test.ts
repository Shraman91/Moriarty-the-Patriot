import { beforeEach, describe, expect, it } from "vitest";
import { caseFinished, emptyProgress, puzzleBlock, roomOpen, solve } from "./room";
import type { PlayableCase, Puzzle, Room } from "./schema";
import { startingInsight } from "./scoring";
import { useGame } from "./store";
import { validateCases } from "./validate";

function puzzle(id: string, layer: Puzzle["layer"], requires: string[] = [], awards: string[] = []): Puzzle {
  return { id, layer, title: id, type: "trace", language: "python", concept: "prints",
    snippet: "print(7)", answer: "7", prompt: "What prints?", requires, awards,
    hints: ["Try reading the line.", "Look inside the parentheses.", "There is one digit."],
    feedback: "Read the value.", success: "The lock clicks." };
}

function room(id: string, evidence?: string): Room {
  const call = puzzle(`${id}-card`, 3);
  const puzzles: Puzzle[] = [
    puzzle(`${id}-one`, 1, evidence ? [evidence] : [], id === "desk" ? ["receipt"] : []),
    puzzle(`${id}-two`, 2),
    puzzle(`${id}-lock`, 3),
    { ...call, type: "cipher", language: "python", starter: "", ciphertext: "7", target: { mode: "stdout" },
      tests: [
        { id: "seen", label: "Read the code", hidden: false, args: [], stdin: [], expected: "7" },
        { id: "private", label: "Check the spacing", hidden: true, args: [], stdin: [], expected: "7" },
      ] },
  ];
  return { id, title: id, description: id, scene: "study", lock: `${id}-lock`,
    callingCard: { puzzle: call.id, title: "A letter", message: "Good day." },
    hotspots: puzzles.slice(0, 3).map(({ id }) => ({ id: `${id}-spot`, object: "desk", label: id, x: 50, y: 50, puzzle: id })),
    puzzles };
}

function fullCase(): PlayableCase {
  const last = room("cellar");
  const accusation = puzzle("accusation", 3);
  last.puzzles.push(accusation);
  last.hotspots.push({ id: "accusation-spot", object: "door", label: "Accuse", x: 50, y: 50, puzzle: accusation.id });
  return {
    id: "test-case", number: 1, status: "playable", title: "Test", location: "The Yard", introduction: "A lock.",
    curriculum: [{ id: "prints", title: "Print", note: "Show a value." }],
    briefing: { title: "Briefing", passages: ["Try print."], snippets: [{ id: "example", title: "Example", code: "print(7)", language: "python", stdin: [] }] },
    suspects: [{ id: "alice", name: "Alice", description: "Clerk" }, { id: "ben", name: "Ben", description: "Porter" }],
    evidence: [{ id: "receipt", title: "Receipt", body: "Paid at seven.", links: [] }],
    rooms: [room("desk"), room("office", "receipt"), last],
    accusation: accusation.id, summary: "Well solved.",
  };
}

describe("room dependencies", () => {
  it("opens later layers and rooms only after prerequisites", () => {
    const file = fullCase();
    const [start, next] = file.rooms;
    const [surface, hidden, lock, card] = start.puzzles;
    expect(roomOpen(file, next.id, emptyProgress)).toBe(false);
    expect(puzzleBlock(file, start, hidden, emptyProgress)).toBe("layer");
    expect(puzzleBlock(file, start, card, emptyProgress)).toBe("lock");
    let progress = solve(emptyProgress, surface, 0);
    expect(progress.evidence).toEqual(["receipt"]);
    expect(puzzleBlock(file, start, hidden, progress)).toBeUndefined();
    progress = solve(solve(progress, hidden, 1), lock, 2);
    expect(roomOpen(file, next.id, progress)).toBe(true);
    expect(puzzleBlock(file, next, next.puzzles[0], progress)).toBeUndefined();
  });

  it("validates cross-room evidence and catches a dependency cycle", () => {
    const file = fullCase();
    expect(validateCases([file])).toEqual([]);
    file.rooms[0].puzzles[0].requires = ["receipt"];
    expect(validateCases([file])).toContain('test-case: Puzzle "desk-one" is unreachable. Check evidence and layer dependencies.');
  });
});

describe("scoring and saves", () => {
  beforeEach(() => {
    useGame.setState({ cases: {}, xp: 0, insight: startingInsight, streak: 0, lastRoom: null, endings: {} });
  });

  it("charges hints once and does not award experience for replayed answers", () => {
    const file = fullCase();
    const id = file.rooms[0].puzzles[0].id;
    const actions = useGame.getState();
    expect(actions.revealHint(file, id)).toBe(true);
    expect(useGame.getState().insight).toBe(startingInsight - 1);
    expect(actions.submit(file, id, "8")).toBe("incorrect");
    expect(actions.submit(file, id, "7")).toBe("solved");
    const { xp, insight, streak } = useGame.getState();
    expect(xp).toBe(10);
    expect(insight).toBe(startingInsight + 1);
    expect(streak).toBe(1);
    expect(actions.submit(file, id, "7")).toBe("solved");
    expect(useGame.getState().xp).toBe(xp);
  });

  it("closes a branching case after the player chooses a valid ending", () => {
    const file = fullCase();
    file.endings = [
      { id: "arrest", title: "Arrest", outcome: "The warrant is served." },
      { id: "publish", title: "Publish", outcome: "The morning edition goes to press." },
    ];
    const { chooseEnding } = useGame.getState();
    chooseEnding(file, "publish");
    expect(useGame.getState().endings[file.id]).toBeUndefined();

    const accusation = file.rooms.at(-1)!.puzzles.find(({ id }) => id === file.accusation)!;
    const progress = solve(emptyProgress, accusation, 1);
    useGame.setState({ cases: { [file.id]: progress } });
    chooseEnding(file, "unknown");
    expect(caseFinished(file, progress, useGame.getState().endings[file.id])).toBe(false);

    chooseEnding(file, "publish");
    chooseEnding(file, "arrest");
    const endingId = useGame.getState().endings[file.id];
    expect(endingId).toBe("publish");
    expect(caseFinished(file, progress, endingId)).toBe(true);
  });
});
