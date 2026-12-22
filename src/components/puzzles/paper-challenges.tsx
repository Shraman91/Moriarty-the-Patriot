"use client";

import { Fragment, useId, useState } from "react";
import { ArrowDown, ArrowUp, ChevronRight, GripVertical } from "lucide-react";
import type { PaperAnswer, PaperPuzzle } from "@/engine/answers";

type Challenge<Type extends PaperPuzzle["type"]> = {
  puzzle: Extract<PaperPuzzle, { type: Type }>;
  submit: (answer: PaperAnswer) => void;
};

export function Interrogation({ puzzle, submit }: Challenge<"interrogation">) {
  return (
    <fieldset className="choice-list">
      <legend>Choose your reply</legend>
      {puzzle.choices.map((choice) => (
        <button type="button" key={choice.id} className="small-brass" onClick={() => submit(choice.id)}>
          <span>{choice.text}</span><ChevronRight size={16} aria-hidden="true" />
        </button>
      ))}
    </fieldset>
  );
}

export function FillCode({ puzzle, submit }: Challenge<"fill">) {
  const segments = puzzle.template.split("___");
  const [slots, setSlots] = useState<string[]>(() => Array.from({ length: segments.length - 1 }, () => ""));
  const [selected, setSelected] = useState(0);

  const insert = (id: string, position: number) => {
    if (!puzzle.tokens.some((token) => token.id === id)) return;
    setSlots((values) => values.map((value, index) => position === index ? id : value));
    setSelected((position + 1) % slots.length);
  };

  return (
    <div className="challenge-fields">
      <p>Select a blank and then a token, or drag a token into a blank.</p>
      <div className="code-snippet token-letter">
        {segments.map((segment, index) => (
          <Fragment key={index}>
            {segment}
            {index < slots.length && <button type="button" className="token-slot" aria-pressed={selected === index}
              aria-label={`Blank ${index + 1}${slots[index] ? `, ${puzzle.tokens.find(({ id }) => id === slots[index])?.text}` : ""}`}
              onClick={() => setSelected(index)} onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => { event.preventDefault(); insert(event.dataTransfer.getData("text/plain"), index); }}>
              {puzzle.tokens.find(({ id }) => id === slots[index])?.text ?? "…"}
            </button>}
          </Fragment>
        ))}
      </div>
      <div className="token-options">{puzzle.tokens.map((token) => (
        <button key={token.id} className="small-brass" type="button" draggable onClick={() => insert(token.id, selected)}
          onDragStart={(event) => event.dataTransfer.setData("text/plain", token.id)}><code>{token.text}</code></button>
      ))}</div>
      <button type="button" className="small-brass submit-puzzle" disabled={slots.some((slot) => !slot)} onClick={() => submit(slots)}>Submit the letter</button>
    </div>
  );
}

export function Parsons({ puzzle, submit }: Challenge<"parsons">) {
  const [order, setOrder] = useState(() => puzzle.lines.map(({ id }) => id));
  function move(from: number, to: number) {
    if (from < 0 || to < 0 || to >= order.length || from === to) return;
    setOrder((previous) => {
      const next = [...previous];
      const [line] = next.splice(from, 1);
      next.splice(to, 0, line);
      return next;
    });
  }
  return (
    <div className="challenge-fields">
      <p>Move the lines into order using the arrows or by dragging.</p>
      <ol className="parsons-list">
        {order.map((id, index) => (
          <li key={id} onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => { event.preventDefault(); move(order.indexOf(event.dataTransfer.getData("text/plain")), index); }}>
            <span className="code-line" draggable onDragStart={(event) => event.dataTransfer.setData("text/plain", id)}>
              <GripVertical size={17} /><code>{puzzle.lines.find((line) => line.id === id)?.text}</code>
            </span>
            <button type="button" aria-label={`Move line ${index + 1} up`} disabled={!index} onClick={() => move(index, index - 1)}><ArrowUp size={17} /></button>
            <button type="button" aria-label={`Move line ${index + 1} down`} disabled={index === order.length - 1} onClick={() => move(index, index + 1)}><ArrowDown size={17} /></button>
          </li>
        ))}
      </ol>
      <button className="small-brass submit-puzzle" type="button" onClick={() => submit(order)}>Check the order</button>
    </div>
  );
}

export function Trace({ puzzle, submit }: Challenge<"trace">) {
  const [answer, setAnswer] = useState("");
  return (
    <form className="challenge-fields" onSubmit={(event) => { event.preventDefault(); submit(answer); }}>
      <pre className="code-snippet">{puzzle.snippet}</pre>
      <label>Predicted output <textarea rows={2} spellCheck={false} value={answer} onChange={(event) => setAnswer(event.target.value)} /></label>
      <button className="small-brass submit-puzzle" type="submit">Check the output</button>
    </form>
  );
}

export function Deduction({ puzzle, submit }: Challenge<"deduction">) {
  const name = useId();
  const [answer, setAnswer] = useState<Record<string, string>>({});
  return (
    <form className="challenge-fields" onSubmit={(event) => { event.preventDefault(); submit(answer); }}>
      <ul className="observations">{puzzle.observations.map((line) => <li key={line}>{line}</li>)}</ul>
      <div className="deduction-grid">
        <table>
          <caption className="sr-only">Deduction grid</caption>
          <thead><tr><th scope="col">Witness</th>{puzzle.columns.map((column) => <th scope="col" key={column.id}>{column.text}</th>)}</tr></thead>
          <tbody>{puzzle.rows.map((row) => (
            <tr key={row.id}><th scope="row">{row.text}</th>{puzzle.columns.map((column) => (
              <td key={column.id}><label><input type="radio" aria-label={`${row.text}, ${column.text}`}
                name={`${name}-${row.id}`} checked={answer[row.id] === column.id}
                onChange={() => setAnswer((previous) => ({ ...previous, [row.id]: column.id }))} /></label></td>
            ))}</tr>
          ))}</tbody>
        </table>
      </div>
      <button className="small-brass submit-puzzle" type="submit" disabled={Object.keys(answer).length < puzzle.rows.length}>Submit your deduction</button>
    </form>
  );
}
