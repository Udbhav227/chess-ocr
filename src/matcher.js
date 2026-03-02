const { Jimp } = require("jimp");
const fs = require("fs");
const path = require("path");

const TEMPLATES_DIR = path.join(__dirname, "../templates");

const fenMap = {
  K_light: "K",
  K_dark: "K",
  Q_light: "Q",
  Q_dark: "Q",
  R_light: "R",
  R_dark: "R",
  B_light: "B",
  B_dark: "B",
  N_light: "N",
  N_dark: "N",
  P_light: "P",
  P_dark: "P",
  k_light: "k",
  k_dark: "k",
  q_light: "q",
  q_dark: "q",
  r_light: "r",
  r_dark: "r",
  b_light: "b",
  b_dark: "b",
  n_light: "n",
  n_dark: "n",
  p_light: "p",
  p_dark: "p",
  empty_light: "1",
  empty_dark: "1",
};

let loadedTemplates = [];

async function loadTemplates() {
  console.log("Loading templates into memory...");
  const files = fs.readdirSync(TEMPLATES_DIR).filter((f) => f.endsWith(".png"));

  for (const file of files) {
    const nameKey = file.replace(".png", "");
    const image = await Jimp.read(path.join(TEMPLATES_DIR, file));
    loadedTemplates.push({
      name: nameKey,
      fenChar: fenMap[nameKey],
      image: image,
    });
  }
  console.log(`Loaded ${loadedTemplates.length} templates.`);
}

async function identifySquare(squareImagePath) {
  if (loadedTemplates.length === 0) await loadTemplates();

  const squareImg = await Jimp.read(squareImagePath);
  let bestMatch = null;
  let lowestDiff = 100;

  for (const template of loadedTemplates) {
    const diff = Jimp.diff(squareImg, template.image).percent;

    if (diff < lowestDiff) {
      lowestDiff = diff;
      bestMatch = template.fenChar;
    }
  }

  return bestMatch;
}

module.exports = { identifySquare, loadTemplates };
