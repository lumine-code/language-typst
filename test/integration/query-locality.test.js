const { describe, beforeEach, afterEach, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { Point } = require("lumine");

describe("Typst highlight query locality", () => {
  let editor;

  beforeEach(async () => {
    await lumine.packages.activatePackage("language-typst");
    editor = await lumine.workspace.open("content.typ");
  });

  afterEach(() => editor?.destroy());

  async function setUp(text) {
    editor.setText(text);
    await editor.languageMode.ready;
    await editor.languageMode.atTransactionEnd();
  }

  async function capturesForRows(startRow, endRow) {
    const query = await editor.getGrammar().getQuery("highlightsQuery");
    return query.captures(editor.languageMode.tree.rootNode, {
      startPosition: new Point(startRow, 0),
      endPosition: new Point(endRow, 0),
    });
  }

  it("scopes both delimiters of empty and non-empty content", async () => {
    await setUp("#let empty = []\n#let value = [text]");

    const delimiters = (await capturesForRows(0, 2)).filter(
      (capture) => capture.name === "punctuation.definition.content.typst",
    );
    assert.deepEqual(
      delimiters.map((capture) => capture.node.text),
      ["[", "]", "[", "]"],
    );
    for (const [row, columns] of [
      [0, [13, 14]],
      [1, [13, 18]],
    ]) {
      for (const column of columns) {
        assert.ok(
          editor
            .scopeDescriptorForBufferPosition([row, column])
            .getScopesArray()
            .includes("punctuation.definition.content.typst"),
        );
      }
    }
  });

  it("does not revisit delimiters outside a tile in 6000-row content", async () => {
    const lines = ["#let value = ["];
    for (let index = 0; index < 6000; index++) lines.push(`  content ${index}`);
    lines.push("]");
    await setUp(lines.join("\r\n"));

    assert.equal(editor.languageMode.tree.rootNode.hasError, false);
    const captures = await capturesForRows(3000, 3006);
    assert.ok(captures.length <= 64);
    assert.deepEqual(
      captures.filter((capture) => capture.name === "punctuation.definition.content.typst"),
      [],
    );

    const query = fs.readFileSync(
      path.join(__dirname, "../..", "grammars", "typst-highlights.scm"),
      "utf8",
    );
    assert.ok(!query.includes('(content ["[" "]"]'));
    assert.ok(query.includes("(#is? test.childOfType content)"));
    assert.ok(query.includes("(#is? test.first true)"));
    assert.ok(query.includes("(#is? test.last true)"));
  });
});
