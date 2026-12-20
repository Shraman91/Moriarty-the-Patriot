# Authoring a case

The game treats each playable case as a sequence of rooms. Each room presents surface clues, hidden clues, and a master lock. A good lock asks the player to use something they have just seen in a clue, a lesson, or a program. Use short dialogue to establish what went wrong, then use plain language to explain the programming concept.

## Create the file

1. Add `content/cases/<case-id>.json`. Match the filename to the case ID. Give it the next unique case number and list the terms it teaches in `curriculum`. IDs use lowercase words separated by hyphens.
2. A draft needs its identifier, case number, title, location, introduction, curriculum, and three or four named rooms. To publish, switch its status to `playable` and add a briefing, suspects, evidence, complete rooms, an accusation, and a summary.
3. Give each room its own ID, scene, hotspots, puzzles, layer-3 `lock`, and `callingCard`. A hotspot identifies a scene object and percentage coordinates. Its `puzzle` field points to a puzzle in that same room. The game also lists the objects as keyboard-accessible buttons.
4. A puzzle's `requires` lists earlier evidence and its `awards` lists the evidence it produces. Every listed clue needs a source. Use evidence `links` to show relationships on the Case Board. Put the accusation in the last room and use its requirements to collect the significant story clues. An optional blackboard puzzle awards bonus XP and should stay outside the core dependency chain.
5. End the room with a cipher puzzle whose ID matches `callingCard.puzzle`. The calling card message is displayed after the code succeeds. Optional case endings each supply a title and outcome. The choices become available after the accusation is solved.

The exact fields and payloads are in [the TypeScript and Zod schema](src/engine/schema.ts). [The Locked Study](content/cases/locked-study.json) shows a complete case with cross-room evidence and calls to the code runner.

## Choose the puzzle format

| Type | Data to supply |
| --- | --- |
| `interrogation` | Choices and a correct choice ID. Add feedback to individual wrong choices when it teaches something new. |
| `fill` | Code with `___` placeholders, tokens, and one answer token ID for every blank. |
| `parsons` | Shuffled lines and their correct ID order. Keep indentation in the line text. |
| `trace` | A snippet, language, and expected output text. Give enough context to trace the values on paper. |
| `debug` | Broken starter code, a target, and tests that demonstrate both the bug and the repaired behavior. |
| `write` | Starter code, a target, and visible and hidden tests. State the input and output contract in the prompt. |
| `cipher` | A reversible classroom text exercise, its ciphertext, and tests for the function or printed result. |
| `deduction` | Rows, columns, observations, and a mapping from each row ID to its correct column ID. |

Every puzzle needs three hints in order. Open with an observation, name the relevant concept in the second hint, and give the player a near-solution in the third. Wrong-answer feedback should point to one idea to reconsider.

For a `stdout` test, supply each input line in `stdin` and put the expected output in a string. The harness normalizes CRLF and a final newline. It preserves other spacing and line breaks. With a `function` target, give the function name, positional `args`, and a JSON value it must return. Include an ordinary example among the visible tests and put meaningful edge cases among the sealed tests. The lab report conceals sealed cases in the interface.

## Verify before opening the case

```sh
npm run validate:content
npm run lint
npm test
npm run build
```

Use a fresh browser profile to play the case in story order. Try an incorrect reply, request all three hints on a sample puzzle, run a passing and failing test, decode each card, and reload with a partly completed case. Verify that you can reach every lock using the keyboard and that revisiting a room does not duplicate evidence or XP.

For additional practice questions, add a challenge to `content/practice.json` and reference the case and concept it reviews. Cold Cases become available after the referenced case is closed. Keep daily questions brief enough to solve without knowing the story.
