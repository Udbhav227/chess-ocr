// src/matcher.js
const { Jimp, diff } = require("jimp"); // <-- UPDATED: Imported diff directly
const fs = require("fs");
const path = require("path");

const TEMPLATES_DIR = path.join(__dirname, "../templates");

// Case-insensitive safe filenames mapping to standard FEN characters
const fenMap = {
  White_K_light: "K",
  White_K_dark: "K",
  White_Q_light: "Q",
  White_Q_dark: "Q",
  White_R_light: "R",
  White_R_dark: "R",
  White_B_light: "B",
  White_B_dark: "B",
  White_N_light: "N",
  White_N_dark: "N",
  White_P_light: "P",
  White_P_dark: "P",

  Black_K_light: "k",
  Black_K_dark: "k",
  Black_Q_light: "q",
  Black_Q_dark: "q",
  Black_R_light: "r",
  Black_R_dark: "r",
  Black_B_light: "b",
  Black_B_dark: "b",
  Black_N_light: "n",
  Black_N_dark: "n",
  Black_P_light: "p",
  Black_P_dark: "p",

  empty_light: "1",
  empty_dark: "1",
};

let loadedTemplates = [];

// Helper to clean up the image before matching
function preprocessImage(image) {
  const width = image.bitmap.width;
  const height = image.bitmap.height;
  
  // 1. Shave exactly 2 pixels off the edges to remove board grid lines
  // if (width > 10 && height > 10) {
  //   image.crop({ x: 2, y: 2, w: width - 4, h: height - 4 });
  // }

  // 2. Convert to Grayscale
  // image.greyscale();

  // 3. THE MAGIC FIX: Blur the image!
  // A blur radius of 2 destroys thin diagonal lines (hatching) 
  // but leaves thick solid objects (pieces) intact.
  // image.blur(1.6); 

  // 4. Normalize to stretch the colors back out after blurring
  // image.normalize(0.2);

  // 5. Slightly higher contrast to crisp up the piece's edges after the blur
  // image.contrast(0.4); 

  // 6. Resize to strict dimensions
  // image.resize({ w: 64, h: 64 });
  
  return image;
}

async function loadTemplates() {
  console.log("Loading and preprocessing templates into memory...");
  const files = fs.readdirSync(TEMPLATES_DIR).filter((f) => f.endsWith(".png"));

  for (const file of files) {
    const nameKey = file.replace(".png", "");

    // Safety check: Skip if someone put an unknown file in the folder
    if (!fenMap[nameKey]) {
      console.warn(
        `Warning: Template '${file}' does not match any known FEN mapping. Skipping.`,
      );
      continue;
    }

    let image = await Jimp.read(path.join(TEMPLATES_DIR, file));

    // Preprocess the template just like we will preprocess the square
    image = preprocessImage(image);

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

  let squareImg = await Jimp.read(squareImagePath);
  squareImg = preprocessImage(squareImg);

  // This saves the black-and-white, resized image so you can look at it
  await squareImg.write(squareImagePath.replace(".png", "_BW.png"));

  let bestMatch = null;
  let lowestDiff = 100;

  for (const template of loadedTemplates) {
    const difference = diff(squareImg, template.image).percent;

    if (difference < lowestDiff) {
      lowestDiff = difference;
      bestMatch = template.fenChar;
    }
  }

  return bestMatch || "1";
}

module.exports = { identifySquare, loadTemplates };
