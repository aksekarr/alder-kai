import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
const { outputFiles } = await build({
  entryPoints: ["studio/desk.tsx"],
  outdir: "dist",
  bundle: true,
  minify: true,
  jsx: "automatic",
  loader: { ".woff2": "dataurl", ".svg": "dataurl" },
  write: false,
});
const read = (f) => readFileSync(f, "utf8");
writeFileSync(
  "Desk-Studies.html",
  read("studio/desk.html").replace(/<script.*<\/script>/, () =>
    outputFiles
      .map((f) =>
        f.path.endsWith(".css")
          ? "<style>" + f.text + "</style>"
          : "<script>" +
            f.text.replaceAll("</script", "<\\/script") +
            "</script>",
      )
      .join(""),
  ) +
    "<!--" +
    read("src/fonts/Albert-LICENSE") +
    read("src/fonts/Newsreader-LICENSE") +
    "-->",
);
