import fs from "node:fs";
const read = (p) => fs.readFileSync(p, "utf8");
const html = read("dist/index.html")
  .replace(
    /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g,
    (_, file) => "<style>" + read("dist/" + file) + "</style>",
  )
  .replace(
    /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/,
    (_, file) =>
      '<script type="module">' +
      read("dist/" + file)
        .replaceAll(
          /samples-[\w-]+\.bin/g,
          (asset) =>
            "data:application/octet-stream;base64," +
            fs.readFileSync("dist/assets/" + asset).toString("base64"),
        )
        .replaceAll("</script", "<\\/script") +
      "</script>",
  );
if (
  html.includes('src="./assets/') ||
  html.includes('href="./assets/') ||
  !html.includes("data:application/octet-stream")
)
  throw Error("Incomplete offline bundle");
fs.writeFileSync(
  "Alder-Kai.html",
  html +
    "<!--" +
    read("src/fonts/Albert-LICENSE") +
    read("src/fonts/Newsreader-LICENSE") +
    "-->",
);
