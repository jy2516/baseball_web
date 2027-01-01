const GRID_WIDTH = 24;
const GRID_HEIGHT = 34;
const MARGIN = 1;

const imageCache = {};
let onImageLoaded = function () {};

function findPart(categoryId, itemId) {
  const category = CATEGORIES.find((c) => c.id === categoryId);
  return category.items.find((item) => item.id === itemId);
}

function drawPixels(ctx, part, scale) {
  part.pixels.forEach((row, rowIndex) => {
    for (let col = 0; col < row.length; col++) {
      const ch = row[col];
      if (ch === ".") continue;

      const color = (part.colors && part.colors[ch]) || PALETTE[ch];
      if (!color) continue;

      ctx.fillStyle = color;
      ctx.fillRect((part.x + col) * scale, (part.y + rowIndex) * scale, scale, scale);
    }
  });
}

function drawPart(ctx, part, scale) {
  if (part.image) {
    let img = imageCache[part.image];
    if (!img) {
      img = new Image();
      img.onload = () => onImageLoaded();
      img.src = part.image;
      imageCache[part.image] = img;
    }
    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, 0, 0, GRID_WIDTH * scale, GRID_HEIGHT * scale);
      return;
    }
  }
  if (part.pixels) drawPixels(ctx, part, scale);
}

function drawAvatar(canvas, selection, scale) {
  canvas.width = (GRID_WIDTH + MARGIN * 2) * scale;
  canvas.height = (GRID_HEIGHT + MARGIN * 2) * scale;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.translate(MARGIN * scale, MARGIN * scale);

  LAYER_ORDER.forEach((layer) => {
    const part = FIXED_PARTS[layer] || findPart(layer, selection[layer]);
    if (part) drawPart(ctx, part, scale);
  });
}
