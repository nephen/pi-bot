import assert from "node:assert/strict";
import test from "node:test";
import { homeWriteError } from "../index.ts";

const HOME = "/root/.pi/agent/bots/demo";
const block = (command: string) => homeWriteError(HOME, undefined, command);

test("installs in home are refused", () => {
  assert.match(block("npm install foo") ?? "", /do not belong/);
  assert.match(block("cd && pnpm i") ?? "", /do not belong/);
  assert.match(block("git clone https://example.com/x") ?? "", /do not belong/);
  assert.match(block("git worktree add ../wt main") ?? "", /do not belong/);
  assert.match(block("NPM_CONFIG_YES=1 bun add foo") ?? "", /do not belong/, "env prefixes count");
});

test("mentions inside arguments no longer trigger", () => {
  assert.equal(block('printf -- "- pi install npm:foo\\n" >> suggestions.md'), undefined);
  assert.equal(block('grep -rn "npm install" README.md'), undefined);
  assert.equal(block('python3 -c "check(\'npm install\')"'), undefined);
});

test("installs after cd out of home are allowed", () => {
  assert.equal(block("cd /tmp/x && npm install foo"), undefined);
  assert.equal(block("cd /data && git clone https://example.com/x"), undefined);
});

test("memory/ keeps only markdown", () => {
  assert.match(homeWriteError(HOME, "memory/notes.txt") ?? "", /only Markdown/);
  assert.equal(homeWriteError(HOME, "memory/notes.md"), undefined);
});
