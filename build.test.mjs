import assert from "node:assert/strict";
import { test } from "node:test";
import { home, post } from "./build.mjs";

test("words never become HTML; every page says noindex", () => {
  const bad = `<script>alert("x")</script>'`;
  const p = { slug: "a", title: bad, heroTitle: bad, description: bad, datePublished: "2026-12-01", image: bad, imageAlt: bad, sections: [{ heading: bad, paragraphs: [bad], list: [bad] }] };
  for (const html of [post(p), home([p])]) { assert.ok(!html.includes("<script>")); assert.ok(html.includes("noindex")); }
  assert.ok(post({ ...p, sections: [{ heading: "h", paragraphs: ["p"] }] }).includes("<h2>h</h2>")); // the publisher drops empty lists
});
