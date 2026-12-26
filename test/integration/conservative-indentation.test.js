const { describe, beforeEach, it } = require("node:test");
const assert = require("node:assert/strict");
describe("Conservative typst indentation", () => {
  let editor;

  beforeEach(async (t) => {
    editor = await globalThis.grammarFixtures.open(t, "language-typst", "source.typst");
    editor.update({ tabLength: 4, softTabs: true });
    await editor.whenGrammarSettled();
  });

  for (const [name, source, row, columns] of [
    ["an open content block", "#let text = [\n]", 0, 4],
    ["a closed content block", "#let text = [Hello (world)]", 0, 0],
    ["ordinary text", "ordinary (text", 0, 0],
    ["a comment", "// { [ (", 0, 0],
  ]) {
    it(`keeps the intended level after ${name}`, async () => {
      editor.setText(source);
      await editor.whenGrammarSettled();
      editor.setCursorBufferPosition([row, Infinity]);
      editor.insertText("\n", { autoIndent: true, autoIndentNewline: true });
      await editor.whenGrammarSettled();
      assert.equal(editor.lineTextForBufferRow(row + 1), " ".repeat(columns));
      assert.equal(editor.getCursorBufferPosition().column, columns);
    });
  }

  it("preserves multiline literal contents during explicit reindent", async () => {
    const source = "#let text = ```\n\tkeep this tab\n  keep these spaces\n```\n";
    editor.setText(source);
    await editor.whenGrammarSettled();
    editor.getBuffer().clearUndoStack();
    editor.autoIndentBufferRows(0, editor.getLastBufferRow() - 1);
    await editor.whenGrammarSettled();
    assert.equal(editor.getText(), source);
    editor.autoIndentBufferRows(0, editor.getLastBufferRow() - 1);
    assert.equal(editor.getText(), source);
  });
});
