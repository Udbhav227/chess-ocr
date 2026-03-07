// src/fenBuilder.js
const path = require("path");
const { identifySquare } = require("./matcher");

async function buildFenForBoard(boardSquaresDir, boardPrefix) {
  let fenRows = [];
  console.log(`Analyzing squares for ${boardPrefix} and building FEN...`);

  // Loop through rows (0 to 7 matches top-to-bottom)
  for (let r = 0; r < 8; r++) {
    let rowString = "";
    let emptyCount = 0;

    // Loop through columns (0 to 7 matches left-to-right)
    for (let c = 0; c < 8; c++) {
      const squareName = `${boardPrefix}_r${r}_c${c}.png`;
      const squarePath = path.join(boardSquaresDir, squareName);

      const piece = await identifySquare(squarePath);

      if (piece === "1") {
        emptyCount++;
      } else {
        if (emptyCount > 0) {
          rowString += emptyCount;
          emptyCount = 0;
        }
        rowString += piece;
      }
    }

    if (emptyCount > 0) {
      rowString += emptyCount;
    }

    fenRows.push(rowString);
  }

  const finalFen = fenRows.join("/");
  return `${finalFen} w - - 0 1`;
}

module.exports = { buildFenForBoard };
