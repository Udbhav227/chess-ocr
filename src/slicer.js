// src/slicer.js
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("canvas"); // Added for debugging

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

    // 1. Crop the full board (including coordinates)
    await sharp(imagePath)
      .extract({
        left: Math.round(board.x),
        top: Math.round(board.y),
        width: Math.round(board.width),
        height: Math.round(board.height),
      })
      .toFile(boardFilePath);

    // 2. TUNE THESE NUMBERS! (Decimals represent percentages)
    // Based on your PDF: Numbers are on Left, Letters are on Bottom
    const leftOffset = Math.round(board.width * 0.005); // 5.5% for left numbers
    const rightOffset = Math.round(board.width * 0.005); // 0.5% for right padding
    const topOffset = Math.round(board.height * 0.005); // 0.5% for top padding
    const bottomOffset = Math.round(board.height * 0.005); // 5.5% for bottom letters

    const trueBoardWidth = board.width - leftOffset - rightOffset;
    const trueBoardHeight = board.height - topOffset - bottomOffset;

    const sqWidth = trueBoardWidth / 8;
    const sqHeight = trueBoardHeight / 8;

    // --- VISUAL DEBUGGER: Draw red lines to see the cuts ---
    const img = await loadImage(boardFilePath);
    const canvas = createCanvas(img.width, img.height);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    ctx.strokeStyle = "red";
    ctx.lineWidth = 2;

    for (let i = 0; i <= 8; i++) {
      // Vertical grid lines
      let x = leftOffset + i * sqWidth;
      ctx.beginPath();
      ctx.moveTo(x, topOffset);
      ctx.lineTo(x, board.height - bottomOffset);
      ctx.stroke();

      // Horizontal grid lines
      let y = topOffset + i * sqHeight;
      ctx.beginPath();
      ctx.moveTo(leftOffset, y);
      ctx.lineTo(board.width - rightOffset, y);
      ctx.stroke();
    }
    fs.writeFileSync(
      boardFilePath.replace(".png", "_DEBUG.png"),
      canvas.toBuffer("image/png"),
    );
    // --------------------------------------------------------

    // 3. Slice into 64 squares
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const left = Math.round(leftOffset + col * sqWidth);
        const top = Math.round(topOffset + row * sqHeight);

        const w = Math.round(leftOffset + (col + 1) * sqWidth) - left;
        const h = Math.round(topOffset + (row + 1) * sqHeight) - top;

        const squareFileName = `${pageName}_board_${b}_r${row}_c${col}.png`;
        const squareFilePath = path.join(squaresDir, squareFileName);

        await sharp(boardFilePath)
          .extract({ left: left, top: top, width: w, height: h })
          .toFile(squareFilePath);
      }
    }
  }
  console.log(
    "Slicing complete! Check the _DEBUG.png files in 3-cropped-boards.",
  );
}

module.exports = { sliceBoardsToSquares };
