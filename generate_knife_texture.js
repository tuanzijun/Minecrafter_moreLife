/**
 * 生成菜刀纹理 - 16x16 像素画
 * 中式菜刀：宽刃矩形，短柄，银色刀身 + 棕色木柄
 */
const sharp = require('sharp');
const path = require('path');

const ITEM_DIR = path.join(__dirname, 'src/main/resources/assets/pastorallife/textures/item');

function createImage() {
  return Buffer.alloc(16 * 16 * 4, 0);
}

function setPixel(buf, x, y, r, g, b, a = 255) {
  if (x < 0 || x >= 16 || y < 0 || y >= 16) return;
  const i = (y * 16 + x) * 4;
  buf[i] = r; buf[i+1] = g; buf[i+2] = b; buf[i+3] = a;
}

function fillRect(buf, x1, y1, x2, y2, r, g, b, a = 255) {
  for (let y = y1; y <= y2; y++)
    for (let x = x1; x <= x2; x++)
      setPixel(buf, x, y, r, g, b, a);
}

async function saveImage(buf, filePath) {
  await sharp(buf, { raw: { width: 16, height: 16, channels: 4 } })
    .png()
    .toFile(filePath);
}

async function generateKnifeTexture() {
  const buf = createImage();

  // 颜色定义
  const bladeLight  = [210, 215, 225]; // 刀身亮面
  const bladeMid    = [180, 185, 195]; // 刀身中间
  const bladeDark   = [140, 145, 155]; // 刀身暗面
  const bladeEdge   = [100, 105, 115]; // 刀刃边缘
  const handleBrown = [140, 95, 55];   // 木柄
  const handleDark  = [110, 75, 40];   // 木柄暗面
  const handleLight = [170, 125, 80];  // 木柄亮面
  const rivet       = [190, 195, 200]; // 铆钉

  // 菜刀是 handheld 方向（对角线从左下到右上）
  // 但 MC handheld parent 会自动旋转，所以我们画正面朝向的菜刀
  // 菜刀朝向：刀刃在下，刀柄在上右
  
  // ===== 刀身 (宽刃中式菜刀，矩形) =====
  // 刀身主体 (从 x:2-10, y:2-10 的宽矩形刀身)
  fillRect(buf, 2, 2, 10, 10, ...bladeMid);
  
  // 刀身亮面（上部）
  fillRect(buf, 2, 2, 10, 4, ...bladeLight);
  
  // 刀身暗面（下部/刀刃区域）
  fillRect(buf, 2, 9, 10, 10, ...bladeDark);
  
  // 刀刃（最下方一像素更亮——锋利感）
  fillRect(buf, 2, 11, 10, 11, ...bladeEdge);
  
  // 刀尖（左下角削尖）
  setPixel(buf, 1, 10, ...bladeDark);
  setPixel(buf, 1, 11, ...bladeEdge);
  
  // 刀身高光（一条对角线高光）
  setPixel(buf, 4, 3, 230, 235, 240);
  setPixel(buf, 5, 4, 230, 235, 240);
  setPixel(buf, 6, 5, 225, 230, 235);
  setPixel(buf, 7, 6, 220, 225, 230);
  
  // 刀身轮廓线（上方和右侧）
  fillRect(buf, 2, 1, 10, 1, ...bladeEdge);  // 刀背上边缘
  setPixel(buf, 11, 2, ...bladeEdge);         // 右侧
  setPixel(buf, 11, 3, ...bladeEdge);
  setPixel(buf, 11, 4, ...bladeEdge);

  // ===== 刀柄 (木质, 在刀身右上方) =====
  fillRect(buf, 11, 2, 14, 5, ...handleBrown);
  
  // 木柄暗面
  fillRect(buf, 11, 5, 14, 5, ...handleDark);
  
  // 木柄亮面
  fillRect(buf, 12, 2, 13, 3, ...handleLight);
  
  // 铆钉（连接刀身和刀柄）
  setPixel(buf, 11, 3, ...rivet);
  setPixel(buf, 11, 4, ...rivet);
  
  // 柄端
  setPixel(buf, 15, 3, ...handleDark);
  setPixel(buf, 15, 4, ...handleDark);

  const outPath = path.join(ITEM_DIR, 'kitchen_knife.png');
  await saveImage(buf, outPath);
  console.log('Generated: ' + outPath);
}

generateKnifeTexture().catch(console.error);
