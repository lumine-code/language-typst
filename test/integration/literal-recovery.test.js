const { describe, beforeEach, afterEach, it } = require("node:test");
const assert = require("node:assert/strict");
describe("Literal recovery in typst", () => {
  let editor;
  beforeEach(async () => {
    await lumine.packages.activatePackage("language-typst");
    editor = await lumine.workspace.open();
    editor.setGrammar(lumine.grammars.grammarForScopeName("source.typst"));
    editor.update({ tabLength: 4, softTabs: true });
    await editor.whenGrammarSettled();
  });
  afterEach(() => editor?.destroy());

  async function enterAfter(source, columns) {
    editor.setText(source);
    await editor.whenGrammarSettled();
    const row = editor.getLastBufferRow();
    editor.setCursorBufferPosition([row, Infinity]);
    editor.insertText("\n", { autoIndent: true, autoIndentNewline: true });
    await editor.whenGrammarSettled();
    assert.equal(editor.lineTextForBufferRow(row + 1), " ".repeat(columns), source);
    assert.equal(editor.getCursorBufferPosition().column, columns, source);
  }

  for (const [source, columns] of [
    ["```raw\n{", 0],
    ["````raw\n{", 0],
    ["`raw {", 0],
    ["  ```raw\n  {", 2],
  ]) {
    it("keeps the literal margin for " + JSON.stringify(source), async () => {
      await enterAfter(source, columns);
    });
  }

  for (const source of ["#let values = (", "```raw\n{\n```\n#let values = ("]) {
    it("still indents a real container in " + JSON.stringify(source), async () => {
      await enterAfter(source, 4);
    });
  }
});
