import assert from "node:assert/strict";
import test from "node:test";
import { deriveMinute } from "../index.ts";

test("deriveMinute is deterministic and stable across processes", () => {
  assert.equal(deriveMinute("tidy", "pibot-dev"), deriveMinute("tidy", "pibot-dev"));
});

test("different bots spread across the hour band", () => {
  const mins = ["pibot-dev", "smsdev", "xops", "coordinator", "pi-dock-dev"].map(b => deriveMinute("tidy", b));
  assert.ok(new Set(mins).size >= 4, `slots clustered: ${mins}`);
});

test("minutes stay within the hour", () => {
  for (const bot of ["a", "bb", "ccc", "dockterm", "letter-mp-ops", "gzh-ops", "newword-radar"]) {
    const m = deriveMinute("tidy", bot);
    assert.ok(m >= 0 && m <= 59, `${bot} -> ${m}`);
    assert.ok(deriveMinute("look", bot) >= 0 && deriveMinute("look", bot) <= 59);
  }
});
