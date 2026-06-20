/**
 * 田园生活模组 —— 纹理生成脚本
 * 清新卡通风格，16x16 像素画
 * 
 * 生成内容：
 * - 6种种子物品纹理
 * - 6种作物收获物纹理
 * - 4种料理物品纹理
 * - 44张作物生长阶段纹理（5×8 + 1×4）
 */

const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const ITEM_DIR = path.join(__dirname, 'src/main/resources/assets/pastorallife/textures/item');
const BLOCK_DIR = path.join(__dirname, 'src/main/resources/assets/pastorallife/textures/block');

fs.mkdirSync(ITEM_DIR, { recursive: true });
fs.mkdirSync(BLOCK_DIR, { recursive: true });

// ===================== 工具函数 =====================

function createImage(width = 16, height = 16) {
  // RGBA buffer, 全透明
  return Buffer.alloc(width * height * 4, 0);
}

function setPixel(buf, x, y, r, g, b, a = 255, w = 16) {
  if (x < 0 || x >= w || y < 0 || y >= 16) return;
  const i = (y * w + x) * 4;
  buf[i] = r; buf[i+1] = g; buf[i+2] = b; buf[i+3] = a;
}

function fillRect(buf, x1, y1, x2, y2, r, g, b, a = 255, w = 16) {
  for (let y = y1; y <= y2; y++)
    for (let x = x1; x <= x2; x++)
      setPixel(buf, x, y, r, g, b, a, w);
}

function drawOutline(buf, x1, y1, x2, y2, r, g, b, a = 255, w = 16) {
  for (let x = x1; x <= x2; x++) { setPixel(buf, x, y1, r, g, b, a, w); setPixel(buf, x, y2, r, g, b, a, w); }
  for (let y = y1; y <= y2; y++) { setPixel(buf, x1, y, r, g, b, a, w); setPixel(buf, x2, y, r, g, b, a, w); }
}

async function saveImage(buf, filePath, w = 16, h = 16) {
  await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .png()
    .toFile(filePath);
}

// ===================== 调色板（清新卡通风） =====================
const C = {
  // 绿色系
  darkGreen:    [40, 120, 40],
  green:        [70, 175, 60],
  brightGreen:  [100, 210, 80],
  lightGreen:   [150, 230, 120],
  paleGreen:    [185, 240, 160],
  // 蔬菜特定颜色
  cabbageGreen: [130, 210, 100],
  cabbageLight: [175, 235, 145],
  lettuceGreen: [140, 225, 110],
  lettuceLight: [190, 245, 170],
  chiveGreen:   [60, 155, 50],
  chiveBright:  [85, 185, 70],
  // 番茄/辣椒红
  red:          [220, 55, 40],
  brightRed:    [240, 80, 60],
  darkRed:      [180, 40, 30],
  // 玉米黄
  cornYellow:   [240, 210, 70],
  cornLight:    [250, 230, 120],
  cornDark:     [200, 170, 50],
  cornHusk:     [100, 180, 60],
  // 萝卜白
  daikonWhite:  [245, 240, 230],
  daikonCream:  [235, 225, 210],
  daikonGreen:  [90, 190, 70],
  // 土地棕
  soil:         [140, 100, 60],
  darkSoil:     [110, 78, 45],
  // 种子棕
  seedBrown:    [160, 120, 70],
  seedDark:     [120, 85, 50],
  seedLight:    [190, 155, 100],
  // 茎秆
  stem:         [80, 140, 55],
  stemDark:     [60, 110, 40],
  // 食物颜色
  eggYellow:    [245, 220, 90],
  eggLight:     [250, 240, 150],
  bowlBrown:    [180, 130, 75],
  bowlDark:     [140, 95, 55],
  bowlLight:    [210, 165, 110],
  grillBrown:   [170, 115, 55],
  grillDark:    [130, 85, 40],
  // 花朵
  flower:       [255, 220, 100],
  flowerPink:   [255, 180, 190],
};

// ===================== 种子纹理 =====================

function drawSeed(buf, mainColor, accentColor) {
  const [mr, mg, mb] = mainColor;
  const [ar, ag, ab] = accentColor;
  // 种子袋 / 小种子堆
  // 画一个小信封/袋子形状
  fillRect(buf, 5, 4, 10, 11, mr, mg, mb);
  fillRect(buf, 6, 5, 9, 10, ar, ag, ab);
  // 袋子顶部三角折叠
  setPixel(buf, 6, 4, mr-20, mg-20, mb-20);
  setPixel(buf, 9, 4, mr-20, mg-20, mb-20);
  setPixel(buf, 7, 3, mr-20, mg-20, mb-20);
  setPixel(buf, 8, 3, mr-20, mg-20, mb-20);
  // 中间画一个小种子图标
  setPixel(buf, 7, 7, ...C.seedDark);
  setPixel(buf, 8, 7, ...C.seedDark);
  setPixel(buf, 7, 8, ...C.seedBrown);
  setPixel(buf, 8, 8, ...C.seedBrown);
  setPixel(buf, 8, 6, ...C.seedLight);
}

