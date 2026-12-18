import assert from "node:assert/strict";
import { test } from "node:test";
import { home, post } from "./build.mjs";

test("words never become HTML; every page says noindex", () => {
  const bad = `<script>alert("x")</script>'`;
  const p = { slug: "a", title: bad, heroTitle: bad, description: bad, datePublished: "2026-12-01", image: bad, imageAlt: bad, sections: [{ heading: bad, paragraphs: [bad], list: [bad] }] };
  for (const html of [post(p), home([p])]) { assert.ok(!html.includes("<script>")); assert.ok(html.includes("noindex")); }
  assert.ok(post({ ...p, sections: [{ heading: "h", paragraphs: ["p"] }] }).includes("<h2>h</h2>")); // the publisher drops empty lists
});

test("D-55: links are clickable, buttons are https only", () => {
  const html = (s) => post({ slug: "a", title: "t", heroTitle: "t", description: "d", datePublished: "2026-12-01", sections: [{ heading: "h", paragraphs: ["p"], ...s }] });
  assert.ok(html({ paragraphs: ["See https://a.com/x?a=1&b=2."] }).includes('<a href="https://a.com/x?a=1&amp;b=2">https://a.com/x?a=1&amp;b=2</a>.'));
  assert.ok(html({ buttons: [{ label: "Book <b>", url: 'https://a.com/"x' }] }).includes('href="https://a.com/&quot;x">Book &lt;b&gt;</a>'));
  assert.ok(!html({ buttons: [{ label: "Go", url: "javascript:alert(1)" }] }).includes("javascript:"));
});
