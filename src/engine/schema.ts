import { z } from "zod";

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = z.string().trim().min(1);
const code = z.string().min(1);
const titles = z.array(text).min(1);
const references = z.array(id).default([]);
const language = z.enum(["python", "javascript"]).default("python");
const coordinate = z.number().min(0).max(100);

const puzzleFields = {
  id,
  title: text,
  prompt: text,
  concept: id,
  layer: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  requires: references,
  awards: references,
  hints: z.tuple([text, text, text]),
  success: text,
  feedback: text,
};

const token = z.strictObject({ id, text });
const choice = z.strictObject({ ...token.shape, feedback: text.optional() });

const test = z.strictObject({
  id,
  label: text,
  args: z.array(z.json()).default([]),
  stdin: z.array(z.string()).default([]),
  expected: z.json(),
  hidden: z.boolean().default(false),
});

const coding = {
  ...puzzleFields,
  language,
  starter: z.string(),
  target: z.discriminatedUnion("mode", [
    z.strictObject({ mode: z.literal("stdout") }),
    z.strictObject({ mode: z.literal("function"), name: z.string().regex(/^[A-Za-z_][A-Za-z0-9_]*$/) }),
  ]),
  tests: z.array(test).min(1),
};

export const puzzleSchema = z.discriminatedUnion("type", [
  z.strictObject({ ...puzzleFields, type: z.literal("interrogation"), choices: z.array(choice).min(2), answer: id }),
  z.strictObject({ ...puzzleFields, type: z.literal("fill"), template: code, tokens: z.array(token).min(1), answer: z.array(id).min(1) }),
  z.strictObject({ ...puzzleFields, type: z.literal("parsons"), lines: z.array(token).min(2), answer: z.array(id).min(2) }),
  z.strictObject({ ...puzzleFields, type: z.literal("trace"), language, snippet: code, answer: z.string() }),
  z.strictObject({ ...coding, type: z.literal("debug") }),
  z.strictObject({ ...coding, type: z.literal("write") }),
  z.strictObject({ ...coding, type: z.literal("cipher"), ciphertext: text }),
  z.strictObject({
    ...puzzleFields,
    type: z.literal("deduction"),
    rows: z.array(token).min(2),
    columns: z.array(token).min(2),
    observations: titles,
    answer: z.record(id, id),
  }),
]);

export const roomSchema = z.strictObject({
  id,
  title: text,
  description: text,
  scene: z.enum([
    "counting-house", "study", "cellar", "archive", "workshop", "office", "observatory",
    "clockworks", "printworks", "registry", "signal-house", "tower",
  ]),
  hotspots: z.array(z.strictObject({
    id,
    label: text,
    object: z.enum(["desk", "bookshelf", "safe", "globe", "fireplace", "gramophone", "portrait", "chalkboard", "door"]),
    x: coordinate,
    y: coordinate,
    puzzle: id,
  })).min(1),
  puzzles: z.array(puzzleSchema).min(3),
  lock: id,
  callingCard: z.strictObject({ puzzle: id, title: text, message: text }),
  blackboard: id.optional(),
});

const caseFields = {
  id,
  number: z.number().int().positive(),
  title: text,
  location: text,
  introduction: text,
  curriculum: z.array(z.strictObject({ id, title: text, note: text })).min(1),
};

export const caseSchema = z.discriminatedUnion("status", [
  z.strictObject({ ...caseFields, status: z.literal("draft"), rooms: z.array(z.strictObject({ id, title: text })).min(3).max(4) }),
  z.strictObject({
    ...caseFields,
    status: z.literal("playable"),
    briefing: z.strictObject({
      title: text,
      passages: titles,
      snippets: z.array(z.strictObject({ id, title: text, language, code, stdin: z.array(z.string()).default([]) })).min(1),
    }),
    suspects: z.array(z.strictObject({ id, name: text, description: text })).min(2),
    evidence: z.array(z.strictObject({ id, title: text, body: text, links: references })).min(1),
    rooms: z.array(roomSchema).min(3).max(4),
    accusation: id,
    summary: text,
    endings: z.array(z.strictObject({ id, title: text, outcome: text })).min(2).optional(),
  }),
]);

export type Case = z.infer<typeof caseSchema>;
export type PlayableCase = Extract<Case, { status: "playable" }>;
export type Room = z.infer<typeof roomSchema>;
export type Puzzle = z.infer<typeof puzzleSchema>;
export type CodingPuzzle = Extract<Puzzle, { type: "debug" | "write" | "cipher" }>;
export type Language = CodingPuzzle["language"];
