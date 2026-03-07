const { pdfToPng } = require("./pdfToPng");
const { findChessboards } = require("./boardDetector");
const { sliceBoardsToSquares } = require("./slicer");
const { buildFenForBoard } = require("./fenBuilder");
const { generateUniquePieceSquares } = require("../utils/templateGenerator");
const { cropBoard } = require("./cropper");

const path = require("path");

// const testImage = "./data/2-raw-pages/test-board.png";
const pageName = "page1";

async function runPipeline() {
  try {
    console.log("--- STEP 1: Detecting Boards ---");
    const coords = await findChessboards(testImage);

    if (coords.length === 0) {
      console.log("No boards found. Exiting.");
      return;
    }

    console.log("--- STEP 2: Slicing Boards into Squares ---");
    await sliceBoardsToSquares(testImage, coords, pageName);

    console.log("--- STEP 3 & 4: Identifying Pieces & Building FEN ---");
    // For this example, we'll just parse the first board found on the page
    const firstBoardIndex = 3;

    // We need to slightly tweak fenBuilder to accept a specific board's prefix
    // (See updated fenBuilder code below)
    const fen = await buildFenForBoard(
      "./data/4-temp-squares",
      `${pageName}_board_${firstBoardIndex}`,
    );

    console.log("\n=========================");
    console.log(`FINAL FEN EXTRACTED FOR BOARD 0:`);
    console.log(fen);
    console.log("=========================\n");
  } catch (error) {
    console.error("Pipeline failed:", error);
  }
}

async function test() {
  try {
    await pdfToPng("data/1-input-pdf/puzzles.pdf", 2);

    const testImage = "data/2-raw-pages/page-0002.png";

    console.log("Detecting Boards...");
    const coords = await findChessboards(testImage);

    if (coords.length === 0) {
      console.log("No boards found. Exiting.");
      return;
    }

    for (let i = 0; i < coords.length; i++) {
      console.log(`Cropping board ${i + 1}...`);

      const boardImage = await cropBoard(
        testImage,
        coords[i],
        `data/3-cropped-boards/board-${i}.png`,
      );

      console.log("Slicing board into squares...");

      await generateUniquePieceSquares(boardImage, "templates/");
    }
  } catch (error) {
    console.error("Pipeline failed:", error);
  }
}

test();