const explanations: Record<string, string> = {
  SyntaxError: "Python or JavaScript could not read that instruction. Look for unmatched quotes or brackets, and check the punctuation on the preceding line.",
  IndentationError: "Python uses spaces to tell which instructions belong together. Line up instructions that belong in the same block.",
  TabError: "Python found both tabs and spaces at the start of related lines. Try four spaces for each level of indentation.",
  NameError: "A name appeared before it was defined. Check its spelling and look for an assignment or function definition above it.",
  ReferenceError: "A name appeared before it was defined. Check its spelling and where you declared it.",
  TypeError: "That instruction received a different kind of value than it expects. Check whether you have a number, text, or another type.",
  ValueError: "The instruction accepts that kind of value, but this particular value does not fit. Check what you supplied.",
  EOFError: "The program asked for more input than the case supplied. Check how many times it calls input().",
  ZeroDivisionError: "A calculation tried to divide by zero. Check the divisor and consider what should happen when it is zero.",
  IndexError: "That position falls outside the sequence. Positions start at zero, so the last position is one less than the length.",
  KeyError: "That key is missing from the dictionary. Check the spelling or handle the case where the key is absent.",
  AttributeError: "That value does not have the property or method you asked for. Check the value's type and the method's spelling.",
  RecursionError: "The function kept calling itself. Check that each call gets closer to a condition that stops the recursion.",
  RangeError: "A value went outside the range this operation permits. Check how large it can get and where it stops.",
  ModuleNotFoundError: "The workshop could not find that module. Try the tools from the lesson or check the module's spelling.",
};

export function inspectorNote(error: string) {
  const lines = error.trim().split("\n");
  const last = lines.findLast((line) => /^\w+Error:/.test(line.trim()));
  const kind = (last ?? error).trim().split(":")[0];
  const location = error.match(/File "<investigation>", line (\d+)/g)?.at(-1)?.match(/\d+$/)?.[0];
  const explanation = explanations[kind] ?? "The workshop stopped at an instruction it could not complete. Start with the error below and check the values on that line.";
  return location ? `Line ${location}. ${explanation}` : explanation;
}

export const timeoutNote = "I stopped the program before the clock ran away with us. Check that your loop has a condition that can become false.";
export function unavailableNote(language: "python" | "javascript") {
  return language === "python"
    ? "The workshop could not load Python. Check your connection to the runtime and try again. Your draft is still here."
    : "The workshop could not start JavaScript. Reload the page and try again. Your draft is still here.";
}