async function generateSeeds() {
  const seeds = [
    ['cabbage_seeds',        C.cabbageGreen, C.cabbageLight],
    ['tomato_seeds',         C.red,          C.brightRed],
    ['corn_seeds',           C.cornYellow,   C.cornLight],
    ['lettuce_seeds',        C.lettuceGreen, C.lettuceLight],
    ['daikon_seeds',         C.daikonGreen,  C.brightGreen],
    ['chinese_chives_seeds', C.chiveGreen,   C.chiveBright],
  ];
  for (const [name, main, accent] of seeds) {
    const buf = createImage();
    drawSeed(buf, main, accent);
    await saveImage(buf, path.join(ITEM_DIR, `${name}.png`));
  }
  console.log('  种子纹理 ✓');
}

// ===================== 作物收获物纹理 =====================

async function generateCrops() {
  // --- 白菜 ---
  let buf = createImage();
  // 圆形白菜
  fillRect(buf, 5, 5, 10, 11, ...C.cabbageGreen);
  fillRect(buf, 4, 6, 11, 10, ...C.cabbageGreen);
  fillRect(buf, 6, 4, 9, 12, ...C.cabbageGreen);
  // 中心高光
  fillRect(buf, 6, 6, 9, 9, ...C.cabbageLight);
  fillRect(buf, 7, 5, 8, 10, ...C.cabbageLight);
  // 叶脉纹理
  setPixel(buf, 7, 7, ...C.paleGreen);
  setPixel(buf, 8, 8, ...C.paleGreen);
  // 顶部叶子
  setPixel(buf, 7, 3, ...C.brightGreen);
  setPixel(buf, 8, 3, ...C.brightGreen);
  setPixel(buf, 6, 4, ...C.green);
  setPixel(buf, 9, 4, ...C.green);
  await saveImage(buf, path.join(ITEM_DIR, 'cabbage.png'));

  // --- 番茄 ---
  buf = createImage();
  fillRect(buf, 5, 5, 10, 11, ...C.red);
  fillRect(buf, 4, 6, 11, 10, ...C.red);
  fillRect(buf, 6, 4, 9, 12, ...C.red);
  // 高光
  fillRect(buf, 6, 6, 8, 8, ...C.brightRed);
  setPixel(buf, 6, 5, ...C.brightRed);
  setPixel(buf, 7, 5, 255, 120, 100);
  // 顶部绿色蒂
  setPixel(buf, 7, 3, ...C.green);
  setPixel(buf, 8, 3, ...C.green);
  setPixel(buf, 6, 4, ...C.darkGreen);
  setPixel(buf, 9, 4, ...C.darkGreen);
  setPixel(buf, 7, 4, ...C.green);
  setPixel(buf, 8, 4, ...C.green);
  await saveImage(buf, path.join(ITEM_DIR, 'tomato.png'));

  // --- 玉米 ---
  buf = createImage();
  // 玉米棒
  fillRect(buf, 6, 3, 9, 12, ...C.cornYellow);
  fillRect(buf, 5, 5, 10, 10, ...C.cornYellow);
  // 玉米粒纹理
  for (let y = 4; y <= 11; y += 2) {
    setPixel(buf, 6, y, ...C.cornLight);
    setPixel(buf, 8, y, ...C.cornLight);
  }
  for (let y = 5; y <= 11; y += 2) {
    setPixel(buf, 7, y, ...C.cornLight);
    setPixel(buf, 9, y, ...C.cornLight);
  }
  // 顶部须
  setPixel(buf, 7, 2, ...C.cornDark);
  setPixel(buf, 8, 1, ...C.cornDark);
  setPixel(buf, 9, 2, ...C.cornDark);
  // 外皮
  setPixel(buf, 5, 8, ...C.cornHusk);
  setPixel(buf, 4, 9, ...C.cornHusk);
  setPixel(buf, 4, 10, ...C.cornHusk);
  setPixel(buf, 5, 11, ...C.cornHusk);
  setPixel(buf, 10, 8, ...C.cornHusk);
  setPixel(buf, 11, 9, ...C.cornHusk);
  setPixel(buf, 11, 10, ...C.cornHusk);
  setPixel(buf, 10, 11, ...C.cornHusk);
  await saveImage(buf, path.join(ITEM_DIR, 'corn.png'));

  // --- 生菜 ---
  buf = createImage();
  fillRect(buf, 5, 6, 10, 11, ...C.lettuceGreen);
  fillRect(buf, 4, 7, 11, 10, ...C.lettuceGreen);
  fillRect(buf, 6, 5, 9, 12, ...C.lettuceGreen);
  // 叶子高光
  fillRect(buf, 6, 7, 9, 9, ...C.lettuceLight);
  setPixel(buf, 7, 6, ...C.lettuceLight);
  // 波浪边缘
  setPixel(buf, 4, 7, ...C.brightGreen);
  setPixel(buf, 3, 8, ...C.brightGreen);
  setPixel(buf, 11, 8, ...C.brightGreen);
  setPixel(buf, 12, 7, ...C.brightGreen);
  setPixel(buf, 5, 5, ...C.brightGreen);
  setPixel(buf, 10, 5, ...C.brightGreen);
  await saveImage(buf, path.join(ITEM_DIR, 'lettuce.png'));

  // --- 萝卜 ---
  buf = createImage();
  // 白色主体
  fillRect(buf, 6, 5, 9, 13, ...C.daikonWhite);
  fillRect(buf, 5, 6, 10, 11, ...C.daikonWhite);
  // 顶部渐变
  fillRect(buf, 6, 5, 9, 6, ...C.daikonCream);
  // 底部尖端
  setPixel(buf, 7, 13, ...C.daikonCream);
  setPixel(buf, 8, 13, ...C.daikonCream);
  setPixel(buf, 7, 14, ...C.daikonCream);
  // 绿色叶子
  setPixel(buf, 7, 3, ...C.brightGreen);
  setPixel(buf, 8, 3, ...C.brightGreen);
  setPixel(buf, 6, 2, ...C.green);
  setPixel(buf, 9, 2, ...C.green);
  setPixel(buf, 5, 1, ...C.green);
  setPixel(buf, 10, 1, ...C.green);
  setPixel(buf, 7, 4, ...C.daikonGreen);
  setPixel(buf, 8, 4, ...C.daikonGreen);
  // 纹理线条
  setPixel(buf, 7, 8, ...C.daikonCream);
  setPixel(buf, 8, 10, ...C.daikonCream);
  await saveImage(buf, path.join(ITEM_DIR, 'daikon.png'));

  // --- 韭菜 ---
  buf = createImage();
  // 一把韭菜
  for (let i = 0; i < 5; i++) {
    const x = 5 + i * 1.4 | 0;
    const color = i % 2 === 0 ? C.chiveGreen : C.chiveBright;
    for (let y = 4; y <= 13; y++) {
      setPixel(buf, x, y, ...color);
      if (y < 7) setPixel(buf, x + 1, y, ...color); // 叶子上部宽一点
    }
  }
  // 底部绑带
  fillRect(buf, 5, 11, 10, 12, ...C.seedBrown);
  fillRect(buf, 5, 11, 10, 11, ...C.seedLight);
  // 顶部叶尖散开
  setPixel(buf, 4, 3, ...C.chiveGreen);
  setPixel(buf, 6, 2, ...C.chiveBright);
  setPixel(buf, 8, 3, ...C.chiveGreen);
  setPixel(buf, 10, 2, ...C.chiveBright);
  setPixel(buf, 11, 3, ...C.chiveGreen);
  await saveImage(buf, path.join(ITEM_DIR, 'chinese_chives.png'));

  console.log('  作物收获物纹理 ✓');
}

