// Membuat aplikasi karyawan versi web dari folder flutter ke public/tim.
import { execSync } from "node:child_process";
import { cpSync, rmSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";

const app = fileURLToPath(new URL("../../flutter", import.meta.url));
const target = fileURLToPath(new URL("../public/tim", import.meta.url));

execSync(
  "flutter build web --release --base-href /tim/ --no-web-resources-cdn --no-wasm-dry-run",
  { cwd: app, stdio: "inherit" },
);

// Mesin gambar selain CanvasKit dan berkas debug tidak dipakai.
const unused = /^(skwasm|wimp|webparagraph|\.last_build_id)|\.symbols$/;
rmSync(target, { recursive: true, force: true });
cpSync(`${app}/build/web`, target, {
  recursive: true,
  filter: (source) => !unused.test(basename(source)),
});
