/**
 * 田园生活模组 —— 纹理重制脚本 v2
 * 目标：
 * 1. 白菜 vs 生菜物品纹理区分度更大
 * 2. 所有作物生长阶段纹理更真实、有辨识度
 */
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const ITEM_DIR = path.join(__dirname, 'src/main/resources/assets/pastorallife/textures/item');
const BLOCK_DIR = path.join(__dirname, 'src/main/resources/assets/pastorallife/textures/block');

// ===================== 工具函数 =====================

function createImage(w = 16, h = 16) {
  return Buffer.alloc(w * h * 4, 0);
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

async function saveImage(buf, filePath, w = 16, h = 16) {
  await sharp(buf, { raw: { width: w, height: h, channels: 4 } })
    .png()
    .toFile(filePath);
}

// 混合两种颜色
function mix(c1, c2, t) {
  return [
    c1[0] + (c2[0] - c1[0]) * t | 0,
    c1[1] + (c2[1] - c1[1]) * t | 0,
    c1[2] + (c2[2] - c1[2]) * t | 0,
  ];
}

// ===================== 调色板 =====================

const C = {
  // 白菜系（偏深绿，卷心球感）
  cabbageOuter:   [55, 130, 50],    // 外叶深绿
  cabbageMid:     [85, 170, 70],    // 中层绿
  cabbageInner:   [160, 210, 120],  // 内层浅绿
  cabbageCore:    [210, 235, 170],  // 芯部黄白
  cabbageVein:    [45, 115, 40],    // 叶脉

  // 生菜系（偏黄绿、亮绿，散开蓬松感）
  lettuceOuter:   [120, 200, 60],   // 外叶亮黄绿
  lettuceMid:     [155, 220, 90],   // 中层
  lettuceInner:   [195, 240, 140],  // 内层淡黄绿
  lettuceEdge:    [90, 180, 45],    // 叶边
  lettuceRuffle:  [170, 230, 110],  // 褶皱高光

  // 通用绿色
  darkGreen:      [40, 100, 35],
  green:          [60, 140, 50],
  brightGreen:    [90, 185, 65],
  paleGreen:      [175, 225, 150],

  // 番茄
  red:            [215, 50, 35],
  brightRed:      [240, 80, 55],
  darkRed:        [170, 35, 25],
  tomatoGreen:    [70, 150, 50],

  // 玉米
  cornYellow:     [240, 210, 70],
  cornLight:      [250, 230, 120],
  cornDark:       [200, 170, 50],
  cornHusk:       [90, 165, 55],
  cornSilk:       [230, 210, 160],
  cornTassel:     [180, 155, 90],

  // 萝卜
  daikonWhite:    [245, 240, 230],
  daikonCream:    [230, 222, 205],
  daikonGreen:    [80, 170, 60],
  daikonLeaf:     [65, 145, 50],

  // 韭菜
  chiveGreen:     [55, 145, 45],
  chiveBright:    [80, 175, 60],
  chiveFlower:    [240, 240, 235],

  // 茎秆
  stem:           [75, 130, 50],
  stemDark:       [55, 105, 38],

  // 花
  flowerYellow:   [255, 225, 80],
  flowerOrange:   [255, 180, 50],
};

// ===================== 白菜物品纹理（球形卷心菜） =====================

async function generateCabbageItem() {
  const buf = createImage();

  // 外层圆形轮廓（深绿）
  fillRect(buf, 5, 5, 11, 12, ...C.cabbageOuter);
  fillRect(buf, 4, 6, 12, 11, ...C.cabbageOuter);
  fillRect(buf, 6, 4, 10, 13, ...C.cabbageOuter);

  // 中层叶子
  fillRect(buf, 6, 6, 10, 11, ...C.cabbageMid);
  fillRect(buf, 5, 7, 11, 10, ...C.cabbageMid);

  // 内芯（淡色）
  fillRect(buf, 7, 7, 9, 10, ...C.cabbageInner);
  fillRect(buf, 6, 8, 10, 9, ...C.cabbageInner);

  // 最中心核心（黄白色）
  setPixel(buf, 8, 8, ...C.cabbageCore);
  setPixel(buf, 7, 9, ...C.cabbageCore);
  setPixel(buf, 8, 9, ...C.cabbageCore);

  // 叶脉线（同心弧线暗示层次）
  setPixel(buf, 5, 8, ...C.cabbageVein);
  setPixel(buf, 5, 9, ...C.cabbageVein);
  setPixel(buf, 6, 6, ...C.cabbageVein);
  setPixel(buf, 10, 6, ...C.cabbageVein);
  setPixel(buf, 11, 8, ...C.cabbageVein);
  setPixel(buf, 11, 9, ...C.cabbageVein);

  // 顶部包裹叶尖
  setPixel(buf, 7, 4, ...C.cabbageMid);
  setPixel(buf, 9, 4, ...C.cabbageMid);
  setPixel(buf, 8, 3, ...C.cabbageOuter);

  // 底部阴影
  setPixel(buf, 6, 13, ...C.darkGreen);
  setPixel(buf, 7, 13, ...C.darkGreen);
  setPixel(buf, 9, 13, ...C.darkGreen);
  setPixel(buf, 10, 13, ...C.darkGreen);

  await saveImage(buf, path.join(ITEM_DIR, 'cabbage.png'));
  console.log('  白菜物品纹理 ✓');
}

// ===================== 生菜物品纹理（散开褶皱叶） =====================

async function generateLettuceItem() {
  const buf = createImage();

  // 生菜是松散的叶片展开形态，不是球形
  // 中心浅色
  fillRect(buf, 6, 7, 9, 10, ...C.lettuceInner);
  setPixel(buf, 7, 6, ...C.lettuceInner);
  setPixel(buf, 8, 6, ...C.lettuceInner);

  // 中层展开的叶子
  fillRect(buf, 5, 6, 10, 11, ...C.lettuceMid);
  fillRect(buf, 4, 7, 11, 10, ...C.lettuceMid);
  // 中心再覆盖回浅色
  fillRect(buf, 6, 7, 9, 10, ...C.lettuceInner);
  setPixel(buf, 7, 6, ...C.lettuceInner);
  setPixel(buf, 8, 11, ...C.lettuceInner);

  // 外层叶片（向外展开、不规则波浪边缘）
  // 左侧叶子
  setPixel(buf, 3, 7, ...C.lettuceOuter);
  setPixel(buf, 3, 8, ...C.lettuceOuter);
  setPixel(buf, 2, 8, ...C.lettuceEdge);
  setPixel(buf, 3, 9, ...C.lettuceOuter);

  // 右侧叶子
  setPixel(buf, 12, 7, ...C.lettuceOuter);
  setPixel(buf, 12, 8, ...C.lettuceOuter);
  setPixel(buf, 13, 8, ...C.lettuceEdge);
  setPixel(buf, 12, 9, ...C.lettuceOuter);

  // 上方叶子
  setPixel(buf, 6, 4, ...C.lettuceOuter);
  setPixel(buf, 7, 4, ...C.lettuceMid);
  setPixel(buf, 8, 4, ...C.lettuceOuter);
  setPixel(buf, 9, 5, ...C.lettuceOuter);
  setPixel(buf, 5, 5, ...C.lettuceOuter);
  setPixel(buf, 7, 3, ...C.lettuceEdge);

  // 下方叶子
  setPixel(buf, 5, 12, ...C.lettuceOuter);
  setPixel(buf, 6, 12, ...C.lettuceMid);
  setPixel(buf, 9, 12, ...C.lettuceMid);
  setPixel(buf, 10, 12, ...C.lettuceOuter);
  setPixel(buf, 7, 13, ...C.lettuceEdge);
  setPixel(buf, 8, 13, ...C.lettuceEdge);

  // 褶皱高光（波浪感）
  setPixel(buf, 4, 7, ...C.lettuceRuffle);
  setPixel(buf, 11, 7, ...C.lettuceRuffle);
  setPixel(buf, 6, 5, ...C.lettuceRuffle);
  setPixel(buf, 10, 5, ...C.lettuceRuffle);
  setPixel(buf, 5, 11, ...C.lettuceRuffle);
  setPixel(buf, 10, 11, ...C.lettuceRuffle);

  await saveImage(buf, path.join(ITEM_DIR, 'lettuce.png'));
  console.log('  生菜物品纹理 ✓');
}

// ===================== 通用工具 =====================

async function genStages(name, maxAge, drawFn) {
  for (let s = 0; s <= maxAge; s++) {
    const buf = createImage();
    drawFn(buf, s);
    await saveImage(buf, path.join(BLOCK_DIR, `${name}_stage${s}.png`));
  }
}

// 画垂直茎
function drawVStem(buf, x, yTop, yBot, color = C.stem) {
  for (let y = yTop; y <= yBot; y++) setPixel(buf, x, y, ...color);
}

// 画叶片（从茎向一侧展开）
function drawLeafBlade(buf, sx, sy, dir, len, color, tipColor) {
  for (let i = 0; i < len; i++) {
    setPixel(buf, sx + dir * i, sy, ...color);
    if (i > 0) setPixel(buf, sx + dir * i, sy - 1, ...tipColor);
  }
}

// ===================== 白菜生长阶段（球形逐渐成形） =====================

async function generateCabbageStages() {
  await genStages('cabbage', 7, (buf, s) => {
    if (s === 0) {
      // 刚发芽 - 两片小子叶
      drawVStem(buf, 7, 13, 15, C.stem);
      setPixel(buf, 6, 12, ...C.brightGreen);
      setPixel(buf, 8, 12, ...C.brightGreen);
      setPixel(buf, 7, 12, ...C.stem);
    } else if (s === 1) {
      // 4片小叶子
      drawVStem(buf, 7, 11, 15, C.stem);
      drawVStem(buf, 8, 11, 15, C.stemDark);
      setPixel(buf, 6, 11, ...C.brightGreen);
      setPixel(buf, 9, 11, ...C.brightGreen);
      setPixel(buf, 5, 12, ...C.green);
      setPixel(buf, 10, 12, ...C.green);
      setPixel(buf, 7, 10, ...C.brightGreen);
      setPixel(buf, 8, 10, ...C.brightGreen);
    } else if (s === 2) {
      // 矮株几片叶子展开
      drawVStem(buf, 7, 9, 15, C.stem);
      drawVStem(buf, 8, 9, 15, C.stemDark);
      // 叶片向外展开
      setPixel(buf, 5, 10, ...C.cabbageMid);
      setPixel(buf, 4, 11, ...C.cabbageOuter);
      setPixel(buf, 6, 9, ...C.cabbageMid);
      setPixel(buf, 10, 10, ...C.cabbageMid);
      setPixel(buf, 11, 11, ...C.cabbageOuter);
      setPixel(buf, 9, 9, ...C.cabbageMid);
      // 顶叶
      setPixel(buf, 7, 8, ...C.brightGreen);
      setPixel(buf, 8, 8, ...C.brightGreen);
    } else if (s === 3) {
      // 更多叶子，开始向中心聚拢
      drawVStem(buf, 7, 8, 15, C.stem);
      drawVStem(buf, 8, 8, 15, C.stemDark);
      // 外层叶
      setPixel(buf, 4, 10, ...C.cabbageOuter);
      setPixel(buf, 3, 11, ...C.cabbageOuter);
      setPixel(buf, 5, 9, ...C.cabbageMid);
      setPixel(buf, 11, 10, ...C.cabbageOuter);
      setPixel(buf, 12, 11, ...C.cabbageOuter);
      setPixel(buf, 10, 9, ...C.cabbageMid);
      // 内层叶
      setPixel(buf, 6, 8, ...C.cabbageMid);
      setPixel(buf, 9, 8, ...C.cabbageMid);
      setPixel(buf, 7, 7, ...C.cabbageInner);
      setPixel(buf, 8, 7, ...C.cabbageInner);
    } else if (s === 4) {
      // 叶子开始卷起
      drawVStem(buf, 7, 7, 15, C.stem);
      drawVStem(buf, 8, 7, 15, C.stemDark);
      // 外叶大而弯
      fillRect(buf, 4, 9, 5, 12, ...C.cabbageOuter);
      fillRect(buf, 10, 9, 11, 12, ...C.cabbageOuter);
      setPixel(buf, 3, 10, ...C.cabbageOuter);
      setPixel(buf, 12, 10, ...C.cabbageOuter);
      // 中间叶子聚拢
      fillRect(buf, 6, 8, 9, 11, ...C.cabbageMid);
      setPixel(buf, 7, 7, ...C.cabbageInner);
      setPixel(buf, 8, 7, ...C.cabbageInner);
    } else if (s === 5) {
      // 小球形成
      drawVStem(buf, 7, 6, 15, C.stemDark);
      drawVStem(buf, 8, 6, 15, C.stemDark);
      // 外包叶
      fillRect(buf, 4, 8, 11, 13, ...C.cabbageOuter);
      fillRect(buf, 3, 9, 12, 12, ...C.cabbageOuter);
      setPixel(buf, 3, 10, ...C.darkGreen);
      setPixel(buf, 12, 10, ...C.darkGreen);
      // 球体
      fillRect(buf, 5, 7, 10, 12, ...C.cabbageMid);
      fillRect(buf, 6, 6, 9, 11, ...C.cabbageInner);
      setPixel(buf, 7, 6, ...C.cabbageCore);
      setPixel(buf, 8, 6, ...C.cabbageCore);
    } else if (s === 6) {
      // 大球
      drawVStem(buf, 7, 14, 15, C.stemDark);
      drawVStem(buf, 8, 14, 15, C.stemDark);
      // 外包叶
      fillRect(buf, 3, 8, 12, 14, ...C.cabbageOuter);
      fillRect(buf, 2, 9, 13, 13, ...C.cabbageOuter);
      setPixel(buf, 2, 10, ...C.darkGreen);
      setPixel(buf, 13, 10, ...C.darkGreen);
      // 球
      fillRect(buf, 4, 7, 11, 13, ...C.cabbageMid);
      fillRect(buf, 5, 6, 10, 12, ...C.cabbageInner);
      fillRect(buf, 6, 7, 9, 11, ...C.cabbageCore);
      // 叶脉
      setPixel(buf, 4, 10, ...C.cabbageVein);
      setPixel(buf, 11, 10, ...C.cabbageVein);
      // 顶叶
      setPixel(buf, 7, 5, ...C.cabbageMid);
      setPixel(buf, 8, 5, ...C.cabbageMid);
    } else if (s === 7) {
      // 完全成熟大白菜
      drawVStem(buf, 7, 14, 15, C.stemDark);
      drawVStem(buf, 8, 14, 15, C.stemDark);
      // 外包叶（大）
      fillRect(buf, 2, 7, 13, 14, ...C.cabbageOuter);
      fillRect(buf, 1, 8, 14, 13, ...C.cabbageOuter);
      setPixel(buf, 1, 9, ...C.darkGreen);
      setPixel(buf, 14, 9, ...C.darkGreen);
      // 中层
      fillRect(buf, 3, 6, 12, 13, ...C.cabbageMid);
      fillRect(buf, 4, 5, 11, 12, ...C.cabbageMid);
      // 内芯
      fillRect(buf, 5, 6, 10, 11, ...C.cabbageInner);
      fillRect(buf, 6, 5, 9, 10, ...C.cabbageInner);
      // 核心
      fillRect(buf, 6, 7, 9, 10, ...C.cabbageCore);
      setPixel(buf, 7, 6, ...C.cabbageCore);
      setPixel(buf, 8, 6, ...C.cabbageCore);
      // 叶脉
      setPixel(buf, 3, 9, ...C.cabbageVein);
      setPixel(buf, 3, 10, ...C.cabbageVein);
      setPixel(buf, 12, 9, ...C.cabbageVein);
      setPixel(buf, 12, 10, ...C.cabbageVein);
      setPixel(buf, 5, 7, ...C.cabbageVein);
      setPixel(buf, 10, 7, ...C.cabbageVein);
      // 顶部露出的叶尖
      setPixel(buf, 7, 4, ...C.cabbageOuter);
      setPixel(buf, 8, 4, ...C.cabbageOuter);
      setPixel(buf, 6, 5, ...C.cabbageMid);
      setPixel(buf, 9, 5, ...C.cabbageMid);
    }
  });
  console.log('  白菜生长阶段 ✓');
}

// ===================== 番茄生长阶段 =====================

async function generateTomatoStages() {
  await genStages('tomato', 7, (buf, s) => {
    if (s === 0) {
      // 子叶
      drawVStem(buf, 7, 13, 15, C.stem);
      setPixel(buf, 6, 12, ...C.brightGreen);
      setPixel(buf, 8, 12, ...C.brightGreen);
    } else if (s === 1) {
      drawVStem(buf, 7, 11, 15, C.stem);
      drawVStem(buf, 8, 12, 15, C.stemDark);
      setPixel(buf, 6, 11, ...C.brightGreen);
      setPixel(buf, 9, 11, ...C.green);
      setPixel(buf, 7, 10, ...C.green);
      setPixel(buf, 5, 12, ...C.brightGreen);
      setPixel(buf, 10, 12, ...C.green);
    } else if (s === 2) {
      // 稍高，多叶
      drawVStem(buf, 7, 8, 15, C.stem);
      drawVStem(buf, 8, 9, 15, C.stemDark);
      // 叶对
      setPixel(buf, 5, 10, ...C.brightGreen);
      setPixel(buf, 4, 11, ...C.green);
      setPixel(buf, 10, 10, ...C.brightGreen);
      setPixel(buf, 11, 11, ...C.green);
      setPixel(buf, 6, 8, ...C.brightGreen);
      setPixel(buf, 9, 8, ...C.green);
      setPixel(buf, 7, 7, ...C.brightGreen);
      setPixel(buf, 8, 7, ...C.green);
    } else if (s === 3) {
      // 茂盛
      drawVStem(buf, 7, 6, 15, C.stem);
      drawVStem(buf, 8, 6, 15, C.stemDark);
      // 分支
      setPixel(buf, 6, 7, ...C.stem);
      setPixel(buf, 9, 8, ...C.stem);
      // 叶簇
      fillRect(buf, 4, 9, 5, 10, ...C.green);
      fillRect(buf, 10, 9, 11, 10, ...C.green);
      setPixel(buf, 3, 10, ...C.brightGreen);
      setPixel(buf, 12, 10, ...C.brightGreen);
      fillRect(buf, 5, 6, 6, 7, ...C.brightGreen);
      fillRect(buf, 9, 7, 10, 8, ...C.brightGreen);
      setPixel(buf, 7, 5, ...C.green);
      setPixel(buf, 8, 5, ...C.green);
    } else if (s === 4) {
      // 开花前
      drawVStem(buf, 7, 4, 15, C.stem);
      drawVStem(buf, 8, 5, 15, C.stemDark);
      setPixel(buf, 6, 6, ...C.stem);
      setPixel(buf, 5, 7, ...C.stem);
      setPixel(buf, 9, 7, ...C.stem);
      setPixel(buf, 10, 8, ...C.stem);
      // 密叶
      fillRect(buf, 3, 8, 5, 11, ...C.green);
      fillRect(buf, 10, 8, 12, 11, ...C.green);
      setPixel(buf, 2, 9, ...C.brightGreen);
      setPixel(buf, 13, 9, ...C.brightGreen);
      fillRect(buf, 5, 5, 6, 7, ...C.brightGreen);
      fillRect(buf, 9, 6, 10, 8, ...C.brightGreen);
      setPixel(buf, 7, 3, ...C.green);
      setPixel(buf, 8, 3, ...C.brightGreen);
    } else if (s === 5) {
      // 开花
      drawVStem(buf, 7, 3, 15, C.stem);
      drawVStem(buf, 8, 4, 15, C.stemDark);
      setPixel(buf, 6, 5, ...C.stem);
      setPixel(buf, 9, 6, ...C.stem);
      fillRect(buf, 3, 7, 5, 11, ...C.green);
      fillRect(buf, 10, 7, 12, 11, ...C.green);
      fillRect(buf, 5, 4, 6, 6, ...C.brightGreen);
      fillRect(buf, 9, 5, 10, 7, ...C.brightGreen);
      setPixel(buf, 7, 2, ...C.green);
      setPixel(buf, 8, 2, ...C.brightGreen);
      // 黄色小花
      setPixel(buf, 4, 7, ...C.flowerYellow);
      setPixel(buf, 11, 8, ...C.flowerYellow);
      setPixel(buf, 6, 4, ...C.flowerYellow);
    } else if (s === 6) {
      // 青果
      drawVStem(buf, 7, 2, 15, C.stem);
      drawVStem(buf, 8, 3, 15, C.stemDark);
      setPixel(buf, 6, 4, ...C.stem);
      setPixel(buf, 9, 5, ...C.stem);
      fillRect(buf, 3, 6, 5, 11, ...C.green);
      fillRect(buf, 10, 6, 12, 11, ...C.green);
      fillRect(buf, 5, 3, 6, 5, ...C.brightGreen);
      fillRect(buf, 9, 4, 10, 6, ...C.brightGreen);
      setPixel(buf, 7, 1, ...C.green);
      setPixel(buf, 8, 1, ...C.brightGreen);
      // 青绿色果实
      fillRect(buf, 3, 11, 4, 13, ...C.tomatoGreen);
      setPixel(buf, 3, 10, ...C.stem);
      fillRect(buf, 11, 10, 12, 12, ...C.tomatoGreen);
      setPixel(buf, 12, 9, ...C.stem);
    } else if (s === 7) {
      // 红色成熟果实
      drawVStem(buf, 7, 2, 15, C.stem);
      drawVStem(buf, 8, 3, 15, C.stemDark);
      setPixel(buf, 6, 4, ...C.stem);
      setPixel(buf, 9, 5, ...C.stem);
      fillRect(buf, 3, 6, 5, 11, ...C.green);
      fillRect(buf, 10, 6, 12, 11, ...C.green);
      fillRect(buf, 5, 3, 6, 5, ...C.brightGreen);
      fillRect(buf, 9, 4, 10, 6, ...C.brightGreen);
      setPixel(buf, 7, 1, ...C.green);
      setPixel(buf, 8, 1, ...C.brightGreen);
      // 红色番茄果 (左下)
      fillRect(buf, 2, 11, 4, 13, ...C.red);
      setPixel(buf, 3, 10, ...C.brightRed);
      setPixel(buf, 2, 13, ...C.darkRed);
      setPixel(buf, 4, 13, ...C.darkRed);
      setPixel(buf, 3, 14, ...C.darkRed);
      setPixel(buf, 2, 10, ...C.stem); // 蒂
      // 红色番茄果 (右侧)
      fillRect(buf, 11, 9, 13, 11, ...C.red);
      setPixel(buf, 12, 8, ...C.brightRed);
      setPixel(buf, 11, 11, ...C.darkRed);
      setPixel(buf, 13, 11, ...C.darkRed);
      setPixel(buf, 13, 8, ...C.stem); // 蒂
    }
  });
  console.log('  番茄生长阶段 ✓');
}

// ===================== 玉米生长阶段 =====================

async function generateCornStages() {
  await genStages('corn', 7, (buf, s) => {
    if (s === 0) {
      drawVStem(buf, 7, 13, 15, C.stem);
      setPixel(buf, 6, 12, ...C.brightGreen);
      setPixel(buf, 8, 12, ...C.green);
    } else if (s === 1) {
      drawVStem(buf, 7, 11, 15, C.stem);
      drawVStem(buf, 8, 12, 15, C.stemDark);
      // 两片窄长叶
      setPixel(buf, 6, 10, ...C.brightGreen);
      setPixel(buf, 5, 11, ...C.green);
      setPixel(buf, 9, 10, ...C.brightGreen);
      setPixel(buf, 10, 11, ...C.green);
      setPixel(buf, 7, 10, ...C.brightGreen);
    } else if (s === 2) {
      // 长高，叶片向外
      drawVStem(buf, 7, 8, 15, C.stem);
      drawVStem(buf, 8, 8, 15, C.stemDark);
      // 叶对
      setPixel(buf, 5, 9, ...C.brightGreen);
      setPixel(buf, 4, 10, ...C.green);
      setPixel(buf, 3, 11, ...C.green);
      setPixel(buf, 10, 9, ...C.brightGreen);
      setPixel(buf, 11, 10, ...C.green);
      setPixel(buf, 12, 11, ...C.green);
      setPixel(buf, 6, 8, ...C.brightGreen);
      setPixel(buf, 9, 8, ...C.brightGreen);
    } else if (s === 3) {
      drawVStem(buf, 7, 5, 15, C.stem);
      drawVStem(buf, 8, 5, 15, C.stemDark);
      // 更多叶子
      setPixel(buf, 5, 7, ...C.brightGreen);
      setPixel(buf, 4, 8, ...C.green);
      setPixel(buf, 3, 9, ...C.green);
      setPixel(buf, 10, 7, ...C.brightGreen);
      setPixel(buf, 11, 8, ...C.green);
      setPixel(buf, 12, 9, ...C.green);
      setPixel(buf, 6, 5, ...C.brightGreen);
      setPixel(buf, 9, 5, ...C.green);
      setPixel(buf, 5, 11, ...C.green);
      setPixel(buf, 4, 12, ...C.green);
      setPixel(buf, 10, 11, ...C.green);
      setPixel(buf, 11, 12, ...C.green);
    } else if (s === 4) {
      drawVStem(buf, 7, 3, 15, C.stem);
      drawVStem(buf, 8, 3, 15, C.stemDark);
      // 长叶片
      for (let i = 0; i < 3; i++) {
        const y = 5 + i * 4;
        setPixel(buf, 5, y, ...C.brightGreen);
        setPixel(buf, 4, y+1, ...C.green);
        setPixel(buf, 3, y+2, ...C.green);
        setPixel(buf, 10, y, ...C.brightGreen);
        setPixel(buf, 11, y+1, ...C.green);
        setPixel(buf, 12, y+2, ...C.green);
      }
      setPixel(buf, 7, 2, ...C.brightGreen);
      setPixel(buf, 8, 2, ...C.green);
    } else if (s === 5) {
      drawVStem(buf, 7, 2, 15, C.stem);
      drawVStem(buf, 8, 2, 15, C.stemDark);
      // 叶子
      for (let i = 0; i < 3; i++) {
        const y = 4 + i * 4;
        setPixel(buf, 5, y, ...C.brightGreen);
        setPixel(buf, 4, y+1, ...C.green);
        setPixel(buf, 3, y+2, ...C.green);
        setPixel(buf, 10, y, ...C.brightGreen);
        setPixel(buf, 11, y+1, ...C.green);
        setPixel(buf, 12, y+2, ...C.green);
      }
      // 顶部流苏开始
      setPixel(buf, 7, 0, ...C.cornTassel);
      setPixel(buf, 6, 1, ...C.cornTassel);
      setPixel(buf, 9, 1, ...C.cornTassel);
    } else if (s === 6) {
      drawVStem(buf, 7, 2, 15, C.stem);
      drawVStem(buf, 8, 2, 15, C.stemDark);
      // 叶子
      for (let i = 0; i < 3; i++) {
        const y = 4 + i * 4;
        setPixel(buf, 5, y, ...C.brightGreen);
        setPixel(buf, 4, y+1, ...C.green);
        setPixel(buf, 3, y+2, ...C.green);
        setPixel(buf, 10, y, ...C.brightGreen);
        setPixel(buf, 11, y+1, ...C.green);
        setPixel(buf, 12, y+2, ...C.green);
      }
      // 流苏
      setPixel(buf, 7, 0, ...C.cornTassel);
      setPixel(buf, 6, 1, ...C.cornTassel);
      setPixel(buf, 9, 1, ...C.cornTassel);
      setPixel(buf, 8, 0, ...C.cornTassel);
      // 玉米棒开始（右侧）
      setPixel(buf, 10, 6, ...C.cornHusk);
      fillRect(buf, 10, 7, 11, 9, ...C.cornYellow);
      setPixel(buf, 10, 10, ...C.cornHusk);
      // 缨丝
      setPixel(buf, 11, 5, ...C.cornSilk);
      setPixel(buf, 12, 5, ...C.cornSilk);
    } else if (s === 7) {
      drawVStem(buf, 7, 2, 15, C.stem);
      drawVStem(buf, 8, 2, 15, C.stemDark);
      // 叶子
      for (let i = 0; i < 3; i++) {
        const y = 4 + i * 4;
        setPixel(buf, 5, y, ...C.brightGreen);
        setPixel(buf, 4, y+1, ...C.green);
        setPixel(buf, 3, y+2, ...C.green);
        setPixel(buf, 10, y+2, ...C.brightGreen);
        setPixel(buf, 11, y+3, ...C.green);
      }
      // 流苏（大）
      setPixel(buf, 7, 0, ...C.cornTassel);
      setPixel(buf, 8, 0, ...C.cornTassel);
      setPixel(buf, 6, 1, ...C.cornTassel);
      setPixel(buf, 9, 1, ...C.cornTassel);
      setPixel(buf, 5, 0, ...C.cornTassel);
      setPixel(buf, 10, 0, ...C.cornTassel);
      // 右侧大玉米棒
      setPixel(buf, 10, 5, ...C.cornHusk);
      setPixel(buf, 11, 5, ...C.cornHusk);
      fillRect(buf, 10, 6, 11, 9, ...C.cornYellow);
      fillRect(buf, 12, 6, 12, 8, ...C.cornLight);
      setPixel(buf, 10, 10, ...C.cornHusk);
      setPixel(buf, 11, 10, ...C.cornHusk);
      // 缨丝
      setPixel(buf, 12, 4, ...C.cornSilk);
      setPixel(buf, 13, 4, ...C.cornSilk);
      setPixel(buf, 13, 3, ...C.cornSilk);
      // 左侧小棒
      setPixel(buf, 5, 8, ...C.cornHusk);
      fillRect(buf, 4, 9, 5, 11, ...C.cornYellow);
      setPixel(buf, 5, 12, ...C.cornHusk);
      setPixel(buf, 4, 7, ...C.cornSilk);
    }
  });
  console.log('  玉米生长阶段 ✓');
}

// ===================== 生菜生长阶段（散开莲座状） =====================

async function generateLettuceStages() {
  await genStages('lettuce', 7, (buf, s) => {
    if (s === 0) {
      drawVStem(buf, 7, 13, 15, C.stem);
      setPixel(buf, 6, 13, ...C.lettuceOuter);
      setPixel(buf, 8, 13, ...C.lettuceOuter);
    } else if (s === 1) {
      drawVStem(buf, 7, 12, 15, C.stem);
      setPixel(buf, 6, 12, ...C.lettuceMid);
      setPixel(buf, 8, 12, ...C.lettuceMid);
      setPixel(buf, 5, 13, ...C.lettuceOuter);
      setPixel(buf, 9, 13, ...C.lettuceOuter);
      setPixel(buf, 7, 11, ...C.lettuceOuter);
    } else if (s === 2) {
      // 矮莲座开始
      drawVStem(buf, 7, 11, 15, C.stem);
      // 几片平展的叶子
      fillRect(buf, 5, 12, 10, 13, ...C.lettuceOuter);
      setPixel(buf, 4, 12, ...C.lettuceEdge);
      setPixel(buf, 11, 12, ...C.lettuceEdge);
      fillRect(buf, 6, 11, 9, 12, ...C.lettuceMid);
      setPixel(buf, 7, 10, ...C.lettuceInner);
      setPixel(buf, 8, 10, ...C.lettuceInner);
    } else if (s === 3) {
      drawVStem(buf, 7, 10, 15, C.stemDark);
      // 更多叶片
      fillRect(buf, 4, 11, 11, 14, ...C.lettuceOuter);
      fillRect(buf, 3, 12, 12, 13, ...C.lettuceOuter);
      setPixel(buf, 3, 11, ...C.lettuceEdge);
      setPixel(buf, 12, 11, ...C.lettuceEdge);
      fillRect(buf, 5, 10, 10, 13, ...C.lettuceMid);
      fillRect(buf, 6, 9, 9, 12, ...C.lettuceInner);
      setPixel(buf, 7, 9, ...C.lettuceRuffle);
      setPixel(buf, 8, 9, ...C.lettuceRuffle);
    } else if (s === 4) {
      drawVStem(buf, 7, 9, 15, C.stemDark);
      // 宽莲座
      fillRect(buf, 3, 10, 12, 14, ...C.lettuceOuter);
      fillRect(buf, 2, 11, 13, 13, ...C.lettuceOuter);
      setPixel(buf, 2, 12, ...C.lettuceEdge);
      setPixel(buf, 13, 12, ...C.lettuceEdge);
      fillRect(buf, 4, 9, 11, 13, ...C.lettuceMid);
      fillRect(buf, 5, 8, 10, 12, ...C.lettuceInner);
      // 波浪边缘
      setPixel(buf, 3, 10, ...C.lettuceRuffle);
      setPixel(buf, 12, 10, ...C.lettuceRuffle);
      setPixel(buf, 7, 8, ...C.lettuceRuffle);
      setPixel(buf, 8, 8, ...C.lettuceRuffle);
    } else if (s === 5) {
      drawVStem(buf, 7, 8, 15, C.stemDark);
      fillRect(buf, 2, 9, 13, 14, ...C.lettuceOuter);
      fillRect(buf, 1, 10, 14, 13, ...C.lettuceOuter);
      setPixel(buf, 1, 11, ...C.lettuceEdge);
      setPixel(buf, 14, 11, ...C.lettuceEdge);
      fillRect(buf, 3, 8, 12, 13, ...C.lettuceMid);
      fillRect(buf, 5, 7, 10, 12, ...C.lettuceInner);
      fillRect(buf, 6, 7, 9, 10, ...C.lettuceRuffle);
      // 边缘波浪
      setPixel(buf, 2, 9, ...C.lettuceRuffle);
      setPixel(buf, 13, 9, ...C.lettuceRuffle);
      setPixel(buf, 7, 6, ...C.lettuceOuter);
      setPixel(buf, 8, 6, ...C.lettuceOuter);
    } else if (s === 6) {
      // 大莲座
      fillRect(buf, 2, 8, 13, 14, ...C.lettuceOuter);
      fillRect(buf, 1, 9, 14, 13, ...C.lettuceOuter);
      setPixel(buf, 0, 10, ...C.lettuceEdge);
      setPixel(buf, 15, 10, ...C.lettuceEdge);
      setPixel(buf, 0, 11, ...C.lettuceEdge);
      setPixel(buf, 15, 11, ...C.lettuceEdge);
      fillRect(buf, 3, 7, 12, 13, ...C.lettuceMid);
      fillRect(buf, 4, 6, 11, 12, ...C.lettuceInner);
      fillRect(buf, 6, 6, 9, 10, ...C.lettuceRuffle);
      // 向上展开的叶尖
      setPixel(buf, 4, 7, ...C.lettuceRuffle);
      setPixel(buf, 11, 7, ...C.lettuceRuffle);
      setPixel(buf, 7, 5, ...C.lettuceMid);
      setPixel(buf, 8, 5, ...C.lettuceMid);
    } else if (s === 7) {
      // 完全成熟的大莲座生菜
      fillRect(buf, 1, 7, 14, 14, ...C.lettuceOuter);
      fillRect(buf, 0, 8, 15, 13, ...C.lettuceOuter);
      setPixel(buf, 0, 9, ...C.lettuceEdge);
      setPixel(buf, 15, 9, ...C.lettuceEdge);
      setPixel(buf, 0, 10, ...C.lettuceEdge);
      setPixel(buf, 15, 10, ...C.lettuceEdge);
      setPixel(buf, 0, 11, ...C.lettuceEdge);
      setPixel(buf, 15, 11, ...C.lettuceEdge);
      fillRect(buf, 2, 6, 13, 13, ...C.lettuceMid);
      fillRect(buf, 4, 5, 11, 12, ...C.lettuceInner);
      fillRect(buf, 5, 5, 10, 10, ...C.lettuceRuffle);
      // 波浪褶皱高光
      setPixel(buf, 2, 7, ...C.lettuceRuffle);
      setPixel(buf, 13, 7, ...C.lettuceRuffle);
      setPixel(buf, 3, 8, ...C.lettuceRuffle);
      setPixel(buf, 12, 8, ...C.lettuceRuffle);
      // 向上展开叶尖
      setPixel(buf, 5, 5, ...C.lettuceMid);
      setPixel(buf, 10, 5, ...C.lettuceMid);
      setPixel(buf, 7, 4, ...C.lettuceOuter);
      setPixel(buf, 8, 4, ...C.lettuceOuter);
      setPixel(buf, 6, 4, ...C.lettuceEdge);
      setPixel(buf, 9, 4, ...C.lettuceEdge);
      // 中心可见
      fillRect(buf, 6, 7, 9, 9, ...C.lettuceInner);
      setPixel(buf, 7, 7, 220, 245, 170);
      setPixel(buf, 8, 7, 220, 245, 170);
    }
  });
  console.log('  生菜生长阶段 ✓');
}

// ===================== 萝卜生长阶段 =====================

async function generateDaikonStages() {
  await genStages('daikon', 7, (buf, s) => {
    if (s === 0) {
      drawVStem(buf, 7, 13, 15, C.stem);
      setPixel(buf, 6, 13, ...C.brightGreen);
      setPixel(buf, 8, 13, ...C.brightGreen);
    } else if (s === 1) {
      drawVStem(buf, 7, 11, 15, C.stem);
      drawVStem(buf, 8, 12, 15, C.stemDark);
      setPixel(buf, 6, 11, ...C.daikonGreen);
      setPixel(buf, 9, 11, ...C.daikonGreen);
      setPixel(buf, 5, 12, ...C.daikonLeaf);
      setPixel(buf, 10, 12, ...C.daikonLeaf);
      setPixel(buf, 7, 10, ...C.daikonGreen);
    } else if (s === 2) {
      drawVStem(buf, 7, 9, 15, C.stem);
      drawVStem(buf, 8, 9, 15, C.stemDark);
      // 羽状叶片
      setPixel(buf, 5, 9, ...C.daikonGreen);
      setPixel(buf, 4, 10, ...C.daikonLeaf);
      setPixel(buf, 3, 11, ...C.daikonLeaf);
      setPixel(buf, 10, 9, ...C.daikonGreen);
      setPixel(buf, 11, 10, ...C.daikonLeaf);
      setPixel(buf, 12, 11, ...C.daikonLeaf);
      setPixel(buf, 6, 8, ...C.daikonGreen);
      setPixel(buf, 9, 8, ...C.daikonGreen);
    } else if (s === 3) {
      drawVStem(buf, 7, 7, 15, C.stem);
      drawVStem(buf, 8, 7, 15, C.stemDark);
      // 更多羽叶
      setPixel(buf, 5, 8, ...C.daikonGreen);
      setPixel(buf, 4, 9, ...C.daikonLeaf);
      setPixel(buf, 3, 10, ...C.daikonLeaf);
      setPixel(buf, 10, 8, ...C.daikonGreen);
      setPixel(buf, 11, 9, ...C.daikonLeaf);
      setPixel(buf, 12, 10, ...C.daikonLeaf);
      setPixel(buf, 6, 7, ...C.brightGreen);
      setPixel(buf, 9, 7, ...C.brightGreen);
      setPixel(buf, 7, 6, ...C.daikonGreen);
      setPixel(buf, 8, 6, ...C.daikonGreen);
    } else if (s === 4) {
      drawVStem(buf, 7, 5, 15, C.stem);
      drawVStem(buf, 8, 5, 15, C.stemDark);
      // 茂盛叶片
      for (let i = 0; i < 2; i++) {
        const y = 6 + i * 4;
        setPixel(buf, 5, y, ...C.daikonGreen);
        setPixel(buf, 4, y+1, ...C.daikonLeaf);
        setPixel(buf, 3, y+2, ...C.daikonLeaf);
        setPixel(buf, 10, y, ...C.daikonGreen);
        setPixel(buf, 11, y+1, ...C.daikonLeaf);
        setPixel(buf, 12, y+2, ...C.daikonLeaf);
      }
      setPixel(buf, 7, 4, ...C.daikonGreen);
      setPixel(buf, 8, 4, ...C.daikonGreen);
      setPixel(buf, 6, 5, ...C.brightGreen);
      setPixel(buf, 9, 5, ...C.brightGreen);
    } else if (s === 5) {
      drawVStem(buf, 7, 4, 15, C.stem);
      drawVStem(buf, 8, 4, 15, C.stemDark);
      // 大羽叶
      for (let i = 0; i < 2; i++) {
        const y = 5 + i * 4;
        setPixel(buf, 5, y, ...C.daikonGreen);
        setPixel(buf, 4, y+1, ...C.daikonLeaf);
        setPixel(buf, 3, y+2, ...C.daikonLeaf);
        setPixel(buf, 2, y+3, ...C.daikonLeaf);
        setPixel(buf, 10, y, ...C.daikonGreen);
        setPixel(buf, 11, y+1, ...C.daikonLeaf);
        setPixel(buf, 12, y+2, ...C.daikonLeaf);
        setPixel(buf, 13, y+3, ...C.daikonLeaf);
      }
      setPixel(buf, 7, 3, ...C.daikonGreen);
      setPixel(buf, 8, 3, ...C.daikonGreen);
      // 白萝卜顶微露
      setPixel(buf, 7, 15, ...C.daikonWhite);
      setPixel(buf, 8, 15, ...C.daikonWhite);
    } else if (s === 6) {
      drawVStem(buf, 7, 3, 14, C.stem);
      drawVStem(buf, 8, 3, 14, C.stemDark);
      // 茂盛羽叶
      for (let i = 0; i < 2; i++) {
        const y = 4 + i * 4;
        setPixel(buf, 5, y, ...C.daikonGreen);
        setPixel(buf, 4, y+1, ...C.daikonLeaf);
        setPixel(buf, 3, y+2, ...C.daikonLeaf);
        setPixel(buf, 2, y+3, ...C.daikonLeaf);
        setPixel(buf, 10, y, ...C.daikonGreen);
        setPixel(buf, 11, y+1, ...C.daikonLeaf);
        setPixel(buf, 12, y+2, ...C.daikonLeaf);
        setPixel(buf, 13, y+3, ...C.daikonLeaf);
      }
      setPixel(buf, 7, 2, ...C.daikonGreen);
      setPixel(buf, 8, 2, ...C.daikonGreen);
      setPixel(buf, 6, 3, ...C.brightGreen);
      setPixel(buf, 9, 3, ...C.brightGreen);
      // 白萝卜露出
      fillRect(buf, 7, 14, 8, 15, ...C.daikonWhite);
      setPixel(buf, 7, 13, ...C.daikonCream);
      setPixel(buf, 8, 13, ...C.daikonCream);
    } else if (s === 7) {
      drawVStem(buf, 7, 2, 13, C.stem);
      drawVStem(buf, 8, 2, 13, C.stemDark);
      // 很大的羽叶
      for (let i = 0; i < 3; i++) {
        const y = 3 + i * 3;
        setPixel(buf, 5, y, ...C.daikonGreen);
        setPixel(buf, 4, y+1, ...C.daikonLeaf);
        setPixel(buf, 3, y+2, ...C.daikonLeaf);
        setPixel(buf, 2, y+2, ...C.daikonLeaf);
        setPixel(buf, 10, y, ...C.daikonGreen);
        setPixel(buf, 11, y+1, ...C.daikonLeaf);
        setPixel(buf, 12, y+2, ...C.daikonLeaf);
        setPixel(buf, 13, y+2, ...C.daikonLeaf);
      }
      setPixel(buf, 7, 1, ...C.daikonGreen);
      setPixel(buf, 8, 1, ...C.daikonGreen);
      setPixel(buf, 6, 2, ...C.brightGreen);
      setPixel(buf, 9, 2, ...C.brightGreen);
      // 白萝卜明显露出
      fillRect(buf, 6, 13, 9, 15, ...C.daikonWhite);
      fillRect(buf, 7, 12, 8, 15, ...C.daikonWhite);
      setPixel(buf, 7, 12, ...C.daikonCream);
      setPixel(buf, 8, 12, ...C.daikonCream);
      // 根尖
      setPixel(buf, 7, 15, ...C.daikonCream);
    }
  });
  console.log('  萝卜生长阶段 ✓');
}

// ===================== 韭菜生长阶段（密集叶片） =====================

async function generateChiveStages() {
  await genStages('chinese_chives', 3, (buf, s) => {
    const blades = 3 + s * 2; // 3, 5, 7, 9
    const maxH = 4 + s * 3;   // 4, 7, 10, 13
    for (let i = 0; i < blades; i++) {
      const x = 3 + ((10 / blades) * i | 0);
      const h = maxH - (i % 2) * 2; // 高度略有参差
      const top = 16 - h;
      const color = i % 3 === 0 ? C.chiveGreen : (i % 3 === 1 ? C.chiveBright : C.brightGreen);
      for (let y = top; y <= 15; y++) {
        setPixel(buf, x, y, ...color);
      }
      // 叶尖微弯
      if (h >= 8) {
        const tipDir = i % 2 === 0 ? -1 : 1;
        setPixel(buf, x + tipDir, top - 1, ...color);
      }
    }
    // 成熟时有花苞
    if (s === 3) {
      setPixel(buf, 4, 2, ...C.chiveFlower);
      setPixel(buf, 7, 1, ...C.chiveFlower);
      setPixel(buf, 10, 2, ...C.chiveFlower);
      setPixel(buf, 8, 0, ...C.chiveFlower);
    }
  });
  console.log('  韭菜生长阶段 ✓');
}

// ===================== 主函数 =====================

async function main() {
  console.log('田园生活模组 —— 纹理重制 v2\n');

  await generateCabbageItem();
  await generateLettuceItem();
  await generateCabbageStages();
  await generateTomatoStages();
  await generateCornStages();
  await generateLettuceStages();
  await generateDaikonStages();
  await generateChiveStages();

  console.log('\n纹理重制完成！');
}

main().catch(err => { console.error('Error:', err); process.exit(1); });
