import { checkAnswer, isCodingPuzzle } from "./answers.ts";
import { emptyProgress, hasSolved, ordinaryPuzzle, puzzleBlock, roomOpen, solve } from "./room.ts";
import type { Case, PlayableCase, Puzzle, Room } from "./schema";

function duplicates(ids: string[]) {
  return [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
}

function validatePuzzle(puzzle: Puzzle, report: (message: string) => void) {
  const verifyIds = (ids: string[], label: string) => {
    for (const duplicate of duplicates(ids)) report(`${label} repeats "${duplicate}"`);
  };

  if (isCodingPuzzle(puzzle)) {
    verifyIds(puzzle.tests.map(({ id }) => id), "Tests");
    if (puzzle.tests.every(({ hidden }) => hidden)) report("Add at least one visible test");
    if (["write", "cipher"].includes(puzzle.type) && puzzle.tests.every(({ hidden }) => !hidden)) {
      report("Add at least one hidden test");
    }
    if (puzzle.target.mode === "stdout" && puzzle.tests.some(({ expected }) => typeof expected !== "string")) {
      report("Stdout tests must expect text");
    }
    return;
  }

  switch (puzzle.type) {
    case "interrogation": {
      const choices = puzzle.choices.map(({ id }) => id);
      verifyIds(choices, "Choices");
      if (!choices.includes(puzzle.answer)) report("Answer refers to an unknown choice");
      break;
    }
    case "fill": {
      const tokens = puzzle.tokens.map(({ id }) => id);
      verifyIds(tokens, "Tokens");
      if (puzzle.template.split("___").length - 1 !== puzzle.answer.length) report("Each blank needs one answer token");
      if (puzzle.answer.some((id) => !tokens.includes(id))) report("Answer uses an unknown token");
      break;
    }
    case "parsons": {
      const lines = puzzle.lines.map(({ id }) => id);
      verifyIds(lines, "Lines");
      verifyIds(puzzle.answer, "Answer");
      if (lines.length !== puzzle.answer.length || lines.some((id) => !puzzle.answer.includes(id))) {
        report("Answer must order every line exactly once");
      }
      break;
    }
    case "deduction": {
      const rows = puzzle.rows.map(({ id }) => id);
      const columns = puzzle.columns.map(({ id }) => id);
      verifyIds(rows, "Rows");
      verifyIds(columns, "Columns");
      if (!checkAnswer(puzzle, puzzle.answer) || Object.values(puzzle.answer).some((id) => !columns.includes(id))) {
        report("Answer must map every row to a valid column");
      }
      break;
    }
  }
}

function validateRoom(file: PlayableCase, room: Room, report: (message: string) => void) {
  const puzzles = new Map(room.puzzles.map((puzzle) => [puzzle.id, puzzle]));
  const reserved = [room.lock, room.callingCard.puzzle, room.blackboard].filter((id) => id !== undefined);
  if (new Set(reserved).size !== reserved.length) report("Room lock, calling card, and blackboard must use distinct puzzles");
  if (puzzles.get(room.lock)?.layer !== 3) report("Room lock must be a layer 3 puzzle in this room");
  if (puzzles.get(room.callingCard.puzzle)?.type !== "cipher") report("Calling card must reference a cipher puzzle in this room");
  if (room.blackboard && !puzzles.has(room.blackboard)) report("Blackboard references an unknown puzzle");
  for (const layer of [1, 2]) {
    if (!room.puzzles.some((puzzle) => puzzle.layer === layer && ordinaryPuzzle(file, room, puzzle.id))) {
      report(`Layer ${layer} needs a required puzzle`);
    }
  }
  for (const hotspot of room.hotspots) {
    if (!puzzles.has(hotspot.puzzle)) report(`Hotspot "${hotspot.id}" references an unknown puzzle "${hotspot.puzzle}"`);
  }
  for (const puzzle of room.puzzles) {
    const surfaced = room.hotspots.some(({ puzzle: id }) => id === puzzle.id) || puzzle.id === room.callingCard.puzzle;
    if (!surfaced) report(`Puzzle "${puzzle.id}" has no way to open it`);
    if (ordinaryPuzzle(file, room, puzzle.id) && puzzle.layer === 3) {
      report(`Puzzle "${puzzle.id}" must be in layer 1 or 2, or be a named final or bonus puzzle`);
    }
  }
}

function validatePlayable(file: PlayableCase) {
  const errors: string[] = [];
  const allPuzzles = file.rooms.flatMap(({ puzzles }) => puzzles);
  const evidence = new Set(file.evidence.map(({ id }) => id));
  const concepts = new Set(file.curriculum.map(({ id }) => id));
  const duplicatesIn = [
    ["evidence IDs", file.evidence.map(({ id }) => id)],
    ["hotspot IDs", file.rooms.flatMap(({ hotspots }) => hotspots.map(({ id }) => id))],
    ["puzzle IDs", allPuzzles.map(({ id }) => id)],
    ["suspect IDs", file.suspects.map(({ id }) => id)],
    ["briefing snippet IDs", file.briefing.snippets.map(({ id }) => id)],
    ["ending IDs", file.endings?.map(({ id }) => id) ?? []],
  ] as const;
  for (const [label, ids] of duplicatesIn) {
    for (const id of duplicates(ids)) errors.push(`Duplicate ${label}: "${id}"`);
  }
  const finale = file.rooms.at(-1);
  if (!finale?.puzzles.some(({ id, layer }) => id === file.accusation && layer === 3)
    || [finale.lock, finale.callingCard.puzzle, finale.blackboard].includes(file.accusation)) {
    errors.push("The accusation must be a distinct layer 3 puzzle in the final room");
  }
  for (const room of file.rooms) {
    validateRoom(file, room, (message) => errors.push(`${room.id}: ${message}`));
    for (const puzzle of room.puzzles) {
      const report = (message: string) => errors.push(`${room.id}/${puzzle.id}: ${message}`);
      if (!concepts.has(puzzle.concept)) report(`Unknown concept "${puzzle.concept}"`);
      for (const id of [...puzzle.requires, ...puzzle.awards]) {
        if (!evidence.has(id)) report(`Unknown evidence "${id}"`);
      }
      if (room.blackboard === puzzle.id && puzzle.awards.length) report("Bonus puzzles cannot award dependency evidence");
      validatePuzzle(puzzle, report);
    }
  }
  for (const clue of file.evidence) {
    if (!allPuzzles.some(({ awards }) => awards.includes(clue.id))) errors.push(`Orphan evidence "${clue.id}" has no source`);
    for (const linked of clue.links) {
      if (linked === clue.id || !evidence.has(linked)) errors.push(`Evidence "${clue.id}" has an invalid link to "${linked}"`);
    }
  }
  if (errors.length) return errors;

  let progress = emptyProgress;
  for (let pass = 0; pass < allPuzzles.length; pass++) {
    const previous = progress;
    for (const room of file.rooms) {
      for (const puzzle of room.puzzles) {
        if (!hasSolved(progress, puzzle.id) && !puzzleBlock(file, room, puzzle, progress)) progress = solve(progress, puzzle, 0);
      }
    }
    if (previous === progress) break;
  }
  for (const room of file.rooms) {
    if (!roomOpen(file, room.id, progress)) errors.push(`Room "${room.id}" is unreachable`);
    for (const puzzle of room.puzzles) {
      if (!hasSolved(progress, puzzle.id)) errors.push(`Puzzle "${puzzle.id}" is unreachable. Check evidence and layer dependencies.`);
    }
  }
  return errors;
}

export function validateCases(files: Case[]) {
  const errors: string[] = [];
  if (!files.length) errors.push("No case JSON files found");
  for (const id of duplicates(files.map((file) => file.id))) errors.push(`Duplicate case ID "${id}"`);
  for (const number of duplicates(files.map((file) => String(file.number)))) errors.push(`Duplicate case number "${number}"`);
  for (const file of files) {
    const report = (message: string) => errors.push(`${file.id}: ${message}`);
    for (const id of duplicates(file.rooms.map((room) => room.id))) report(`Duplicate room ID "${id}"`);
    for (const id of duplicates(file.curriculum.map((concept) => concept.id))) report(`Duplicate concept ID "${id}"`);
    if (file.status === "playable") validatePlayable(file).forEach(report);
  }
  return errors;
}
