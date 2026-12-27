// Copies the game into the website, where it lives at nikitamadora.com/kittens.
// Run: node build-site.mjs <website repo>/hosting/public/kittens
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const out = process.argv[2];
if (!out) throw new Error("Say which folder to build into");

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "images"), { recursive: true });
for (const folder of ["css", "js", "fonts"]) cpSync(folder, join(out, folder), { recursive: true });

// Only the pictures the game uses
const code = ["index.html", "css/styles.css", "js/app.js"].map((file) => readFileSync(file, "utf8")).join("\n");
for (const image of new Set(code.match(/images\/[\w-]+\.png/g))) cpSync(image, join(out, image));

// The address has no trailing slash, so say where the files are
const page = readFileSync("index.html", "utf8").replace("<head>", '<head>\n     <base href="/kittens/">');
writeFileSync(join(out, "index.html"), page);