// ===================== 料理纹理 =====================

async function generateFoods() {
  // --- 烤玉米 ---
  let buf = createImage();
  // 金黄色烤玉米棒
  fillRect(buf, 6, 2, 9, 10, 220, 185, 60);
  fillRect(buf, 5, 4, 10, 8, 220, 185, 60);
  // 烤焦纹理
  for (let y = 3; y <= 9; y += 2) {
    setPixel(buf, 6, y, 200, 160, 40);
    setPixel(buf, 8, y, 240, 210, 80);
  }
  // 棍子
  fillRect(buf, 7, 11, 8, 14, ...C.grillBrown);
  setPixel(buf, 7, 11, ...C.grillDark);
  // 高光
  setPixel(buf, 7, 4, 255, 240, 130);
  setPixel(buf, 8, 5, 255, 240, 130);
  await saveImage(buf, path.join(ITEM_DIR, 'grilled_corn.png'));

  // --- 蔬菜沙拉 ---
  buf = createImage();
  // 碗
  fillRect(buf, 3, 8, 12, 13, ...C.bowlBrown);
  fillRect(buf, 4, 7, 11, 12, ...C.bowlLight);
  fillRect(buf, 5, 7, 10, 8, ...C.bowlLight);
  // 碗内底色
  fillRect(buf, 5, 8, 10, 10, 230, 230, 220);
  // 蔬菜内容
  setPixel(buf, 5, 7, ...C.lettuceGreen);
  setPixel(buf, 6, 6, ...C.lettuceGreen);
  setPixel(buf, 7, 7, ...C.lettuceLight);
  setPixel(buf, 8, 6, ...C.red);       // 番茄
  setPixel(buf, 9, 7, ...C.brightRed); // 番茄
  setPixel(buf, 10, 7, ...C.cabbageGreen);
  setPixel(buf, 6, 8, ...C.cornYellow); // 玉米粒
  setPixel(buf, 8, 8, ...C.daikonWhite); // 萝卜
  setPixel(buf, 9, 8, ...C.lettuceGreen);
  setPixel(buf, 7, 6, ...C.brightGreen);
  await saveImage(buf, path.join(ITEM_DIR, 'vegetable_salad.png'));

  // --- 凉拌萝卜 ---
  buf = createImage();
  // 小碟子
  fillRect(buf, 3, 9, 12, 13, ...C.bowlBrown);
  fillRect(buf, 4, 8, 11, 12, 220, 210, 195);
  fillRect(buf, 5, 8, 10, 9, 230, 220, 205);
  // 萝卜片
  for (let i = 0; i < 4; i++) {
    const x = 5 + i * 1.5 | 0;
    setPixel(buf, x, 7, ...C.daikonWhite);
    setPixel(buf, x + 1, 7, ...C.daikonWhite);
    setPixel(buf, x, 8, ...C.daikonCream);
    setPixel(buf, x + 1, 8, ...C.daikonCream);
  }
  // 辣椒红点缀
  setPixel(buf, 7, 6, 220, 80, 50);
  setPixel(buf, 8, 7, 200, 60, 40);
  // 葱花绿
  setPixel(buf, 6, 6, ...C.chiveBright);
  setPixel(buf, 9, 6, ...C.chiveBright);
  await saveImage(buf, path.join(ITEM_DIR, 'pickled_daikon.png'));

  // --- 韭菜炒蛋 ---
  buf = createImage();
  // 盘子
  fillRect(buf, 3, 8, 12, 13, ...C.bowlBrown);
  fillRect(buf, 4, 7, 11, 12, 230, 225, 215);
  fillRect(buf, 5, 7, 10, 8, 240, 235, 225);
  // 炒蛋底色
  fillRect(buf, 5, 7, 10, 10, ...C.eggYellow);
  fillRect(buf, 6, 6, 9, 9, ...C.eggLight);
  // 韭菜碎
  setPixel(buf, 5, 7, ...C.chiveGreen);
  setPixel(buf, 7, 6, ...C.chiveBright);
  setPixel(buf, 9, 7, ...C.chiveGreen);
  setPixel(buf, 6, 8, ...C.chiveBright);
  setPixel(buf, 8, 8, ...C.chiveGreen);
  setPixel(buf, 10, 8, ...C.chiveBright);
  setPixel(buf, 7, 9, ...C.chiveGreen);
  await saveImage(buf, path.join(ITEM_DIR, 'chive_eggs.png'));

  console.log('  料理纹理 ✓');
}

