const cv = require("@techstark/opencv-js");
const { createCanvas, loadImage } = require("canvas");
const fs = require("fs");

const waitForOpenCV = () =>
  new Promise((resolve) => {
    if (cv.getBuildInformation) {
      resolve();
    } else {
      cv.onRuntimeInitialized = () => resolve();
    }
  });

async function findChessboards(imagePath) {
  console.log(`Processing: ${imagePath}`);

  await waitForOpenCV();

  const image = await loadImage(imagePath);
  const canvas = createCanvas(image.width, image.height);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image, 0, 0, image.width, image.height);

  const imgData = ctx.getImageData(0, 0, image.width, image.height);

  let src = new cv.Mat(image.height, image.width, cv.CV_8UC4);
  src.data.set(imgData.data);

  let gray = new cv.Mat();
  let blur = new cv.Mat();
  let edges = new cv.Mat();

  cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY, 0);
  cv.GaussianBlur(gray, blur, new cv.Size(5, 5), 0, 0, cv.BORDER_DEFAULT);
  cv.Canny(blur, edges, 50, 150, 3, false);

  let contours = new cv.MatVector();
  let hierarchy = new cv.Mat();
  cv.findContours(
    edges,
    contours,
    hierarchy,
    cv.RETR_EXTERNAL,
    cv.CHAIN_APPROX_SIMPLE,
  );

  let boardsFound = [];

  const borderTL = 7;
  const borderBR = 5;

  for (let i = 0; i < contours.size(); ++i) {
    let contour = contours.get(i);
    let rect = cv.boundingRect(contour);

    let trimmedRect = {
      x: rect.x + borderTL,
      y: rect.y + borderTL,
      width: rect.width - (borderTL + borderBR),
      height: rect.height - (borderTL + borderBR),
    };

    // force perfect square
    const size = Math.max(trimmedRect.width, trimmedRect.height);
    trimmedRect.width = 992;
    trimmedRect.height = 992;

    let aspectRatio = trimmedRect.width / trimmedRect.height;
    let area = trimmedRect.width * trimmedRect.height;

    if (aspectRatio >= 0.9 && aspectRatio <= 1.1 && area > 40000) {
      boardsFound.push(trimmedRect);

      ctx.strokeStyle = "red";
      ctx.lineWidth = 3;
      ctx.strokeRect(
        trimmedRect.x,
        trimmedRect.y,
        trimmedRect.width,
        trimmedRect.height,
      );
    }
  }

  if (!fs.existsSync("./data/output")) {
    fs.mkdirSync("./data/output");
  }
  fs.writeFileSync(
    "./data/output/test_boxes.png",
    canvas.toBuffer("image/png"),
  );

  console.log(`Found ${boardsFound.length} potential chessboards.`);

  src.delete();
  gray.delete();
  blur.delete();
  edges.delete();
  contours.delete();
  hierarchy.delete();

  return boardsFound;
}

module.exports = { findChessboards };