/**
 * 生成料理锅 GUI 背景纹理 (256x256 PNG，其中有效区域 176x148)
 *
 * 布局：
 * - 标题区域顶部
 * - 3 个输入槽（左侧）
 * - 进度箭头（中间）
 * - 火焰图标（输入槽下方）
 * - 1 个输出槽（右侧）
 * - 玩家背包区域
 *
 * 额外绘制区域（用于动态渲染）：
 * - (176, 0): 箭头填充动画 24x17
 * - (176, 17): 火焰图标 14x14
 */
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const W = 256, H = 256;
const GUI_W = 176, GUI_H = 148;

const OUTPUT_DIR = path.join(__dirname, 'src/main/resources/assets/pastorallife/textures/gui');

function createImage() {
  return Buffer.alloc(W * H * 4, 0);
}

function setPixel(buf, x, y, r, g, b, a = 255) {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const i = (y * W + x) * 4;
  buf[i] = r; buf[i+1] = g; buf[i+2] = b; buf[i+3] = a;
}

function fillRect(buf, x1, y1, x2, y2, r, g, b, a = 255) {
  for (let y = Math.max(0, y1); y <= Math.min(H-1, y2); y++)
    for (let x = Math.max(0, x1); x <= Math.min(W-1, x2); x++)
      setPixel(buf, x, y, r, g, b, a);
}

// 绘制 MC 风格的 3D 边框（浅色外框 + 深色内边）
function drawBorder(buf, x1, y1, x2, y2) {
  // 外框 - 浅色
  for (let x = x1; x <= x2; x++) {
    setPixel(buf, x, y1, 255, 255, 255);   // 顶边 白
    setPixel(buf, x, y2, 85, 85, 85);      // 底边 暗灰
  }
  for (let y = y1; y <= y2; y++) {
    setPixel(buf, x1, y, 255, 255, 255);   // 左边 白
    setPixel(buf, x2, y, 85, 85, 85);      // 右边 暗灰
  }
}

// 绘制 MC 风格的内凹槽位（深色边框 + 黑色底部）
function drawSlot(buf, x, y, w = 18, h = 18) {
  // 黑色背景
  fillRect(buf, x, y, x + w - 1, y + h - 1, 0, 0, 0);
  // 内凹边框：上+左 深色，下+右 亮色
  for (let i = x; i < x + w; i++) {
    setPixel(buf, i, y, 55, 55, 55);           // 上边暗
    setPixel(buf, i, y + h - 1, 255, 255, 255); // 下边白
  }
  for (let j = y; j < y + h; j++) {
    setPixel(buf, x, j, 55, 55, 55);           // 左边暗
    setPixel(buf, x + w - 1, j, 255, 255, 255); // 右边白
  }
  // 内部区域 - 深灰
  fillRect(buf, x + 1, y + 1, x + w - 2, y + h - 2, 139, 139, 139);
}

// 绘制大号输出槽（26x26）
function drawOutputSlot(buf, x, y) {
  const w = 26, h = 26;
  fillRect(buf, x, y, x + w - 1, y + h - 1, 0, 0, 0);
  for (let i = x; i < x + w; i++) {
    setPixel(buf, i, y, 55, 55, 55);
    setPixel(buf, i, y + h - 1, 255, 255, 255);
  }
  for (let j = y; j < y + h; j++) {
    setPixel(buf, x, j, 55, 55, 55);
    setPixel(buf, x + w - 1, j, 255, 255, 255);
  }
  fillRect(buf, x + 1, y + 1, x + w - 2, y + h - 2, 139, 139, 139);
}

// 绘制空心箭头轮廓（向右的箭头，24x17）
function drawArrowOutline(buf, ox, oy) {
  // 箭头主体（矩形部分）高 7px, 宽 16px, 从 y=5 到 y=11
  const arrowColor = [180, 180, 180]; // 浅灰色（空状态）
  
  // 矩形尾部
  for (let y = oy + 5; y <= oy + 11; y++) {
    for (let x = ox; x <= ox + 15; x++) {
      setPixel(buf, x, y, ...arrowColor);
    }
  }
  // 箭头三角部分
  for (let row = 0; row < 17; row++) {
    const center = 8;
    const dist = Math.abs(row - center);
    const tipX = ox + 23 - dist;
    for (let x = ox + 16; x <= tipX; x++) {
      setPixel(buf, x, oy + row, ...arrowColor);
    }
  }
}

