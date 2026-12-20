// Copies the static export (web/out) to the repository root, which GitHub Pages serves.
// Files from the previous export are listed in .export-manifest and removed first.
import fs from "node:fs";
import path from "node:path";

const web = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const root = path.resolve(web, "..");
const out = path.join(web, "out");
const manifest = path.join(root, ".export-manifest");
const keep = new Set([".git", "web", "README.md", ".nojekyll", ".export-manifest", ".gitignore"]);

if (!fs.existsSync(path.join(out, "index.html"))) throw new Error("Run `next build` first: web/out/index.html is missing");
if (fs.existsSync(manifest)) {
  for (const name of fs.readFileSync(manifest, "utf8").split("\n").filter(Boolean)) {
    if (keep.has(name) || name.includes("/") || name.startsWith("..")) continue;
    fs.rmSync(path.join(root, name), { recursive: true, force: true });
  }
}
const names = fs.readdirSync(out);
for (const name of names) fs.cpSync(path.join(out, name), path.join(root, name), { recursive: true });
fs.writeFileSync(path.join(root, ".nojekyll"), "");
fs.writeFileSync(manifest, names.join("\n") + "\n");
console.log(`Published ${names.length} entries to the repository root.`);
