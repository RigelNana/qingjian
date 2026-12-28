import { copyFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const OUT = path.resolve("out");

// Next.js 16 static export writes segment RSC payloads into nested __next.<seg>/__PAGE__.txt
// while client router prefetching requests dotted __next.<seg>.__PAGE__.txt.
// Mirror nested segment files to dotted siblings so GitHub Pages serves 200 OK with zero 404s.
function walk(dir) {
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name.startsWith("__next.")) {
        for (const sub of readdirSync(full, { withFileTypes: true })) {
          if (sub.isFile() && sub.name.endsWith(".txt")) {
            copyFileSync(path.join(full, sub.name), path.join(dir, `${ent.name}.${sub.name}`));
          }
        }
      }
      walk(full);
    }
  }
}

walk(OUT);
writeFileSync(path.join(OUT, ".nojekyll"), "");
console.log("✓ Postbuild static export RSC mirror & .nojekyll complete.");