// 绘制填充的箭头（烹饪进度，白色）
function drawArrowFilled(buf, ox, oy) {
  const arrowColor = [255, 255, 255];
  // 同上但用白色
  for (let y = oy + 5; y <= oy + 11; y++) {
    for (let x = ox; x <= ox + 15; x++) {
      setPixel(buf, x, y, ...arrowColor);
    }
  }
  for (let row = 0; row < 17; row++) {
    const center = 8;
    const dist = Math.abs(row - center);
    const tipX = ox + 23 - dist;
    for (let x = ox + 16; x <= tipX; x++) {
      setPixel(buf, x, oy + row, ...arrowColor);
    }
  }
}

// 绘制火焰图标 14x14
function drawFlame(buf, ox, oy) {
  // 简化火焰形状
  const flame = [
    "......xx......",
    ".....xxxx.....",
    "....xxxxxx....",
    "...xxxxxxxx...",
    "..xxxxxxxxxx..",
    ".xxxxxxxxxxxx.",
    ".xxxxxxxxxxxx.",
    "xxxxxxxxxxxxxx",
    "xxxxxxxxxxxxxx",
    "xxxxxxxxxxxxxx",
    ".xxxxxxxxxxxx.",
    ".xxxxxxxxxxxx.",
    "..xxxxxxxxxx..",
    "...xxxxxxxx...",
  ];
  for (let y = 0; y < 14; y++) {
    for (let x = 0; x < 14; x++) {
      if (flame[y][x] === 'x') {
        // 火焰渐变：上方橙色 → 下方黄色
        const t = y / 13;
        const r = Math.round(255 * (1 - t * 0.2));
        const g = Math.round(100 + 155 * t);
        const b = 0;
        setPixel(buf, ox + x, oy + y, r, g, b);
      }
    }
  }
}

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const buf = createImage();

  // 1) GUI 背景底色（MC 标准灰色 198, 198, 198）
  fillRect(buf, 0, 0, GUI_W - 1, GUI_H - 1, 198, 198, 198);

  // 2) 外边框
  drawBorder(buf, 0, 0, GUI_W - 1, GUI_H - 1);

  // 3) 标题区域分割线（y=14 处）
  for (let x = 1; x < GUI_W - 1; x++) {
    setPixel(buf, x, 14, 85, 85, 85);
  }

  // 4) 输入槽（3 个，位于 GUI 内，对应 Menu 中的 slot 坐标）
  // Menu 中的坐标是 slot 中心偏移 -1，所以 slot(33,22) => 绘制在 (32, 21) 起始
  drawSlot(buf, 32, 21);   // 输入槽 0
  drawSlot(buf, 60, 21);   // 输入槽 1
  drawSlot(buf, 88, 21);   // 输入槽 2

  // 5) 输出槽（大号 26x26，slot 中心 (131,35)，绘制起始 (126-4, 30-4) = (122, 26)）
  drawOutputSlot(buf, 122, 26);

  // 6) 箭头轮廓（在输入槽和输出槽之间），位于 (99, 23)
  drawArrowOutline(buf, 99, 23);

  // 7) 火焰图标位置指示（灰色轮廓）—— 在输入槽下方
  // 位于 (61, 40)
  fillRect(buf, 61, 40, 74, 53, 170, 170, 170);

  // 8) 玩家背包区域分割线
  for (let x = 7; x < GUI_W - 7; x++) {
    setPixel(buf, x, 62, 85, 85, 85);
  }

  // 9) 玩家背包槽位（3x9）
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 9; col++) {
      drawSlot(buf, 7 + col * 18, 65 + row * 18);
    }
  }

  // 10) 玩家快捷栏（1x9）
  for (let col = 0; col < 9; col++) {
    drawSlot(buf, 7 + col * 18, 123);
  }

  // ========== 额外的动画纹理（在 176 以后的区域绘制） ==========

  // 11) 填充箭头动画（位于 176, 0，24x17）
  drawArrowFilled(buf, 176, 0);

  // 12) 火焰图标（位于 176, 17，14x14）
  drawFlame(buf, 176, 17);

  // 保存
  await sharp(buf, { raw: { width: W, height: H, channels: 4 } })
    .png()
    .toFile(path.join(OUTPUT_DIR, 'cooking_pot.png'));

  console.log('Generated cooking_pot GUI texture (256x256)');
}

main().catch(console.error);
