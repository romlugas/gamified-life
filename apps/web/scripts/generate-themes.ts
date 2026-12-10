import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildThemesCss, type Tokens } from "../src/styles/themes-css";

const root = path.dirname(fileURLToPath(import.meta.url));
const tokens = JSON.parse(
  fs.readFileSync(path.join(root, "../../../docs/design/tokens.json"), "utf8"),
) as Tokens;
fs.writeFileSync(path.join(root, "../src/styles/themes.generated.css"), buildThemesCss(tokens));
console.log("themes.generated.css written");
