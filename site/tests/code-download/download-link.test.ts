import assert from "node:assert/strict";
import { test } from "node:test";
import { publicDownload } from "../../lib/code-download/download-link.ts";

test("both earlier edition values return the one DuckTeams app and keep their own edition for the record", () => {
  const app = { name: "DuckTeams", bundle: "DuckTeams.app", url: "https://github.com/utsavanand/duckterm/releases/latest/download/DuckTeams-macos-arm64.zip" };
  assert.deepEqual(publicDownload("code"), { edition: "code", ...app });
  assert.deepEqual(publicDownload("full"), { edition: "full", ...app });
});

test("unknown editions and URL-like inputs cannot select an artifact", () => {
  for (const value of [undefined, null, "", "lite", "Code", " full", "__proto__", "constructor", "https://attacker.invalid/evil.zip", ["code"], { edition: "code" }, 1]) assert.equal(publicDownload(value), null);
});
