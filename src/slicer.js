const { Jimp } = require("jimp");
const path = require("path");
const fs = require("fs");

const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
const ranks = ["8", "7", "6", "5", "4", "3", "2", "1"];

/**
 * Slices a full chessboard image into 64 individual squares for comparison.
 * @param {string} inputImagePath - Path to the current chessboard image.
 * @param {string} outputDirectory - Directory where the 64 squares will be saved.
 */
async function sliceEntireBoard(inputImagePath, outputDirectory) {
  try {
    if (!inputImagePath || !outputDirectory) {
      throw new Error("inputImagePath and outputDirectory are required");
    }

    if (!fs.existsSync(outputDirectory)) {
      fs.mkdirSync(outputDirectory, { recursive: true });
    }

    const image = await Jimp.read(inputImagePath);
    const width = image.bitmap.width;
    const squareSize = Math.floor(width / 8);

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const squareName = `${files[col]}${ranks[row]}`;

        const startX = col * squareSize;
        const startY = row * squareSize;

        const zoom = 0.05;
        const zoomOffset = Math.floor((squareSize * zoom) / 2);
        const zoomSize = Math.floor(squareSize * (1 - zoom));

        const square = image
          .clone()
          .crop({
            x: startX + zoomOffset,
            y: startY + zoomOffset,
            w: zoomSize,
            h: zoomSize,
          })
          .resize({
            w: squareSize,
            h: squareSize,
          });

        const outputPath = path.join(outputDirectory, `${squareName}.png`);

        await square.write(outputPath);
        console.log(`Saved: ${squareName}`);
      }
    }

    console.log("All 64 board squares generated successfully.");
  } catch (err) {
    console.error("Error slicing the board:", err.message);
    throw err;
  }
}

module.exports = { sliceEntireBoard };
