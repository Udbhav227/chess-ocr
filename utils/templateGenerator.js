const { Jimp } = require("jimp");
const path = require("path");
const fs = require("fs");

const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
const ranks = ["8", "7", "6", "5", "4", "3", "2", "1"];

// Starting board mapping
const startingBoard = {
  a8: "black_rook",
  b8: "black_knight",
  c8: "black_bishop",
  d8: "black_queen",
  e8: "black_king",
  f8: "black_bishop",
  g8: "black_knight",
  h8: "black_rook",

  a7: "black_pawn",
  b7: "black_pawn",
  c7: "black_pawn",
  d7: "black_pawn",
  e7: "black_pawn",
  f7: "black_pawn",
  g7: "black_pawn",
  h7: "black_pawn",

  a2: "white_pawn",
  b2: "white_pawn",
  c2: "white_pawn",
  d2: "white_pawn",
  e2: "white_pawn",
  f2: "white_pawn",
  g2: "white_pawn",
  h2: "white_pawn",

  a1: "white_rook",
  b1: "white_knight",
  c1: "white_bishop",
  d1: "white_queen",
  e1: "white_king",
  f1: "white_bishop",
  g1: "white_knight",
  h1: "white_rook",
};

function getSquareColor(fileIndex, rankIndex) {
  return (fileIndex + rankIndex) % 2 === 0 ? "light" : "dark";
}

async function generateUniquePieceSquares(inputImagePath, outputDirectory) {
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

    const saved = new Set();

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const squareName = `${files[col]}${ranks[row]}`;

        if (!startingBoard[squareName]) continue;

        const piece = startingBoard[squareName];
        const squareColor = getSquareColor(col, row);
        const uniqueKey = `${piece}_${squareColor}`;

        if (saved.has(uniqueKey)) continue;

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

        const outputPath = path.join(outputDirectory, `${uniqueKey}.png`);

        await square.write(outputPath);

        saved.add(uniqueKey);

        console.log("Saved:", uniqueKey);
      }
    }

    console.log("Done! Unique piece-square images generated.");
  } catch (err) {
    console.error("Error:", err.message);
    throw err;
  }
}

module.exports = { generateUniquePieceSquares };
