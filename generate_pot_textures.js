/**
 * 生成料理锅缺失的纹理：cooking_pot_bottom 和 cooking_pot_inner
 */
const sharp = require('sharp');
const path = require('path');

const BLOCK_DIR = path.join(__dirname, 'src/main/resources/assets/pastorallife/textures/block');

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

async function main() {
  // ===== cooking_pot_bottom: 锅底纹理，深灰色金属 =====
  {
    const buf = createImage();
    // 基础深灰色
    fillRect(buf, 0, 0, 15, 15, 55, 55, 55);
    // 添加一些金属纹理变化
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const noise = ((x * 7 + y * 13) % 11) - 5;
        const r = Math.max(0, Math.min(255, 55 + noise));
        const g = Math.max(0, Math.min(255, 55 + noise));
        const b = Math.max(0, Math.min(255, 58 + noise));
        setPixel(buf, x, y, r, g, b);
      }
    }
    // 中心略亮（火烧痕迹）
    for (let y = 5; y <= 10; y++) {
      for (let x = 5; x <= 10; x++) {
        const dist = Math.abs(x - 7.5) + Math.abs(y - 7.5);
        if (dist < 4) {
          setPixel(buf, x, y, 65, 60, 55);
        }
      }
    }
    await saveImage(buf, path.join(BLOCK_DIR, 'cooking_pot_bottom.png'));
    console.log('Generated cooking_pot_bottom.png');
  }

  // ===== cooking_pot_inner: 锅内壁/底部纹理，深色略带光泽 =====
  {
    const buf = createImage();
    // 基础颜色：深灰偏暖（铁锅内部）
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const noise = ((x * 3 + y * 7) % 9) - 4;
        const r = Math.max(0, Math.min(255, 40 + noise));
        const g = Math.max(0, Math.min(255, 38 + noise));
        const b = Math.max(0, Math.min(255, 36 + noise));
        setPixel(buf, x, y, r, g, b);
      }
    }
    // 锅底中心略带油光
    for (let y = 4; y <= 11; y++) {
      for (let x = 4; x <= 11; x++) {
        const cx = 7.5, cy = 7.5;
        const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
        if (dist < 4) {
          const highlight = Math.max(0, (4 - dist) * 5) | 0;
          setPixel(buf, x, y, 45 + highlight, 43 + highlight, 40 + highlight);
        }
      }
    }
    await saveImage(buf, path.join(BLOCK_DIR, 'cooking_pot_inner.png'));
    console.log('Generated cooking_pot_inner.png');
  }

  console.log('Done! All cooking pot textures generated.');
}

main().catch(console.error);
