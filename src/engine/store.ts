import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { checkAnswer, isCodingPuzzle, type PaperAnswer } from "./answers";
import { caseFinished, emptyProgress, hasSolved, puzzleBlock, puzzleIn, roomOpen, solve, type Progress } from "./room";
import { insightCosts, scoreFor, startingInsight } from "./scoring";
import type { PlayableCase } from "./schema";
import { localGamePersistence } from "./storage";

type Save = {
  cases: Record<string, Progress>;
  xp: number;
  insight: number;
  streak: number;
  lastRoom: { caseId: string; roomId: string } | null;
  notebook: string;
  briefed: string[];
  snippets: Record<string, string>;
  pins: Record<string, { x: number; y: number }>;
  challenges: Record<string, number>;
  bestTimes: Record<string, number>;
  endings: Record<string, string>;
};

type ActionResult = "solved" | "incorrect" | "blocked";
type GameStore = Save & {
  submit: (file: PlayableCase, puzzleId: string, answer: PaperAnswer | boolean) => ActionResult;
  revealHint: (file: PlayableCase, puzzleId: string) => boolean;
  visit: (file: PlayableCase, roomId: string) => boolean;
  writeNote: (notebook: string) => void;
  readBriefing: (caseId: string) => void;
  saveSnippet: (key: string, code: string) => void;
  movePin: (key: string, position: { x: number; y: number }) => void;
  finishChallenge: (key: string, xp: number) => void;
  recordTime: (key: string, elapsed: number) => void;
  chooseEnding: (file: PlayableCase, id: string) => void;
};

const newSave: Save = {
  cases: {},
  xp: 0,
  insight: startingInsight,
  streak: 0,
  lastRoom: null,
  notebook: "",
  briefed: [],
  snippets: {},
  pins: {},
  challenges: {},
  bestTimes: {},
  endings: {},
};

export const useGame = create<GameStore>()(
  persist((set, get) => ({
    ...newSave,
    submit(file, puzzleId, answer) {
      const entry = puzzleIn(file, puzzleId);
      const state = get();
      const progress = state.cases[file.id] ?? emptyProgress;
      if (!entry || puzzleBlock(file, entry.room, entry.puzzle, progress)) return "blocked";
      if (hasSolved(progress, puzzleId)) return "solved";
      const { puzzle, room } = entry;
      const mistakes = progress.attempted[puzzleId] ?? 0;
      const correct = isCodingPuzzle(puzzle)
        ? answer === true
        : typeof answer !== "boolean" && checkAnswer(puzzle, answer);
      if (!correct) {
        set({ streak: 0, cases: {
          ...state.cases,
          [file.id]: { ...progress, attempted: { ...progress.attempted, [puzzleId]: mistakes + 1 } },
        } });
        return "incorrect";
      }
      set({
        xp: state.xp + scoreFor(puzzle.layer, mistakes, progress.hints[puzzleId] ?? 0) + (room.blackboard === puzzleId ? 15 : 0),
        insight: state.insight + 2,
        streak: state.streak + 1,
        cases: { ...state.cases, [file.id]: solve(progress, puzzle, Date.now()) },
      });
      return "solved";
    },
    revealHint(file, puzzleId) {
      const entry = puzzleIn(file, puzzleId);
      const state = get();
      const progress = state.cases[file.id] ?? emptyProgress;
      if (!entry || hasSolved(progress, puzzleId) || puzzleBlock(file, entry.room, entry.puzzle, progress)) return false;
      const count = progress.hints[puzzleId] ?? 0;
      const cost: number | undefined = insightCosts[count];
      if (cost === undefined || state.insight < cost) return false;
      set({
        insight: state.insight - cost,
        cases: { ...state.cases, [file.id]: { ...progress, hints: { ...progress.hints, [puzzleId]: count + 1 } } },
      });
      return true;
    },
    visit(file, roomId) {
      if (!roomOpen(file, roomId, get().cases[file.id] ?? emptyProgress)) return false;
      set({ lastRoom: { caseId: file.id, roomId } });
      return true;
    },
    writeNote: (notebook) => set({ notebook }),
    readBriefing: (caseId) => set((state) => ({ briefed: [...new Set([...state.briefed, caseId])] })),
    saveSnippet: (key, code) => set((state) => ({ snippets: { ...state.snippets, [key]: code } })),
    movePin: (key, position) => set((state) => ({ pins: { ...state.pins, [key]: position } })),
    finishChallenge: (key, xp) => set((state) => {
      const now = Date.now();
      const previous = state.challenges[key];
      const repeated = previous !== undefined && (!key.startsWith("review/") || now < previous + 3 * 86_400_000);
      return repeated ? state : { challenges: { ...state.challenges, [key]: now }, xp: state.xp + xp };
    }),
    recordTime: (key, elapsed) => set((state) => {
      const previous = state.bestTimes[key];
      if (!Number.isFinite(elapsed) || elapsed <= 0 || previous !== undefined && previous <= elapsed) return state;
      return { bestTimes: { ...state.bestTimes, [key]: elapsed } };
    }),
    chooseEnding: (file, id) => set((state) => {
      const progress = state.cases[file.id] ?? emptyProgress;
      if (!file.endings?.some((ending) => ending.id === id) || !hasSolved(progress, file.accusation)
        || caseFinished(file, progress, state.endings[file.id])) return state;
      return { endings: { ...state.endings, [file.id]: id } };
    }),
  }), {
    name: "moriarty-investigation",
    version: 1,
    storage: createJSONStorage(() => localGamePersistence),
    skipHydration: true,
    partialize: ({ cases, xp, insight, streak, lastRoom, notebook, briefed, snippets, pins, challenges, bestTimes, endings }) =>
      ({ cases, xp, insight, streak, lastRoom, notebook, briefed, snippets, pins, challenges, bestTimes, endings }),
  }),
);
