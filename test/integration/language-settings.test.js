const { describe, beforeEach, afterEach, it } = require("node:test");
const assert = require("node:assert/strict");
describe("language-typst editing defaults", () => {
  let editor;
  beforeEach(async () => {
    await lumine.packages.activatePackage("language-source");
    await lumine.packages.activatePackage("language-typst");

    editor = await lumine.workspace.open();
    editor.setGrammar(lumine.grammars.grammarForScopeName("source.typst"));
    editor.setText("#let value = 1");
    await editor.whenGrammarSettled();
  });
  afterEach(() => editor?.destroy());

  it("uses the correct comment operation in source.typst", async () => {
    editor.setGrammar(lumine.grammars.grammarForScopeName("source.typst"));
    editor.setText("#let value = 1");
    await editor.whenGrammarSettled();
    await editor.toggleLineCommentsForBufferRows(0, editor.getLastBufferRow());
    await editor.whenGrammarSettled();
    assert.equal(editor.lineTextForBufferRow(0), "// #let value = 1");
    await editor.toggleLineCommentsForBufferRows(0, editor.getLastBufferRow());
    await editor.whenGrammarSettled();
    assert.equal(editor.getText(), "#let value = 1");
  });

  it("provides real block delimiters to snippet and comment consumers", async () => {
    const delimiters = await editor.getCommentDelimitersForBufferPosition([0, 0]);
    assert.deepEqual(delimiters.block, ["/*", "*/"]);
    assert.equal(delimiters.line, "//");
  });
});