// ===================== 作物生长阶段纹理 =====================

/**
 * 通用作物阶段生成器
 * @param {string} name - 作物名
 * @param {number} maxAge - 最大阶段
 * @param {Function} drawStage - (buf, stage) => void 绘制函数
 */
async function generateCropStages(name, maxAge, drawStage) {
  for (let stage = 0; stage <= maxAge; stage++) {
    const buf = createImage();
    drawStage(buf, stage);
    await saveImage(buf, path.join(BLOCK_DIR, `${name}_stage${stage}.png`));
  }
}

// 通用绘制函数：茎秆
function drawStem(buf, x, yTop, yBottom, color = C.stem) {
  for (let y = yTop; y <= yBottom; y++) setPixel(buf, x, y, ...color);
}

// 通用绘制函数：叶片
function drawLeaf(buf, x, y, dir, color = C.brightGreen) {
  setPixel(buf, x, y, ...color);
  setPixel(buf, x + dir, y, ...color);
  setPixel(buf, x + dir * 2, y + 1, ...color);
}

async function generateAllCropStages() {
  // === 白菜 ===
  await generateCropStages('cabbage', 7, (buf, s) => {
    const h = 2 + s * 1.5 | 0;  // 高度从 2px 到 12px
    const top = 15 - h;
    // 茎
    drawStem(buf, 7, top + 1, 15, C.stem);
    drawStem(buf, 8, top + 1, 15, C.stemDark);
    if (s >= 2) {
      // 叶子
      setPixel(buf, 6, top + 2, ...C.cabbageGreen);
      setPixel(buf, 9, top + 2, ...C.cabbageGreen);
    }
    if (s >= 4) {
      setPixel(buf, 5, top + 3, ...C.cabbageGreen);
      setPixel(buf, 10, top + 3, ...C.cabbageGreen);
      setPixel(buf, 6, top + 1, ...C.cabbageLight);
      setPixel(buf, 9, top + 1, ...C.cabbageLight);
    }
    if (s >= 6) {
      // 形成球形
      fillRect(buf, 5, top, 10, top + 4, ...C.cabbageGreen);
      fillRect(buf, 6, top - 1, 9, top + 5, ...C.cabbageGreen);
      fillRect(buf, 6, top, 9, top + 3, ...C.cabbageLight);
    }
    if (s >= 7) {
      // 完全成熟 - 大白菜球
      fillRect(buf, 4, top, 11, top + 5, ...C.cabbageGreen);
      fillRect(buf, 5, top - 1, 10, top + 6, ...C.cabbageGreen);
      fillRect(buf, 6, top, 9, top + 4, ...C.cabbageLight);
      fillRect(buf, 7, top + 1, 8, top + 3, ...C.paleGreen);
    }
    // 小芽（前期）
    if (s <= 1) {
      setPixel(buf, 7, top, ...C.brightGreen);
      setPixel(buf, 8, top, ...C.green);
    }
  });

  // === 番茄 ===
  await generateCropStages('tomato', 7, (buf, s) => {
    const h = 2 + s * 1.5 | 0;
    const top = 15 - h;
    drawStem(buf, 7, top + 1, 15, C.stem);
    drawStem(buf, 8, top + 1, 15, C.stemDark);
    if (s <= 1) {
      setPixel(buf, 7, top, ...C.brightGreen);
      setPixel(buf, 8, top, ...C.green);
    }
    if (s >= 2) {
      setPixel(buf, 6, top + 2, ...C.brightGreen);
      setPixel(buf, 9, top + 2, ...C.brightGreen);
    }
    if (s >= 3) {
      setPixel(buf, 5, top + 3, ...C.green);
      setPixel(buf, 10, top + 3, ...C.green);
      setPixel(buf, 6, top + 1, ...C.brightGreen);
      setPixel(buf, 9, top + 1, ...C.brightGreen);
    }
    if (s >= 5) {
      // 小黄花
      setPixel(buf, 5, top + 1, ...C.flower);
      setPixel(buf, 10, top + 1, ...C.flower);
    }
    if (s >= 6) {
      // 青番茄
      setPixel(buf, 5, top + 3, ...C.green);
      setPixel(buf, 6, top + 3, ...C.brightGreen);
      setPixel(buf, 10, top + 4, ...C.green);
      setPixel(buf, 11, top + 4, ...C.brightGreen);
    }
    if (s >= 7) {
      // 红番茄
      setPixel(buf, 4, top + 3, ...C.red);
      setPixel(buf, 5, top + 3, ...C.red);
      setPixel(buf, 5, top + 2, ...C.brightRed);
      setPixel(buf, 4, top + 4, ...C.darkRed);
      setPixel(buf, 10, top + 4, ...C.red);
      setPixel(buf, 11, top + 4, ...C.red);
      setPixel(buf, 11, top + 3, ...C.brightRed);
      setPixel(buf, 10, top + 5, ...C.darkRed);
    }
  });

  // === 玉米 ===
  await generateCropStages('corn', 7, (buf, s) => {
    const h = 3 + s * 1.7 | 0;
    const top = 15 - h;
    // 粗茎
    drawStem(buf, 7, top + 1, 15, C.stem);
    drawStem(buf, 8, top + 1, 15, C.stemDark);
    if (s <= 1) {
      setPixel(buf, 7, top, ...C.brightGreen);
      setPixel(buf, 8, top, ...C.green);
    }
    if (s >= 2) {
      // 叶子
      setPixel(buf, 6, top + 3, ...C.brightGreen);
      setPixel(buf, 5, top + 4, ...C.green);
      setPixel(buf, 9, top + 3, ...C.brightGreen);
      setPixel(buf, 10, top + 4, ...C.green);
    }
    if (s >= 4) {
      setPixel(buf, 4, top + 5, ...C.green);
      setPixel(buf, 11, top + 5, ...C.green);
      setPixel(buf, 6, top + 1, ...C.brightGreen);
      setPixel(buf, 9, top + 1, ...C.brightGreen);
    }
    if (s >= 5) {
      // 顶部流苏
      setPixel(buf, 7, top - 1, ...C.cornDark);
      setPixel(buf, 6, top, ...C.cornDark);
      setPixel(buf, 9, top, ...C.cornDark);
    }
    if (s >= 6) {
      // 玉米棒开始显现
      setPixel(buf, 10, top + 3, ...C.cornYellow);
      setPixel(buf, 11, top + 3, ...C.cornHusk);
      setPixel(buf, 10, top + 4, ...C.cornYellow);
      setPixel(buf, 11, top + 4, ...C.cornHusk);
    }
    if (s >= 7) {
      // 成熟玉米棒
      setPixel(buf, 10, top + 2, ...C.cornHusk);
      setPixel(buf, 10, top + 3, ...C.cornYellow);
      setPixel(buf, 11, top + 3, ...C.cornYellow);
      setPixel(buf, 10, top + 4, ...C.cornYellow);
      setPixel(buf, 11, top + 4, ...C.cornLight);
      setPixel(buf, 10, top + 5, ...C.cornYellow);
      setPixel(buf, 11, top + 5, ...C.cornHusk);
      // 左侧也有一个
      setPixel(buf, 5, top + 4, ...C.cornYellow);
      setPixel(buf, 4, top + 4, ...C.cornHusk);
      setPixel(buf, 5, top + 5, ...C.cornYellow);
      setPixel(buf, 4, top + 5, ...C.cornYellow);
      setPixel(buf, 5, top + 6, ...C.cornHusk);
    }
  });

  // === 生菜 ===
  await generateCropStages('lettuce', 7, (buf, s) => {
    const h = 2 + s * 1.2 | 0;
    const top = 15 - h;
    drawStem(buf, 7, top + 1, 15, C.stem);
    drawStem(buf, 8, top + 1, 15, C.stemDark);
    if (s <= 1) {
      setPixel(buf, 7, top, ...C.lettuceGreen);
      setPixel(buf, 8, top, ...C.lettuceLight);
    }
    if (s >= 2) {
      setPixel(buf, 6, top + 1, ...C.lettuceGreen);
      setPixel(buf, 9, top + 1, ...C.lettuceGreen);
    }
    if (s >= 3) {
      setPixel(buf, 5, top + 2, ...C.lettuceLight);
      setPixel(buf, 10, top + 2, ...C.lettuceLight);
    }
    if (s >= 5) {
      // 叶子展开
      fillRect(buf, 5, top, 10, top + 3, ...C.lettuceGreen);
      fillRect(buf, 6, top, 9, top + 2, ...C.lettuceLight);
    }
    if (s >= 7) {
      // 丰满的生菜
      fillRect(buf, 4, top, 11, top + 4, ...C.lettuceGreen);
      fillRect(buf, 5, top - 1, 10, top + 3, ...C.lettuceGreen);
      fillRect(buf, 6, top, 9, top + 3, ...C.lettuceLight);
      setPixel(buf, 4, top, ...C.brightGreen);
      setPixel(buf, 11, top, ...C.brightGreen);
      setPixel(buf, 7, top + 1, ...C.paleGreen);
      setPixel(buf, 8, top + 1, ...C.paleGreen);
    }
  });

  // === 萝卜 ===
  await generateCropStages('daikon', 7, (buf, s) => {
    const h = 2 + s * 1.3 | 0;
    const top = 15 - h;
    drawStem(buf, 7, top + 1, 15, C.stem);
    drawStem(buf, 8, top + 1, 15, C.stemDark);
    if (s <= 1) {
      setPixel(buf, 7, top, ...C.brightGreen);
      setPixel(buf, 8, top, ...C.green);
    }
    if (s >= 2) {
      setPixel(buf, 6, top + 1, ...C.daikonGreen);
      setPixel(buf, 9, top + 1, ...C.daikonGreen);
    }
    if (s >= 4) {
      // 茂盛的叶子
      setPixel(buf, 5, top, ...C.daikonGreen);
      setPixel(buf, 10, top, ...C.daikonGreen);
      setPixel(buf, 6, top, ...C.brightGreen);
      setPixel(buf, 9, top, ...C.brightGreen);
      setPixel(buf, 4, top + 1, ...C.green);
      setPixel(buf, 11, top + 1, ...C.green);
    }
    if (s >= 6) {
      // 萝卜顶部露出
      setPixel(buf, 7, 14, ...C.daikonWhite);
      setPixel(buf, 8, 14, ...C.daikonWhite);
      setPixel(buf, 7, 15, ...C.daikonCream);
      setPixel(buf, 8, 15, ...C.daikonCream);
    }
    if (s >= 7) {
      // 完全成熟 - 更多叶子 + 萝卜更明显
      setPixel(buf, 3, top + 1, ...C.green);
      setPixel(buf, 12, top + 1, ...C.green);
      setPixel(buf, 7, 13, ...C.daikonWhite);
      setPixel(buf, 8, 13, ...C.daikonWhite);
      setPixel(buf, 7, 14, ...C.daikonWhite);
      setPixel(buf, 8, 14, ...C.daikonCream);
      setPixel(buf, 7, 15, ...C.daikonCream);
      setPixel(buf, 8, 15, ...C.daikonCream);
    }
  });

  // === 韭菜 (4 stages: 0-3) ===
  await generateCropStages('chinese_chives', 3, (buf, s) => {
    const density = 2 + s * 2; // 2, 4, 6, 8 根
    const h = 3 + s * 3;       // 3, 6, 9, 12 高度
    const top = 15 - h;
    for (let i = 0; i < density; i++) {
      const x = 3 + ((10 / density) * i | 0);
      const color = i % 2 === 0 ? C.chiveGreen : C.chiveBright;
      for (let y = top; y <= 15; y++) {
        setPixel(buf, x, y, ...color);
      }
      // 稍微随机的叶尖
      if (s >= 2) {
        setPixel(buf, x + (i % 2 === 0 ? -1 : 1), top, ...C.brightGreen);
      }
    }
  });

  console.log('  作物生长阶段纹理 ✓');
}

