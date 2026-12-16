import fs from "node:fs";
const directory = new URL("../src/marks/", import.meta.url);
const display = fs.readFileSync(new URL("Alder-Kai.svg", directory), "utf8");
const compact = display
  .replace(
    'fill-rule="evenodd"',
    'fill-rule="evenodd" stroke="#090e1a" stroke-width="0.32" stroke-linejoin="round"',
  )
  .replace("translate(3 0)", "translate(6 0)")
  .replace("translate(4 0)", "translate(9 0)")
  .replace('cx="452.8"', 'cx="457.8"')
  .replace("418 89", "423 89")
  .replace("836", "846");
fs.writeFileSync(new URL("Alder-Kai-Compact.svg", directory), compact);
