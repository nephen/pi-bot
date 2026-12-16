import assert from "node:assert/strict";
import test from "node:test";
import { mailPrompt, replySubject, type Mail } from "../index.ts";

const mail = (over: Partial<Mail>): Mail => ({
  id: "m1", from: "alice", fromChat: "c1", to: "bob", chat: "c2",
  type: "question", subject: "标题", body: "正文。", files: [], ...over,
});

test("question mail: one header line, body, reply footer with id", () => {
  const text = mailPrompt(mail({}));
  assert.equal(text.split("\n")[0], "[mail question·alice] 标题");
  assert.match(text, /bot_reply id m1/);
  assert.match(text, /NO_REPLY if nothing to add/);
});

test("notify expects no answer", () => {
  const text = mailPrompt(mail({ type: "notify", subject: "通信规范变更", body: "生效。" }));
  assert.equal(text.split("\n")[0], "[mail notify·alice] 通信规范变更");
  assert.match(text, /No reply expected/);
  assert.doesNotMatch(text, /bot_reply id/);
});

test("handoff has no reply footer", () => {
  assert.doesNotMatch(mailPrompt(mail({ type: "handoff" })), /bot_reply id/);
});

test("Re: chains collapse and long subjects cap", () => {
  assert.equal(replySubject("Re: Re: Re: 回退回报"), "Re: 回退回报");
  assert.equal(replySubject("回退回报"), "Re: 回退回报");
  const capped = replySubject(`Re: ${"x".repeat(200)}`);
  assert.ok(capped.startsWith("Re: x") && capped.length === 74, `capped length ${capped.length}`);
});
