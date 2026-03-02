const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

async function sliceBoardsToSquares(imagePath, boardsCoords, pageName) {
  console.log(`Slicing ${boardsCoords.length} boards from ${pageName}...`);

  const boardsDir = "./data/3-cropped-boards";
  const squaresDir = "./data/4-temp-squares";
  if (!fs.existsSync(boardsDir)) fs.mkdirSync(boardsDir, { recursive: true });
  if (!fs.existsSync(squaresDir)) fs.mkdirSync(squaresDir, { recursive: true });

  for (let b = 0; b < boardsCoords.length; b++) {
    const board = boardsCoords[b];
    const boardFileName = `${pageName}_board_${b}.png`;
    const boardFilePath = path.join(boardsDir, boardFileName);

    await sharp(imagePath)
      .extract({
        left: Math.round(board.x),
        top: Math.round(board.y),
        width: Math.round(board.width),
        height: Math.round(board.height),
      })
      .toFile(boardFilePath);

    console.log(`Saved: ${boardFileName}`);

    const sqWidth = board.width / 8;
    const sqHeight = board.height / 8;

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const left = Math.round(col * sqWidth);
        const top = Math.round(row * sqHeight);
        const w = Math.round((col + 1) * sqWidth) - left;
        const h = Math.round((row + 1) * sqHeight) - top;

        // Naming convention: page_board_row_col.png
        // Note: row 0, col 0 is the top-left square (a8 in chess)
        const squareFileName = `${pageName}_board_${b}_r${row}_c${col}.png`;
        const squareFilePath = path.join(squaresDir, squareFileName);

        await sharp(boardFilePath)
          .extract({ left: left, top: top, width: w, height: h })
          .toFile(squareFilePath);
      }
    }
    console.log(`Sliced 64 squares for board ${b}`);
  }
  console.log("Slicing complete!");
}

// --- HOW TO PLUG THIS INTO YOUR EXISTING CODE ---
// Inside your original .then() block, you would call it like this:

const testImage = "./data/2-raw-pages/sample-page.png";
const pageName = "page1";

findChessboards(testImage)
  .then(async (coords) => {
    console.log("Board Coordinates Found:", coords.length);
    // Pass the original image, the coordinates, and a name for the files
    await sliceBoardsToSquares(testImage, coords, pageName);
  })
  .catch((err) => console.error("Error:", err));