// ===================== 加工方块纹理 =====================

async function generateProcessingBlocks() {
  // --- 砧板 ---
  let buf = createImage();
  // 木质砧板顶面
  const boardBrown  = [185, 140, 85];
  const boardDark   = [155, 115, 65];
  const boardLight  = [210, 170, 115];
  const boardEdge   = [130, 95, 55];
  // 整体木纹填充
  fillRect(buf, 1, 1, 14, 14, ...boardBrown);
  // 边框
  for (let x = 1; x <= 14; x++) { setPixel(buf, x, 1, ...boardEdge); setPixel(buf, x, 14, ...boardEdge); }
  for (let y = 1; y <= 14; y++) { setPixel(buf, 1, y, ...boardEdge); setPixel(buf, 14, y, ...boardEdge); }
  // 木纹纹理
  for (let y = 3; y <= 12; y += 3) {
    for (let x = 2; x <= 13; x++) {
      setPixel(buf, x, y, ...boardDark);
    }
  }
  // 高光
  fillRect(buf, 3, 3, 5, 5, ...boardLight);
  setPixel(buf, 10, 8, ...boardLight);
  setPixel(buf, 11, 9, ...boardLight);
  await saveImage(buf, path.join(BLOCK_DIR, 'cutting_board.png'));

  // --- 烹饪锅侧面 ---
  buf = createImage();
  const potGray   = [100, 100, 110];
  const potDark   = [70, 70, 80];
  const potLight  = [140, 140, 150];
  const potRim    = [120, 120, 130];
  // 锅身
  fillRect(buf, 0, 2, 15, 15, ...potGray);
  // 顶部锅沿
  fillRect(buf, 0, 0, 15, 1, ...potRim);
  fillRect(buf, 0, 2, 15, 2, ...potRim);
  // 底部
  fillRect(buf, 0, 14, 15, 15, ...potDark);
  // 金属高光
  for (let y = 3; y <= 13; y++) {
    setPixel(buf, 2, y, ...potLight);
    setPixel(buf, 3, y, ...potLight);
  }
  // 铆钉装饰
  setPixel(buf, 7, 4, ...potLight);
  setPixel(buf, 8, 4, ...potLight);
  setPixel(buf, 7, 10, ...potDark);
  setPixel(buf, 8, 10, ...potDark);
  await saveImage(buf, path.join(BLOCK_DIR, 'cooking_pot_side.png'));

  // --- 烹饪锅顶面 ---
  buf = createImage();
  const waterBlue  = [80, 140, 200];
  const waterLight = [120, 175, 225];
  const waterDark  = [55, 110, 170];
  // 锅沿（圆环）
  fillRect(buf, 0, 0, 15, 15, ...potRim);
  // 内部水面
  fillRect(buf, 2, 2, 13, 13, ...waterBlue);
  fillRect(buf, 3, 3, 12, 12, ...waterBlue);
  // 水面波纹
  setPixel(buf, 5, 5, ...waterLight);
  setPixel(buf, 6, 6, ...waterLight);
  setPixel(buf, 9, 4, ...waterLight);
  setPixel(buf, 10, 8, ...waterDark);
  setPixel(buf, 4, 10, ...waterDark);
  setPixel(buf, 8, 11, ...waterLight);
  await saveImage(buf, path.join(BLOCK_DIR, 'cooking_pot_top.png'));

  console.log('  加工方块纹理 ✓');
}

