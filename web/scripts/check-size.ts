import { join } from "node:path";
// Limits what a visitor downloads before a page works. Raise a limit only for a real new feature.
import { gzipSync } from "node:zlib";

const root = join(import.meta.dir, "../out");
const limits: Record<string, number> = {
  "index.html": 275_000,
  "argument/index.html": 275_000,
};

let failed = false;
for (const [page, limit] of Object.entries(limits)) {
  const html = await Bun.file(join(root, page)).text();
  const scripts = new Set(html.match(/\/_next\/static\/[^"\\]+\.js/g));
  let size = gzipSync(html).length;
  for (const script of scripts) {
    size += gzipSync(await Bun.file(join(root, script)).bytes()).length;
  }
  console.log(`${page}: ${size} of ${limit} bytes, compressed, ${scripts.size} scripts`);
  failed ||= size > limit;
}
if (failed) {
  process.exit(1);
}
