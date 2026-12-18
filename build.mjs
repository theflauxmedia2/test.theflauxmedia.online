// Builds the test site into dist/ from content/blog/*.json (written by Flaux Surface) and public/.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

// The words come from an app, so nothing in them may become HTML.
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// D-55: bare web addresses become links, and a section may carry buttons (https only). 
const linked = (t) => String(t ?? "").split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)\]'])/).map((s, i) => (i % 2 ? `<a href="${esc(s)}">${esc(s)}</a>` : esc(s))).join("");
const buttons = (list = []) => list.filter((b) => b.url?.startsWith("https://")).map((b) => `<p><a class="button" href="${esc(b.url)}">${esc(b.label)}</a></p>`).join("");

const page = (title, description, body) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<style>body{font:18px/1.6 system-ui,sans-serif;max-width:42rem;margin:0 auto;padding:1rem;color:#111;background:#fff}img{max-width:100%;height:auto;border-radius:12px}.button{display:inline-block;background:#111;color:#fff;padding:.7rem 1.2rem;border-radius:8px;text-decoration:none}a{overflow-wrap:anywhere}.note{background:#fff3c4;padding:.6rem .9rem;border-radius:8px;font-size:.9rem}</style></head>
<body><p class="note">Test site for Flaux Surface. Not a real business.</p>${body}</body></html>
`;

export const post = (p) => page(p.title, p.description, `<p><a href="/">All posts</a></p><article><h1>${esc(p.heroTitle)}</h1><p><time datetime="${esc(p.datePublished)}">${esc(p.datePublished)}</time></p>
${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.imageAlt)}">` : ""}
${p.sections.map((s) => `<h2>${esc(s.heading)}</h2>${s.paragraphs.map((t) => `<p>${linked(t)}</p>`).join("")}${s.list?.length ? `<ul>${s.list.map((t) => `<li>${linked(t)}</li>`).join("")}</ul>` : ""}${buttons(s.buttons)}`).join("\n")}</article>`);

export const home = (posts) => page("Flaux Test", "Test site", `<h1>Flaux Test</h1><ul>${posts.map((p) => `<li><a href="/blog/${esc(p.slug)}/">${esc(p.title)}</a> (${esc(p.datePublished)})</li>`).join("") || "<li>No posts yet.</li>"}</ul>`);

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = "content/blog";
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")) : [];
  const posts = files.map((f) => {
    const p = JSON.parse(readFileSync(`${dir}/${f}`, "utf8"));
    if (!/^[a-z0-9-]+$/.test(p.slug ?? "") || f !== `${p.slug}.json`) throw new Error(`${f}: slug and file name must match`);
    return p;
  }).sort((a, b) => b.datePublished.localeCompare(a.datePublished));
  mkdirSync("dist", { recursive: true });
  if (existsSync("public")) cpSync("public", "dist", { recursive: true });
  writeFileSync("dist/index.html", home(posts));
  for (const p of posts) { mkdirSync(`dist/blog/${p.slug}`, { recursive: true }); writeFileSync(`dist/blog/${p.slug}/index.html`, post(p)); }
  console.log(`built ${posts.length} post(s)`);
}
