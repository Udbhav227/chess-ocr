const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

/**
 * Crop a region from an image
 * @param {string} imagePath - input image
 * @param {object} box - {x, y, width, height}
 * @param {string} outputPath - where to save cropped image
 */
async function cropBoard(imagePath, box, outputPath) {
  const absInput = path.resolve(imagePath);
  const absOutput = path.resolve(outputPath);

  const dir = path.dirname(absOutput);

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const { x, y, width, height } = box;

  await sharp(absInput)
    .extract({
      left: Math.round(x),
      top: Math.round(y),
      width: Math.round(width),
      height: Math.round(height),
    })
    .toFile(absOutput);

  return absOutput;
}

module.exports = { cropBoard };

// const { Jimp } = require("jimp");
// const path = require("path");

// async function sliceBoard(inputImagePath, outputDirectory) {
//   try {
//     if (!inputImagePath || !outputDirectory) {
//       throw new Error("inputImagePath and outputDirectory are required");
//     }

//     console.log(`Reading image from: ${inputImagePath}`);

//     const image = await Jimp.read(inputImagePath);
//     const width = image.bitmap.width;
//     const squareSize = Math.floor(width / 8);

//     console.log(
//       `Board Size: ${width}x${width}px. Slicing into ${squareSize}x${squareSize}px squares...`,
//     );

//     const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
//     const ranks = ["8", "7", "6", "5", "4", "3", "2", "1"];

//     for (let row = 0; row < 8; row++) {
//       for (let col = 0; col < 8; col++) {
//         const startX = col * squareSize;
//         const startY = row * squareSize;

//         const squareName = `${files[col]}${ranks[row]}`;
//         const outputPath = path.join(outputDirectory, `${squareName}.png`);

//         const square = image.clone();

//         square.crop({
//           x: startX,
//           y: startY,
//           w: squareSize,
//           h: squareSize,
//         });

//         await square.write(outputPath);
//       }
//     }

//     console.log("Success: 64 squares generated successfully!");
//   } catch (error) {
//     console.error("Error slicing the board:", error.message);
//     throw error;
//   }
// }

// module.exports = { sliceBoard };
