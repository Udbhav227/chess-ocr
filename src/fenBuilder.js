const path = require("path");
const { identifySquare } = require("./matcher");

async function buildFenForBoard(boardSquaresDir) {
  const files = ["a", "b", "c", "d", "e", "f", "g", "h"]; // Columns
  const ranks = ["8", "7", "6", "5", "4", "3", "2", "1"]; // Rows

  let fenRows = [];

  console.log("Analyzing squares and building FEN...");

  // Loop through rows (8 down to 1)
  for (let r = 0; r < 8; r++) {
    let rowString = "";
    let emptyCount = 0;

    // Loop through columns (a to h)
    for (let c = 0; c < 8; c++) {
      const squareName = `${files[c]}${ranks[r]}.png`;
      const squarePath = path.join(boardSquaresDir, squareName);

      // Identify what piece is in this image
      const piece = await identifySquare(squarePath);

      if (piece === "1") {
        emptyCount++;
      } else {
        if (emptyCount > 0) {
          rowString += emptyCount;
          emptyCount = 0; // Reset counter
        }
        rowString += piece;
      }
    }

    // If the row ends with empty squares, add the remaining count
    if (emptyCount > 0) {
      rowString += emptyCount;
    }

    fenRows.push(rowString);
  }

  // Join all rows with a slash to complete the board portion of the FEN
  const finalFen = fenRows.join("/");
  // Add default suffixes: White to move, no castling, no en passant, half/full move clocks
  return `${finalFen} w - - 0 1`;
}

// Test it immediately!
const testDir = path.join(__dirname, "../data/4-temp-squares");
buildFenForBoard(testDir).then((fen) => {
  console.log("\n=========================");
  console.log("FINAL FEN EXTRACTED:");
  console.log(fen);
  console.log("=========================\n");
});

module.exports = { buildFenForBoard };