// ===================== 加工食材纹理 =====================

async function generateIngredients() {
  // --- 切丝白菜 ---
  let buf = createImage();
  // 碎菜丝散落
  for (let i = 0; i < 8; i++) {
    const x = 3 + (i * 1.3 | 0);
    const y = 5 + (i % 3) * 2;
    const color = i % 2 === 0 ? C.cabbageGreen : C.cabbageLight;
    setPixel(buf, x, y, ...color);
    setPixel(buf, x + 1, y, ...color);
    setPixel(buf, x, y + 1, ...C.paleGreen);
  }
  await saveImage(buf, path.join(ITEM_DIR, 'shredded_cabbage.png'));

  // --- 番茄丁 ---
  buf = createImage();
  const positions = [[4,5],[6,4],[8,6],[10,5],[5,8],[7,9],[9,8],[11,7]];
  for (let i = 0; i < positions.length; i++) {
    const [x, y] = positions[i];
    const color = i % 3 === 0 ? C.darkRed : (i % 3 === 1 ? C.red : C.brightRed);
    setPixel(buf, x, y, ...color);
    setPixel(buf, x + 1, y, ...color);
    setPixel(buf, x, y + 1, ...color);
  }
  await saveImage(buf, path.join(ITEM_DIR, 'diced_tomato.png'));

  // --- 玉米粒 ---
  buf = createImage();
  for (let i = 0; i < 12; i++) {
    const x = 4 + (i % 4) * 2;
    const y = 4 + (i / 4 | 0) * 3;
    const color = i % 2 === 0 ? C.cornYellow : C.cornLight;
    setPixel(buf, x, y, ...color);
    setPixel(buf, x + 1, y, ...color);
    setPixel(buf, x, y + 1, ...C.cornDark);
  }
  await saveImage(buf, path.join(ITEM_DIR, 'corn_kernels.png'));

  // --- 碎生菜 ---
  buf = createImage();
  for (let i = 0; i < 7; i++) {
    const x = 3 + (i * 1.5 | 0);
    const y = 5 + (i % 4) * 2;
    const color = i % 2 === 0 ? C.lettuceGreen : C.lettuceLight;
    setPixel(buf, x, y, ...color);
    setPixel(buf, x + 1, y, ...color);
    setPixel(buf, x + 1, y + 1, ...C.brightGreen);
  }
  await saveImage(buf, path.join(ITEM_DIR, 'shredded_lettuce.png'));

  // --- 萝卜丝 ---
  buf = createImage();
  for (let i = 0; i < 8; i++) {
    const x = 3 + (i * 1.3 | 0);
    const y = 5 + (i % 3) * 2;
    setPixel(buf, x, y, ...C.daikonWhite);
    setPixel(buf, x + 1, y, ...C.daikonWhite);
    setPixel(buf, x, y + 1, ...C.daikonCream);
  }
  await saveImage(buf, path.join(ITEM_DIR, 'daikon_strips.png'));

  // --- 韭菜碎 ---
  buf = createImage();
  for (let i = 0; i < 10; i++) {
    const x = 3 + (i * 1.1 | 0);
    const y = 4 + (i % 4) * 2;
    const color = i % 2 === 0 ? C.chiveGreen : C.chiveBright;
    setPixel(buf, x, y, ...color);
    if (i % 3 === 0) setPixel(buf, x + 1, y, ...C.brightGreen);
  }
  await saveImage(buf, path.join(ITEM_DIR, 'chopped_chives.png'));

  // --- 爆米花 ---
  buf = createImage();
  const popcornWhite = [250, 245, 230];
  const popcornCream = [240, 225, 190];
  const popcornShadow = [220, 200, 160];
  // 几颗爆米花堆在一起
  const pops = [[5,5],[8,4],[11,5],[4,8],[7,7],[10,8],[6,10],[9,10]];
  for (const [x, y] of pops) {
    setPixel(buf, x, y, ...popcornWhite);
    setPixel(buf, x + 1, y, ...popcornWhite);
    setPixel(buf, x, y + 1, ...popcornCream);
    setPixel(buf, x + 1, y + 1, ...popcornShadow);
  }
  // 底部容器暗示
  fillRect(buf, 4, 12, 11, 13, ...C.bowlBrown);
  await saveImage(buf, path.join(ITEM_DIR, 'popcorn.png'));

  console.log('  加工食材纹理 ✓');
}

// ===================== 主函数 =====================

async function main() {
  console.log('田园生活模组 —— 生成纹理中...\n');
  
  await generateSeeds();
  await generateCrops();
  await generateFoods();
  await generateAllCropStages();
  await generateProcessingBlocks();
  await generateIngredients();
  
  // 统计
  const itemCount = fs.readdirSync(ITEM_DIR).filter(f => f.endsWith('.png')).length;
  const blockCount = fs.readdirSync(BLOCK_DIR).filter(f => f.endsWith('.png')).length;
  
  console.log(`\n完成！共生成 ${itemCount} 张物品纹理 + ${blockCount} 张方块纹理`);
}

main().catch(err => { console.error('Error:', err); process.exit(1); });
