const { exec } = require("child_process");
const path = require("path");
const fs = require("fs");

async function pdfToPng(pdfPath, pages, outputDir = "data/2-raw-pages") {
  const ROOT = path.resolve(__dirname, "..");

  const absPdf = path.join(ROOT, pdfPath);
  const absOutput = path.join(ROOT, outputDir);

  if (!fs.existsSync(absOutput)) {
    fs.mkdirSync(absOutput, { recursive: true });
  }

  let start, end;

  if (/^\d+$/.test(pages)) {
    start = end = Number(pages);
  } else if (/^\d+-\d+$/.test(pages)) {
    [start, end] = pages.split("-").map(Number);
  } else {
    throw new Error("Invalid page format. Use '5' or '2-5'");
  }

  const outputPrefix = path.join(absOutput, "page");

  const cmd = `pdftoppm -png -r 300 -f ${start} -l ${end} "${absPdf}" "${outputPrefix}"`;

  await new Promise((resolve, reject) => {
    exec(cmd, (err, stdout, stderr) => {
      if (stderr) console.log(stderr);
      if (err) return reject(err);
      resolve();
    });
  });

  // const files = fs
  //   .readdirSync(absOutput)
  //   .filter((f) => f.endsWith(".png"))
  //   .map((f) => path.join(absOutput, f));

  // console.log("\nPNG files generated:");
  // files.forEach((f) => console.log(f));

  // return files;
}

module.exports = { pdfToPng };
