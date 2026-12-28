// Adds a content hash to every script and stylesheet address in the HTML pages.
//
// Browsers keep files from GitHub Pages for 10 minutes. Without versions, a visitor
// can get new pages with old scripts right after an update, and the page breaks.
// Imports between modules stay plain: an import map sends each one to its version.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("..", import.meta.url)));

// Windows checkouts can have CRLF line endings. They must not change the hash.
const read = (file) => readFileSync(file, "utf8").replaceAll("\r\n", "\n");

const versioned = (file) => {
  const hash = createHash("sha256").update(read(file)).digest("hex").slice(0, 8);
  return `./${file}?v=${hash}`;
};

const scripts = readdirSync("src", { recursive: true })
  .map((file) => `src/${file.replaceAll("\\", "/")}`)
  .filter((file) => file.endsWith(".js") && !file.startsWith("src/pages/"))
  .sort();

const imports = Object.fromEntries(scripts.map((file) => [`./${file}`, versioned(file)]));
const json = JSON.stringify({ imports }, null, 2).replaceAll("\n", "\n      ");
const importMap = `<script type="importmap">\n      ${json}\n    </script>\n    `;

for (const page of readdirSync(".").filter((file) => file.endsWith(".html"))) {
  let pageScripts = 0;
  const html = read(page)
    .replace(/<script type="importmap">.*?<\/script>\s*/s, "")
    .replace(/\.\/(styles\/tailwind\.css)(\?v=\w+)?/, (_, file) => versioned(file))
    .replace(/<script type="module" src="\.\/(src\/pages\/[\w-]+\.js)(\?v=\w+)?">/, (_, file) => {
      pageScripts += 1;
      return `${importMap}<script type="module" src="${versioned(file)}">`;
    });

  if (pageScripts !== 1) throw new Error(`${page} has no script from src/pages`);
  writeFileSync(page, html);
}
