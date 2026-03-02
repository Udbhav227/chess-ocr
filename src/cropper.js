const { Jimp } = require("jimp");
const path = require("path");

const testImagePath = path.join(
  __dirname,
  "../data/3-cropped-boards/test-board.png",
);
const outputFolderPath = path.join(__dirname, "../data/4-temp-squares");

async function sliceBoard(inputImagePath, outputDirectory) {
  try {
    console.log(`Reading image from: ${inputImagePath}`);

    const image = await Jimp.read(inputImagePath);
    const width = image.bitmap.width;
    const squareSize = Math.floor(width / 8);
    // const squareSize = 178.75;


    console.log(
      `Board Size: ${width}x${width}px. Slicing into ${squareSize}x${squareSize}px squares...`,
    );

    const files = ["a", "b", "c", "d", "e", "f", "g", "h"]; // Columns
    const ranks = ["8", "7", "6", "5", "4", "3", "2", "1"]; // Rows

for (let row = 0; row < 8; row++) {
  for (let col = 0; col < 8; col++) {
    const startX = col * squareSize;
    const startY = row * squareSize;

    const squareName = `${files[col]}${ranks[row]}`;
    const outputPath = path.join(outputDirectory, `${squareName}.png`);

    const square = image.clone();

    square.crop({
      x: startX,
      y: startY,
      w: squareSize,
      h: squareSize,
    });

    await square.write(outputPath);
  }
}

    console.log("Success: 64 squares generated successfully!");
  } catch (error) {
    console.error("Error slicing the board:", error.message);
  }
}

sliceBoard(testImagePath, outputFolderPath);

module.exports = { sliceBoard };
