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

    let aspectRatio = rect.width / rect.height;
    let area = rect.width * rect.height;

    if (aspectRatio >= 0.9 && aspectRatio <= 1.1 && area > 40000) {
      boardsFound.push({
        x: rect.x + borderTL,
        y: rect.y + borderTL,
        width: rect.width - (borderTL + borderBR),
        height: rect.height - (borderTL + borderBR),
      });

      ctx.strokeStyle = "red";
      ctx.lineWidth = 3;
      ctx.strokeRect(
        rect.x + borderTL,
        rect.y + borderTL,
        rect.width - (borderTL + borderBR),
        rect.height - (borderTL + borderBR),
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
