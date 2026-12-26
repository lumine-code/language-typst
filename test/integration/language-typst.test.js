const { describe, beforeEach, it } = require("node:test");
const assert = require("node:assert/strict");
describe("language-typst", () => {
  beforeEach(async () => {
    await lumine.packages.activatePackage("language-typst");
  });

  it("loads the Typst grammar", () => {
    const grammars = lumine.grammars
      .getGrammars()
      .filter((grammar) => grammar.scopeName === "source.typst");
    const types = grammars.map((grammar) => grammar.constructor.name).sort();
    assert.equal(grammars.length, 1);
    assert.ok(types.includes("TreeSitterGrammar"));
  });

  it("selects a Typst grammar for .typ files", () => {
    const grammar = lumine.grammars.selectGrammar("document.typ", "");
    assert.equal(grammar.scopeName, "source.typst");
  });

  it("uses the tree-sitter grammar in an editor and tokenizes markup", async () => {
    const editor = await lumine.workspace.open("document.typ");
    editor.setText("#set page(width: 10cm)\n= Heading\n");
    const languageMode = editor.getBuffer().getLanguageMode();
    assert.equal(languageMode.grammar.scopeName, "source.typst");
    if (languageMode.ready) {
      await languageMode.ready;
      const scopes = editor.scopeDescriptorForBufferPosition([0, 1]).getScopesArray();
      assert.equal(scopes[0], "source.typst");
    }
  });

  // The per-grammar settings live in the `grammar` namespace; under the
  // legacy `editor` one nothing reads them.
  describe("scoped settings", () => {
    it("soft wraps Typst documents", async () => {
      const editor = await lumine.workspace.open("document.typ");
      assert.equal(editor.getGrammar().scopeName, "source.typst");
      assert.equal(editor.isSoftWrapped(), true);
    });

    it("comments a line with two slashes", async () => {
      const editor = await lumine.workspace.open("document.typ");
      editor.setText("= Heading");
      editor.toggleLineCommentsForBufferRows(0, 0);
      assert.equal(editor.lineTextForBufferRow(0), "// = Heading");
    });
  });
});
